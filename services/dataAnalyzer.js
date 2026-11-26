/**
 * ============================================================================
 * Grounded Dataset Analyzer & Sanitization Utilities
 * Ensures every AI response (LLM or deterministic fallback) is anchored to
 * verified dataset metrics and explicitly handles missing/insufficient data.
 * ============================================================================
 */

'use strict';

/**
 * Strip ASCII control characters and enforce length limits on user/AI text.
 */
function sanitizeText(input, maxLength = 4000) {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Format numbers cleanly for business narratives.
 */
function fmt(num, decimals = 2) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return 'N/A';
  const n = Number(num);
  if (Number.isInteger(n)) return n.toLocaleString('en-US');
  return n.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  });
}

/**
 * Validate and normalize incoming datasetContext payload from client.
 */
function sanitizeDatasetContext(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Missing datasetContext payload.');
  }

  const datasetName = sanitizeText(raw.datasetName || 'uploaded_dataset', 140);
  const format = sanitizeText(raw.format || 'CSV', 16);
  const headers = Array.isArray(raw.headers)
    ? raw.headers.slice(0, 80).map(h => sanitizeText(h, 80))
    : [];

  const profile = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const breakdowns = Array.isArray(raw.breakdowns) ? raw.breakdowns.slice(0, 12) : [];
  const timeSeries = raw.timeSeries && typeof raw.timeSeries === 'object' ? raw.timeSeries : null;
  const forecast = raw.forecast && typeof raw.forecast === 'object' ? raw.forecast : null;
  const anomalies = Array.isArray(raw.anomalies) ? raw.anomalies.slice(0, 20) : [];
  const sampleRows = Array.isArray(raw.sampleRows) ? raw.sampleRows.slice(0, 12) : [];
  const activeChart = raw.activeChart && typeof raw.activeChart === 'object' ? raw.activeChart : null;

  return {
    datasetName,
    format,
    headers,
    profile: {
      rowCount: Number(profile.rowCount) || 0,
      colCount: Number(profile.colCount) || headers.length,
      numericCount: Number(profile.numericCount) || 0,
      categoricalCount: Number(profile.categoricalCount) || 0,
      totalMissing: Number(profile.totalMissing) || 0,
      completeness: Number(profile.completeness) || 0,
      totalOutliers: Number(profile.totalOutliers) || 0,
      columns: Array.isArray(profile.columns) ? profile.columns.slice(0, 80) : [],
      correlations: Array.isArray(profile.correlations) ? profile.correlations.slice(0, 15) : []
    },
    breakdowns,
    timeSeries,
    forecast,
    anomalies,
    sampleRows,
    activeChart
  };
}

/**
 * Find primary metric column (prefers revenue/sales/amount/spend/power, else first numeric).
 */
function pickPrimaryMetric(ctx) {
  const cols = ctx.profile.columns || [];
  const numCols = cols.filter(c => c.type === 'numeric' && c.stats);
  if (!numCols.length) return null;
  const priority = ['revenue', 'sales', 'profit', 'amount', 'monthly_spend', 'spend', 'units_sold', 'power_kw', 'churn_risk_pct'];
  for (const key of priority) {
    const match = numCols.find(c => c.name.toLowerCase().includes(key));
    if (match) return match;
  }
  return numCols[0];
}

/**
 * Build structured grounded analysis when external AI API is unconfigured or unavailable.
 */
function buildGroundedAnalysis(ctx) {
  const p = ctx.profile;
  const primary = pickPrimaryMetric(ctx);
  const topBreakdown = ctx.breakdowns[0] || null;
  const topCorr = p.correlations[0] || null;

  // 1. Business Summary
  const summaryParts = [
    `${ctx.datasetName} contains ${fmt(p.rowCount)} records across ${p.colCount} fields (${p.numericCount} numeric, ${p.categoricalCount} categorical/date) with ${fmt(p.completeness, 1)}% data completeness.`
  ];
  if (primary && primary.stats) {
    summaryParts.push(
      `Your primary metric "${primary.name}" totals ${fmt(primary.stats.sum)} with an average of ${fmt(primary.stats.mean)} per record (ranging from ${fmt(primary.stats.min)} to ${fmt(primary.stats.max)}).`
    );
  }
  if (topBreakdown && topBreakdown.top && topBreakdown.bottom) {
    summaryParts.push(
      `Across "${topBreakdown.groupBy}", "${topBreakdown.top.label}" leads at ${fmt(topBreakdown.top.sum)} (${fmt(topBreakdown.top.sharePct, 1)}% share), while "${topBreakdown.bottom.label}" trails at ${fmt(topBreakdown.bottom.sum)}.`
    );
  }

  // 2. Insights
  const insights = [];
  if (ctx.timeSeries && ctx.timeSeries.points && ctx.timeSeries.points.length >= 2) {
    const pts = ctx.timeSeries.points;
    const first = pts[0];
    const last = pts[pts.length - 1];
    const deltaPct = first.value !== 0 ? ((last.value - first.value) / Math.abs(first.value)) * 100 : 0;
    const dir = deltaPct >= 0 ? 'increased' : 'decreased';
    insights.push({
      category: 'trend',
      severity: deltaPct >= 0 ? 'positive' : 'medium',
      tag: 'Time Trend',
      title: `${ctx.timeSeries.metric} ${dir} ${fmt(Math.abs(deltaPct), 1)}% over observed periods`,
      body: `From ${first.period} (${fmt(first.value)}) to ${last.period} (${fmt(last.value)}), "${ctx.timeSeries.metric}" showed a net ${dir === 'increased' ? 'gain' : 'decline'}. Peak period was ${ctx.timeSeries.peak.period} (${fmt(ctx.timeSeries.peak.value)}).`
    });
  }

  if (topCorr) {
    insights.push({
      category: 'correlation',
      severity: 'positive',
      tag: `r = ${Number(topCorr.r).toFixed(2)}`,
      title: `${Math.abs(topCorr.r) >= 0.7 ? 'Strong' : 'Moderate'} relationship between "${topCorr.colA}" and "${topCorr.colB}"`,
      body: `These two metrics move ${topCorr.r > 0 ? 'together' : 'in opposite directions'} (Pearson r = ${Number(topCorr.r).toFixed(3)}). Adjusting or monitoring "${topCorr.colA}" can help anticipate shifts in "${topCorr.colB}".`
    });
  }

  ctx.breakdowns.slice(0, 2).forEach(b => {
    if (b.top && b.bottom && b.top.label !== b.bottom.label) {
      insights.push({
        category: 'trend',
        severity: 'positive',
        tag: 'Segment Gap',
        title: `"${b.top.label}" outperforms "${b.bottom.label}" in ${b.metric}`,
        body: `Within "${b.groupBy}", "${b.top.label}" generated ${fmt(b.top.sum)} (${fmt(b.top.sharePct, 1)}% of total) across ${b.top.count} records, compared to ${fmt(b.bottom.sum)} for "${b.bottom.label}".`
      });
    }
  });

  if (p.totalMissing > 0) {
    const missingCols = p.columns.filter(c => c.missing > 0).map(c => `${c.name} (${c.missing})`);
    insights.push({
      category: 'quality',
      severity: 'medium',
      tag: 'Data Hygiene',
      title: `${p.totalMissing} missing cell(s) found across ${missingCols.length} column(s)`,
      body: `Columns with gaps: ${missingCols.join(', ')}. Filling or standardizing these fields improves forecasting and reporting accuracy.`
    });
  }

  // 3. Anomaly Explanations
  const anomalies = ctx.anomalies.slice(0, 4).map(a => ({
    column: a.column,
    rowRef: a.rowLabel || 'Record',
    value: a.value,
    expectedRange: a.expectedRange,
    severity: a.direction === 'high' ? 'high' : 'medium',
    title: `Unusual ${a.direction} value in "${a.column}" (${fmt(a.value)})`,
    explanation: `${a.rowLabel ? `Record ${a.rowLabel}` : 'An observation'} recorded ${fmt(a.value)}, outside the typical IQR range [${a.expectedRange}].`,
    whyItMatters: a.direction === 'high'
      ? `Large positive spikes can represent high-value bulk orders, seasonal surges, or data-entry duplicates that skew averages.`
      : `Unusually low drops can signal fulfillment issues, heavy discounting, or underperforming segments needing review.`
  }));

  // 4. Business Recommendations
  const recommendations = [];
  if (topBreakdown && topBreakdown.top && topBreakdown.bottom) {
    recommendations.push({
      priority: 'High Impact',
      title: `Double down on "${topBreakdown.top.label}" while diagnosing "${topBreakdown.bottom.label}"`,
      action: `"${topBreakdown.top.label}" drives ${fmt(topBreakdown.top.sharePct, 1)}% of "${topBreakdown.metric}". Replicate its pricing/channel playbook in "${topBreakdown.bottom.label}", which currently contributes only ${fmt(topBreakdown.bottom.sharePct, 1)}%.`
    });
  }

  if (anomalies.length > 0) {
    recommendations.push({
      priority: 'Risk Check',
      title: `Audit the ${anomalies.length} flagged outlier record(s) in "${anomalies[0].column}"`,
      action: `Verify whether ${anomalies[0].rowRef} (${fmt(anomalies[0].value)}) was a genuine bulk win or a logging error before setting next month's targets.`
    });
  }

  if (p.totalMissing > 0) {
    recommendations.push({
      priority: 'Quick Win',
      title: 'Close missing-data collection gaps',
      action: `Enforce validation on fields with missing entries (${p.totalMissing} total nulls) so customer sentiment and operational KPIs remain reliable.`
    });
  }

  if (ctx.forecast && ctx.forecast.points && ctx.forecast.points.length > 0) {
    const nextPt = ctx.forecast.points[0];
    recommendations.push({
      priority: 'Planning',
      title: `Prepare capacity for projected ${ctx.forecast.direction} trend`,
      action: `Linear trend forecasting projects ${ctx.forecast.metric} around ${fmt(nextPt.value)} in ${nextPt.period} (prediction, not guaranteed). Align inventory and marketing spend accordingly.`
    });
  }

  if (!recommendations.length) {
    recommendations.push({
      priority: 'Next Step',
      title: 'Segment performance over time',
      action: 'Track weekly or monthly cohorts consistently to unlock stronger trend confidence and early churn/demand warnings.'
    });
  }

  // 5. Forecast narrative
  let forecastSummary = 'No date/time column with enough sequential periods was detected for time-series forecasting.';
  if (ctx.forecast && ctx.forecast.points && ctx.forecast.points.length) {
    const firstPred = ctx.forecast.points[0];
    const lastPred = ctx.forecast.points[ctx.forecast.points.length - 1];
    forecastSummary = `PREDICTION (${ctx.forecast.confidence} confidence): Based on ${ctx.forecast.observedCount} observed periods, "${ctx.forecast.metric}" is trending ${ctx.forecast.direction} (${ctx.forecast.slopeLabel}). Projected values range from ${fmt(firstPred.value)} (${firstPred.period}) to ${fmt(lastPred.value)} (${lastPred.period}).`;
  }

  return {
    summary: summaryParts.join(' '),
    insights,
    anomalies,
    recommendations,
    forecastSummary,
    confidenceNote: p.rowCount < 30
      ? `Moderate/Low sample confidence (${p.rowCount} rows). Patterns are directional and should be validated as more records accumulate.`
      : `High statistical coverage across ${fmt(p.rowCount)} rows.`,
    source: 'grounded-local-engine'
  };
}

/**
 * Build grounded beginner-friendly "Explain My Data" or "Explain This Chart".
 */
function buildGroundedExplanation(ctx, mode = 'dataset') {
  if (mode === 'chart' && ctx.activeChart) {
    const c = ctx.activeChart;
    const series = Array.isArray(c.series) ? c.series : [];
    const sortedByValue = [...series].sort((a, b) => Number(b.value) - Number(a.value));
    const top = sortedByValue[0];
    const bottom = sortedByValue[sortedByValue.length - 1];
    const lines = [
      `This **${c.type.toUpperCase()}** chart visualizes **${c.yCol}** (${c.agg}) grouped by **${c.xCol}**.`
    ];
    if (top) {
      lines.push(`The highest point is **${top.label}** at **${fmt(top.value)}**${bottom && bottom.label !== top.label ? `, while the lowest shown is **${bottom.label}** at **${fmt(bottom.value)}**` : ''}.`);
    }
    if (c.type === 'line' && ctx.forecast && ctx.forecast.metric === c.yCol && ctx.forecast.points?.length) {
      lines.push(`The dashed projection shows a **PREDICTION** for the next ${ctx.forecast.points.length} period(s) based on historical linear trend.`);
    }
    return {
      title: `Chart Breakdown: ${c.yCol} by ${c.xCol}`,
      overview: lines.join(' '),
      columnGuide: series.slice(0, 6).map(pt => ({
        name: pt.label,
        meaning: `${c.agg.toUpperCase()} of ${c.yCol}: ${fmt(pt.value)} (${pt.count || 1} record${pt.count === 1 ? '' : 's'})`
      })),
      suggestedQuestions: [
        `Why did ${top ? top.label : 'the top group'} perform best?`,
        `Are there any anomalies driving ${c.yCol}?`,
        `What should I focus on next month?`
      ],
      source: 'grounded-local-engine'
    };
  }

  const p = ctx.profile;
  const colGuide = p.columns.slice(0, 12).map(col => {
    if (col.type === 'numeric' && col.stats) {
      return {
        name: col.name,
        meaning: `Numeric metric averaging ${fmt(col.stats.mean)} (min ${fmt(col.stats.min)}, max ${fmt(col.stats.max)}).`
      };
    }
    if (col.type === 'date') {
      return {
        name: col.name,
        meaning: `Time/date field used to track performance changes over time (${col.uniqueCount} distinct dates).`
      };
    }
    const topSample = col.topCategories?.[0]?.label;
    return {
      name: col.name,
      meaning: `Category/identifier with ${col.uniqueCount} unique values${topSample ? ` (most common: "${topSample}")` : ''}.`
    };
  });

  const primary = pickPrimaryMetric(ctx);
  return {
    title: `Plain-English Guide to ${ctx.datasetName}`,
    overview: `Think of this dataset as a structured log of ${fmt(p.rowCount)} business records. Each row represents one entry tracked across ${p.colCount} attributes${primary ? `, with "${primary.name}" serving as a key performance measure (total: ${fmt(primary.stats.sum)})` : ''}.`,
    columnGuide: colGuide,
    suggestedQuestions: [
      'What are the most important trends in my data?',
      'Which category or region is performing best?',
      'Are there any unusual patterns or risks?'
    ],
    source: 'grounded-local-engine'
  };
}

/**
 * Grounded conversational Data Copilot responder (used directly when no external
 * API key is configured, or as safety fallback). Strictly refuses to invent data.
 */
function buildGroundedChatReply(question, ctx, history = []) {
  const q = sanitizeText(question, 1000).toLowerCase();
  const p = ctx.profile;
  const primary = pickPrimaryMetric(ctx);

  // Detect out-of-scope / unanswerable questions cleanly
  const unanswerableKeywords = [
    { kw: ['profit margin', 'cogs', 'cost of goods', 'net margin'], colHint: 'cost or margin' },
    { kw: ['marketing spend', 'ad spend', 'cac', 'acquisition cost', 'roas'], colHint: 'ad spend or marketing cost' },
    { kw: ['employee', 'salary', 'payroll', 'headcount'], colHint: 'employee or payroll' },
    { kw: ['inventory', 'stock level', 'warehouse'], colHint: 'inventory or stock' },
    { kw: ['weather', 'competitor', 'stock price'], colHint: 'external market/weather' }
  ];

  for (const rule of unanswerableKeywords) {
    if (rule.kw.some(k => q.includes(k))) {
      const hasCol = ctx.headers.some(h => rule.kw.some(k => h.toLowerCase().includes(k.split(' ')[0])));
      if (!hasCol) {
        return {
          answer: `I cannot reliably answer that from **${ctx.datasetName}** because the dataset does not include **${rule.colHint}** columns. Available columns are: \`${ctx.headers.join('`, `')}\`.`,
          keyMetrics: [`${p.rowCount} rows available`, `${p.colCount} columns`],
          followUpQuestions: [
            'Give me a simple summary of this dataset.',
            'What are the most important trends in my data?'
          ],
          confidence: 'Limited Data',
          limitationNote: `Missing required ${rule.colHint} fields in uploaded data.`,
          source: 'grounded-local-engine'
        };
      }
    }
  }

  // Follow-up awareness (e.g., "why?", "tell me more", "what about the lowest?")
  const lastAssistantMsg = [...history].reverse().find(m => m.role === 'assistant');

  // 1. Explain active chart
  if (q.includes('explain this chart') || q.includes('current chart')) {
    const exp = buildGroundedExplanation(ctx, 'chart');
    return {
      answer: exp.overview,
      keyMetrics: exp.columnGuide.slice(0, 3).map(g => `${g.name}: ${g.meaning.split(': ')[1] || g.meaning}`),
      followUpQuestions: exp.suggestedQuestions,
      confidence: 'High',
      limitationNote: '',
      source: 'grounded-local-engine'
    };
  }

  // 2. Why did sales/metric decrease or drop?
  if (q.includes('decrease') || q.includes('drop') || q.includes('decline') || q.includes('down') || (q.includes('why') && lastAssistantMsg && lastAssistantMsg.content.toLowerCase().includes('trend'))) {
    if (ctx.timeSeries && ctx.timeSeries.points && ctx.timeSeries.points.length >= 2) {
      const pts = ctx.timeSeries.points;
      let worstDrop = null;
      for (let i = 1; i < pts.length; i++) {
        const diff = pts[i].value - pts[i - 1].value;
        if (!worstDrop || diff < worstDrop.diff) {
          worstDrop = { from: pts[i - 1], to: pts[i], diff };
        }
      }
      const lowestCat = ctx.breakdowns[0]?.bottom;
      const parts = [];
      if (worstDrop && worstDrop.diff < 0) {
        const pct = worstDrop.from.value !== 0 ? (worstDrop.diff / worstDrop.from.value) * 100 : 0;
        parts.push(
          `In **${ctx.datasetName}**, the sharpest dip in **${ctx.timeSeries.metric}** occurred between **${worstDrop.from.period}** (${fmt(worstDrop.from.value)}) and **${worstDrop.to.period}** (${fmt(worstDrop.to.value)}), a **${fmt(Math.abs(pct), 1)}%** drop.`
        );
        if (ctx.anomalies.length > 0) {
          const highSpike = ctx.anomalies.find(a => a.column === ctx.timeSeries.metric && a.direction === 'high');
          if (highSpike) {
            parts.push(`Note that **${worstDrop.from.period}** was boosted by an unusual spike (${highSpike.rowLabel}: ${fmt(highSpike.value)}), making the following period look lower by comparison.`);
          }
        }
      } else {
        parts.push(`**${ctx.timeSeries.metric}** actually trended upward overall from **${pts[0].period}** (${fmt(pts[0].value)}) to **${pts[pts.length - 1].period}** (${fmt(pts[pts.length - 1].value)}).`);
      }
      if (lowestCat) {
        parts.push(`The lowest-performing segment is **${lowestCat.label}** (${fmt(lowestCat.sum)} total, ${fmt(lowestCat.sharePct, 1)}% share).`);
      }
      parts.push(`*Limitation:* This dataset does not capture external factors (like ad spend or stockouts) behind the dip.`);

      return {
        answer: parts.join(' '),
        keyMetrics: [
          worstDrop ? `Dip: ${worstDrop.from.period} → ${worstDrop.to.period}` : 'No period drop',
          lowestCat ? `Lowest: ${lowestCat.label}` : ''
        ].filter(Boolean),
        followUpQuestions: [
          'Which region or category is performing best?',
          'Are there any unusual patterns?',
          'What should I focus on next month?'
        ],
        confidence: 'Medium',
        limitationNote: 'Cause inference is limited to columns present in the dataset.',
        source: 'grounded-local-engine'
      };
    }
  }

  // 3. Best / top / highest performing product, category, region, etc.
  if (q.includes('best') || q.includes('top') || q.includes('highest') || q.includes('most')) {
    const matchedBreakdown = ctx.breakdowns.find(b =>
      q.includes(b.groupBy.toLowerCase()) ||
      (q.includes('product') && (b.groupBy.toLowerCase().includes('category') || b.groupBy.toLowerCase().includes('product')))
    ) || ctx.breakdowns[0];

    if (matchedBreakdown && matchedBreakdown.top) {
      const t = matchedBreakdown.top;
      return {
        answer: `By **${matchedBreakdown.groupBy}**, **${t.label}** is the top performer for **${matchedBreakdown.metric}**, generating **${fmt(t.sum)}** (**${fmt(t.sharePct, 1)}%** of total) across ${t.count} record(s), averaging **${fmt(t.avg)}** per record.`,
        keyMetrics: [
          `Leader: ${t.label}`,
          `Total: ${fmt(t.sum)}`,
          `Share: ${fmt(t.sharePct, 1)}%`
        ],
        followUpQuestions: [
          `Which ${matchedBreakdown.groupBy} has the lowest performance?`,
          'What should I focus on next month?'
        ],
        confidence: 'High',
        limitationNote: '',
        source: 'grounded-local-engine'
      };
    }
  }

  // 4. Lowest / worst performing
  if (q.includes('lowest') || q.includes('worst') || q.includes('weakest') || q.includes('bottom')) {
    const matchedBreakdown = ctx.breakdowns.find(b =>
      q.includes(b.groupBy.toLowerCase()) ||
      (q.includes('product') && (b.groupBy.toLowerCase().includes('category') || b.groupBy.toLowerCase().includes('product')))
    ) || ctx.breakdowns[0];

    if (matchedBreakdown && matchedBreakdown.bottom) {
      const b = matchedBreakdown.bottom;
      return {
        answer: `In **${matchedBreakdown.groupBy}**, **${b.label}** has the lowest **${matchedBreakdown.metric}** at **${fmt(b.sum)}** (**${fmt(b.sharePct, 1)}%** of total) across ${b.count} record(s), averaging **${fmt(b.avg)}** per record.`,
        keyMetrics: [
          `Lowest: ${b.label}`,
          `Total: ${fmt(b.sum)}`,
          `Share: ${fmt(b.sharePct, 1)}%`
        ],
        followUpQuestions: [
          'What should I focus on next month?',
          'Are there any unusual patterns?'
        ],
        confidence: 'High',
        limitationNote: '',
        source: 'grounded-local-engine'
      };
    }
  }

  // 5. Trends & Forecasting & Next month focus
  if (q.includes('trend') || q.includes('forecast') || q.includes('predict') || q.includes('next month') || q.includes('focus')) {
    const analysis = buildGroundedAnalysis(ctx);
    const focusRecs = analysis.recommendations.slice(0, 2).map(r => `• **${r.title}**: ${r.action}`).join('\n');
    const forecastTxt = ctx.forecast && ctx.forecast.points?.length
      ? `\n\n**Forecast (Prediction):** ${analysis.forecastSummary}`
      : '';
    return {
      answer: `${analysis.summary}\n\n**Recommended Priorities:**\n${focusRecs}${forecastTxt}`,
      keyMetrics: [
        ctx.forecast ? `Trend: ${ctx.forecast.direction}` : `${p.rowCount} rows`,
        `${analysis.recommendations.length} actions`,
        `${p.totalOutliers} anomalies`
      ],
      followUpQuestions: [
        'Are there any unusual patterns?',
        'Which segment is performing best?'
      ],
      confidence: p.rowCount >= 20 ? 'Medium-High' : 'Medium',
      limitationNote: ctx.forecast ? 'Forecasts are linear trend projections, not guarantees.' : '',
      source: 'grounded-local-engine'
    };
  }

  // 6. Anomalies / unusual patterns
  if (q.includes('anomal') || q.includes('unusual') || q.includes('outlier') || q.includes('pattern') || q.includes('spike')) {
    if (!ctx.anomalies.length) {
      return {
        answer: `No statistical IQR outliers were detected in **${ctx.datasetName}**. All numeric columns remain within normal 1.5×IQR bounds.`,
        keyMetrics: ['0 outliers', `${p.completeness.toFixed(1)}% complete`],
        followUpQuestions: ['Give me a simple summary of this dataset.'],
        confidence: 'High',
        limitationNote: '',
        source: 'grounded-local-engine'
      };
    }
    const items = ctx.anomalies.slice(0, 3).map(a =>
      `• **${a.column}** (${a.rowLabel || 'Row'}): **${fmt(a.value)}** vs. typical range [${a.expectedRange}]`
    ).join('\n');
    return {
      answer: `I detected **${ctx.anomalies.length}** unusual value(s) outside normal statistical bounds:\n${items}\n\n*Why it matters:* Outliers can indicate bulk orders, sudden operational stress, or entry errors that distort averages.`,
      keyMetrics: ctx.anomalies.slice(0, 3).map(a => `${a.column}: ${fmt(a.value)}`),
      followUpQuestions: ['What should I focus on next month?', 'Why did sales decrease?'],
      confidence: 'High',
      limitationNote: '',
      source: 'grounded-local-engine'
    };
  }

  // 7. Correlations
  if (q.includes('correlat') || q.includes('relationship') || q.includes('link')) {
    if (!p.correlations.length) {
      return {
        answer: `No moderate or strong linear correlations (|r| ≥ 0.35) were found among the numeric columns in **${ctx.datasetName}**.`,
        keyMetrics: [`${p.numericCount} numeric cols`],
        followUpQuestions: ['What are the most important trends in my data?'],
        confidence: 'High',
        limitationNote: '',
        source: 'grounded-local-engine'
      };
    }
    const list = p.correlations.slice(0, 3).map(c =>
      `• **${c.colA}** ↔ **${c.colB}**: r = **${Number(c.r).toFixed(3)}** (${c.r > 0 ? 'positive' : 'negative'})`
    ).join('\n');
    return {
      answer: `Strongest statistical relationships found:\n${list}`,
      keyMetrics: p.correlations.slice(0, 3).map(c => `${c.colA}/${c.colB}: r=${Number(c.r).toFixed(2)}`),
      followUpQuestions: ['Are there any unusual patterns?'],
      confidence: 'High',
      limitationNote: 'Correlation does not prove causation.',
      source: 'grounded-local-engine'
    };
  }

  // 8. Column-specific lookup
  const matchedCol = p.columns.find(c =>
    q.includes(c.name.toLowerCase()) || q.includes(c.name.toLowerCase().replace(/_/g, ' '))
  );
  if (matchedCol) {
    if (matchedCol.type === 'numeric' && matchedCol.stats) {
      const s = matchedCol.stats;
      return {
        answer: `**${matchedCol.name}** totals **${fmt(s.sum)}**, with an average of **${fmt(s.mean)}** and median of **${fmt(s.median)}** (range: ${fmt(s.min)} to ${fmt(s.max)}).`,
        keyMetrics: [`Sum: ${fmt(s.sum)}`, `Avg: ${fmt(s.mean)}`, `Max: ${fmt(s.max)}`],
        followUpQuestions: ['What are the most important trends in my data?'],
        confidence: 'High',
        limitationNote: '',
        source: 'grounded-local-engine'
      };
    }
    const cats = (matchedCol.topCategories || []).map(t => `${t.label} (${t.count})`).join(', ');
    return {
      answer: `**${matchedCol.name}** has **${matchedCol.uniqueCount}** unique values and **${matchedCol.missing}** missing cells. Top entries: ${cats || 'N/A'}.`,
      keyMetrics: [`${matchedCol.uniqueCount} unique`, `${matchedCol.missing} missing`],
      followUpQuestions: ['Which category is performing best?'],
      confidence: 'High',
      limitationNote: '',
      source: 'grounded-local-engine'
    };
  }

  // 9. General Summary Fallback
  const analysis = buildGroundedAnalysis(ctx);
  return {
    answer: `${analysis.summary}\n\nIf you'd like deeper detail, ask about a specific column (\`${ctx.headers.slice(0, 5).join('`, `')}\`), trends, anomalies, or best/lowest segments.`,
    keyMetrics: [
      `${fmt(p.rowCount)} rows`,
      primary ? `${primary.name}: ${fmt(primary.stats.sum)}` : `${p.colCount} cols`,
      `${fmt(p.completeness, 1)}% complete`
    ],
    followUpQuestions: [
      'What are the most important trends in my data?',
      'Are there any unusual patterns?',
      'What should I focus on next month?'
    ],
    confidence: 'High',
    limitationNote: '',
    source: 'grounded-local-engine'
  };
}

/**
 * Build executive markdown report combining deterministic telemetry + AI insights.
 */
function buildExecutiveReport(ctx, aiAnalysis) {
  const p = ctx.profile;
  const analysis = aiAnalysis || buildGroundedAnalysis(ctx);
  const lines = [
    `# AI Data Detective — Executive Intelligence Report`,
    `**Dataset:** \`${ctx.datasetName}\` (${ctx.format})  `,
    `**Generated:** ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC  `,
    `**Engine:** ${analysis.source === 'grounded-local-engine' ? 'Grounded Analytical Engine' : analysis.source}`,
    ``,
    `## 1. Dataset Overview`,
    analysis.summary,
    ``,
    `## 2. Key Metrics`,
    `- **Total Records:** ${fmt(p.rowCount)}`,
    `- **Columns:** ${p.colCount} (${p.numericCount} numeric, ${p.categoricalCount} categorical/date)`,
    `- **Data Completeness:** ${fmt(p.completeness, 1)}% (${p.totalMissing} missing cells)`,
    `- **Flagged Outliers:** ${p.totalOutliers}`,
    ``
  ];

  if (ctx.breakdowns.length > 0) {
    lines.push(`### Segment Highlights`);
    ctx.breakdowns.slice(0, 3).forEach(b => {
      if (b.top && b.bottom) {
        lines.push(`- **By ${b.groupBy} (${b.metric}):** Top is **${b.top.label}** (${fmt(b.top.sum)}, ${fmt(b.top.sharePct, 1)}%); Lowest is **${b.bottom.label}** (${fmt(b.bottom.sum)}, ${fmt(b.bottom.sharePct, 1)}%).`);
      }
    });
    lines.push('');
  }

  lines.push(`## 3. Important Trends & Forecast`);
  lines.push(analysis.forecastSummary || 'No sequential time-series forecast available.');
  if (ctx.forecast && ctx.forecast.points && ctx.forecast.points.length) {
    lines.push('', `| Period (PREDICTION) | Projected ${ctx.forecast.metric} |`, `| :--- | ---: |`);
    ctx.forecast.points.forEach(pt => {
      lines.push(`| ${pt.period} *(Forecast)* | ${fmt(pt.value)} |`);
    });
  }
  lines.push('');

  lines.push(`## 4. Anomalies & Risks`);
  if (analysis.anomalies && analysis.anomalies.length) {
    analysis.anomalies.forEach(a => {
      lines.push(`- **${a.title}**: ${a.explanation} *Why it matters:* ${a.whyItMatters}`);
    });
  } else {
    lines.push(`- No significant statistical outliers detected outside 1.5×IQR fences.`);
  }
  lines.push('');

  lines.push(`## 5. AI Insights`);
  (analysis.insights || []).forEach(ins => {
    lines.push(`- **[${ins.tag}] ${ins.title}:** ${ins.body}`);
  });
  lines.push('');

  lines.push(`## 6. Business Recommendations`);
  (analysis.recommendations || []).forEach((rec, i) => {
    lines.push(`${i + 1}. **[${rec.priority}] ${rec.title}** — ${rec.action}`);
  });
  lines.push('');

  lines.push(`## 7. Confidence & Limitations`);
  lines.push(analysis.confidenceNote || 'Insights are derived strictly from the uploaded dataset.');

  return {
    markdown: lines.join('\n'),
    generatedAt: new Date().toISOString(),
    source: analysis.source
  };
}

module.exports = {
  sanitizeText,
  sanitizeDatasetContext,
  buildGroundedAnalysis,
  buildGroundedExplanation,
  buildGroundedChatReply,
  buildExecutiveReport
};
