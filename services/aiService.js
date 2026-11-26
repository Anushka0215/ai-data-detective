/**
 * ============================================================================
 * AI Provider Service (Gemini / OpenAI-Compatible + Grounded Local Fallback)
 * Keeps API keys strictly on the server via process.env.
 * ============================================================================
 */

'use strict';

const {
  sanitizeText,
  buildGroundedAnalysis,
  buildGroundedExplanation,
  buildGroundedChatReply,
  buildExecutiveReport
} = require('./dataAnalyzer');

const REQUEST_TIMEOUT_MS = 25000;

function getProviderConfig() {
  const mode = (process.env.AI_PROVIDER || 'auto').toLowerCase();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  if (mode === 'gemini' || (mode === 'auto' && geminiKey)) {
    if (geminiKey) {
      return {
        provider: 'gemini',
        apiKey: geminiKey,
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        configured: true
      };
    }
  }

  if (mode === 'openai' || (mode === 'auto' && openaiKey)) {
    if (openaiKey) {
      return {
        provider: 'openai',
        apiKey: openaiKey,
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        baseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
        configured: true
      };
    }
  }

  return {
    provider: 'grounded-local',
    model: 'statistical-copilot-v2',
    configured: false
  };
}

/**
 * Compact dataset summary sent to external LLMs so prompts stay accurate and fast.
 */
function buildCompactContextForPrompt(ctx) {
  return JSON.stringify({
    datasetName: ctx.datasetName,
    format: ctx.format,
    overview: {
      rows: ctx.profile.rowCount,
      columns: ctx.profile.colCount,
      completenessPct: Number(ctx.profile.completeness.toFixed(1)),
      totalMissingCells: ctx.profile.totalMissing,
      totalOutliers: ctx.profile.totalOutliers
    },
    columns: ctx.profile.columns.map(c => ({
      name: c.name,
      type: c.type,
      missing: c.missing,
      uniqueCount: c.uniqueCount,
      stats: c.stats,
      topCategories: c.topCategories
    })),
    breakdowns: ctx.breakdowns,
    correlations: ctx.profile.correlations,
    timeSeries: ctx.timeSeries,
    forecast: ctx.forecast,
    anomalies: ctx.anomalies,
    sampleRows: ctx.sampleRows.slice(0, 6),
    activeChart: ctx.activeChart
  });
}

async function callExternalLLMJSON(systemInstruction, userPrompt) {
  const cfg = getProviderConfig();
  if (!cfg.configured) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    if (cfg.provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`Gemini API HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Gemini returned empty response.');
      return { parsed: JSON.parse(rawText), source: `gemini:${cfg.model}` };
    }

    if (cfg.provider === 'openai') {
      const endpoint = `${cfg.baseUrl}/chat/completions`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userPrompt }
          ]
        })
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`OpenAI API HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }

      const data = await res.json();
      const rawText = data?.choices?.[0]?.message?.content;
      if (!rawText) throw new Error('OpenAI returned empty response.');
      return { parsed: JSON.parse(rawText), source: `openai:${cfg.model}` };
    }

    return null;
  } finally {
    clearTimeout(timer);
  }
}

const GROUNDING_RULES = `
You are "Data Copilot", a senior AI Business Intelligence analyst helping small business owners understand their data.
STRICT GROUNDING RULES:
1. Use ONLY the numbers, column names, categories, and trends explicitly provided in DATASET_CONTEXT.
2. NEVER invent metrics, dates, causes, or percentages not present in the context.
3. If the dataset lacks required columns or evidence to answer, clearly state what is missing and set confidence to "Limited Data".
4. Always label future projections as PREDICTIONS / FORECASTS (not guaranteed actuals).
5. Keep explanations clear, practical, and free of unnecessary academic jargon.
6. Return valid JSON strictly matching the requested schema.
`.trim();

async function analyzeDatasetWithAI(ctx) {
  const fallback = buildGroundedAnalysis(ctx);
  const cfg = getProviderConfig();
  if (!cfg.configured) return fallback;

  const prompt = `
DATASET_CONTEXT:
${buildCompactContextForPrompt(ctx)}

Return JSON with this exact shape:
{
  "summary": "2-3 sentence plain-English business summary using exact metrics from context",
  "insights": [
    { "category": "trend|correlation|quality|anomaly", "severity": "positive|medium|high", "tag": "short tag", "title": "concise title", "body": "clear explanation with numbers" }
  ],
  "anomalies": [
    { "column": "col", "rowRef": "record id or label", "value": 0, "expectedRange": "min..max", "severity": "high|medium", "title": "short title", "explanation": "what happened", "whyItMatters": "business impact" }
  ],
  "recommendations": [
    { "priority": "High Impact|Quick Win|Risk Check|Planning", "title": "actionable recommendation", "action": "practical step grounded in the metrics" }
  ],
  "forecastSummary": "summary of time-series forecast clearly labeled as PREDICTION, or state why forecasting is unavailable",
  "confidenceNote": "brief note on sample size and data limitations"
}`;

  try {
    const result = await callExternalLLMJSON(GROUNDING_RULES, prompt);
    if (!result) return fallback;
    const p = result.parsed;
    return {
      summary: sanitizeText(p.summary || fallback.summary, 1500),
      insights: Array.isArray(p.insights) && p.insights.length ? p.insights.slice(0, 8) : fallback.insights,
      anomalies: Array.isArray(p.anomalies) ? p.anomalies.slice(0, 6) : fallback.anomalies,
      recommendations: Array.isArray(p.recommendations) && p.recommendations.length ? p.recommendations.slice(0, 5) : fallback.recommendations,
      forecastSummary: sanitizeText(p.forecastSummary || fallback.forecastSummary, 800),
      confidenceNote: sanitizeText(p.confidenceNote || fallback.confidenceNote, 500),
      source: result.source
    };
  } catch (err) {
    return {
      ...fallback,
      warning: `Live AI API fallback used (${err.message})`
    };
  }
}

async function explainDataWithAI(ctx, mode = 'dataset') {
  const fallback = buildGroundedExplanation(ctx, mode);
  const cfg = getProviderConfig();
  if (!cfg.configured) return fallback;

  const prompt = `
MODE: ${mode === 'chart' ? 'EXPLAIN_ACTIVE_CHART' : 'EXPLAIN_DATASET_FOR_BEGINNERS'}
DATASET_CONTEXT:
${buildCompactContextForPrompt(ctx)}

Return JSON with this exact shape:
{
  "title": "Friendly title",
  "overview": "Beginner-friendly explanation of the dataset or active chart using exact numbers",
  "columnGuide": [
    { "name": "column or category name", "meaning": "plain-English meaning in this business context" }
  ],
  "suggestedQuestions": ["question 1", "question 2", "question 3"]
}`;

  try {
    const result = await callExternalLLMJSON(GROUNDING_RULES, prompt);
    if (!result) return fallback;
    const p = result.parsed;
    return {
      title: sanitizeText(p.title || fallback.title, 180),
      overview: sanitizeText(p.overview || fallback.overview, 1800),
      columnGuide: Array.isArray(p.columnGuide) && p.columnGuide.length ? p.columnGuide.slice(0, 14) : fallback.columnGuide,
      suggestedQuestions: Array.isArray(p.suggestedQuestions) && p.suggestedQuestions.length ? p.suggestedQuestions.slice(0, 4) : fallback.suggestedQuestions,
      source: result.source
    };
  } catch (err) {
    return {
      ...fallback,
      warning: `Live AI API fallback used (${err.message})`
    };
  }
}

async function chatWithCopilot(question, history, ctx) {
  const cleanQuestion = sanitizeText(question, 1000);
  const cleanHistory = Array.isArray(history)
    ? history.slice(-8).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: sanitizeText(m.content, 1200)
    }))
    : [];

  const fallback = buildGroundedChatReply(cleanQuestion, ctx, cleanHistory);
  const cfg = getProviderConfig();
  if (!cfg.configured) return fallback;

  const historyBlock = cleanHistory.length
    ? cleanHistory.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')
    : 'None';

  const prompt = `
DATASET_CONTEXT:
${buildCompactContextForPrompt(ctx)}

RECENT_CONVERSATION:
${historyBlock}

USER_QUESTION:
${cleanQuestion}

Return JSON with this exact shape:
{
  "answer": "Clear, concise, grounded answer citing exact numbers/columns from DATASET_CONTEXT. If information is missing, explicitly state the limitation.",
  "keyMetrics": ["up to 4 short metric chips like 'Leader: Electronics' or 'Total: 54,835'"],
  "followUpQuestions": ["2-3 relevant follow-up questions"],
  "confidence": "High|Medium|Limited Data",
  "limitationNote": "short caveat if data is missing/small, or empty string"
}`;

  try {
    const result = await callExternalLLMJSON(GROUNDING_RULES, prompt);
    if (!result) return fallback;
    const p = result.parsed;
    return {
      answer: sanitizeText(p.answer || fallback.answer, 2800),
      keyMetrics: Array.isArray(p.keyMetrics) ? p.keyMetrics.slice(0, 4).map(m => sanitizeText(m, 60)) : fallback.keyMetrics,
      followUpQuestions: Array.isArray(p.followUpQuestions) ? p.followUpQuestions.slice(0, 3).map(q => sanitizeText(q, 140)) : fallback.followUpQuestions,
      confidence: sanitizeText(p.confidence || 'High', 30),
      limitationNote: sanitizeText(p.limitationNote || '', 240),
      source: result.source
    };
  } catch (err) {
    return {
      ...fallback,
      warning: `Live AI API fallback used (${err.message})`
    };
  }
}

async function generateReportWithAI(ctx) {
  const analysis = await analyzeDatasetWithAI(ctx);
  return buildExecutiveReport(ctx, analysis);
}

module.exports = {
  getProviderConfig,
  analyzeDatasetWithAI,
  explainDataWithAI,
  chatWithCopilot,
  generateReportWithAI
};
