/**
 * ============================================================================
 * Automated End-to-End Test Suite for AI Data Detective
 * Tests data/sample_ecommerce.csv against all backend APIs & security rules.
 * ============================================================================
 */

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppServer } = require('../server');

function parseSampleCsv(csvPath) {
  const text = fs.readFileSync(csvPath, 'utf8').trim();
  const lines = text.split(/\r?\n/);
  const headers = lines[0].split(',');
  const rows = lines.slice(1).map(line => {
    const cols = line.split(',');
    const obj = {};
    headers.forEach((h, i) => {
      const raw = cols[i] ?? '';
      if (raw === '') {
        obj[h] = null;
      } else if (!Number.isNaN(Number(raw)) && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        obj[h] = Number(raw);
      } else {
        obj[h] = raw;
      }
    });
    return obj;
  });
  return { headers, rows };
}

function buildContextFromCsv(headers, rows) {
  const numericCols = ['units_sold', 'unit_price', 'revenue', 'customer_rating', 'discount_pct'];
  const columns = headers.map(name => {
    const vals = rows.map(r => r[name]).filter(v => v !== null);
    const missing = rows.length - vals.length;
    if (numericCols.includes(name)) {
      const sorted = [...vals].sort((a, b) => a - b);
      const sum = sorted.reduce((a, b) => a + b, 0);
      const mean = sum / sorted.length;
      const q1 = sorted[Math.floor((sorted.length - 1) * 0.25)];
      const median = sorted[Math.floor((sorted.length - 1) * 0.5)];
      const q3 = sorted[Math.floor((sorted.length - 1) * 0.75)];
      const iqr = q3 - q1;
      const lowerFence = q1 - 1.5 * iqr;
      const upperFence = q3 + 1.5 * iqr;
      const outlierCount = sorted.filter(v => v < lowerFence || v > upperFence).length;
      return {
        name,
        type: 'numeric',
        missing,
        uniqueCount: new Set(vals).size,
        nonNullCount: vals.length,
        stats: { min: sorted[0], max: sorted[sorted.length - 1], sum, mean, median, q1, q3, iqr, lowerFence, upperFence, outlierCount },
        topCategories: []
      };
    }
    return {
      name,
      type: name === 'order_date' ? 'date' : 'categorical',
      missing,
      uniqueCount: new Set(vals).size,
      nonNullCount: vals.length,
      stats: null,
      topCategories: [{ label: String(vals[0]), count: 1 }]
    };
  });

  // Group-by region & category for revenue
  const makeBreakdown = groupBy => {
    const map = new Map();
    let total = 0;
    rows.forEach(r => {
      const k = r[groupBy];
      if (!map.has(k)) map.set(k, { label: k, sum: 0, count: 0 });
      const g = map.get(k);
      g.sum += r.revenue;
      g.count++;
      total += r.revenue;
    });
    const segments = [...map.values()]
      .map(s => ({ label: s.label, sum: Number(s.sum.toFixed(2)), avg: Number((s.sum / s.count).toFixed(2)), count: s.count, sharePct: Number(((s.sum / total) * 100).toFixed(1)) }))
      .sort((a, b) => b.sum - a.sum);
    return { groupBy, metric: 'revenue', top: segments[0], bottom: segments[segments.length - 1], segments };
  };

  // Monthly time series
  const monthMap = new Map();
  rows.forEach(r => {
    const m = r.order_date.slice(0, 7);
    monthMap.set(m, Number(((monthMap.get(m) || 0) + r.revenue).toFixed(2)));
  });
  const tsPts = [...monthMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([period, value]) => ({ period, value }));

  return {
    datasetName: 'sample_ecommerce.csv',
    format: 'CSV',
    headers,
    profile: {
      rowCount: rows.length,
      colCount: headers.length,
      numericCount: numericCols.length,
      categoricalCount: headers.length - numericCols.length,
      totalMissing: 2,
      completeness: 98.9,
      totalOutliers: 1,
      columns,
      correlations: [{ colA: 'units_sold', colB: 'revenue', r: 0.72 }]
    },
    breakdowns: [makeBreakdown('category'), makeBreakdown('region')],
    timeSeries: {
      dateCol: 'order_date',
      granularity: 'monthly',
      metric: 'revenue',
      points: tsPts,
      peak: [...tsPts].sort((a, b) => b.value - a.value)[0],
      trough: [...tsPts].sort((a, b) => a.value - b.value)[0]
    },
    forecast: {
      metric: 'revenue',
      observedCount: tsPts.length,
      direction: 'upward',
      slopeLabel: '+2,010 / period',
      confidence: 'Low (short history)',
      points: [
        { period: '2026-05', value: 18500, isPrediction: true },
        { period: '2026-06', value: 20510, isPrediction: true },
        { period: '2026-07', value: 22520, isPrediction: true }
      ]
    },
    anomalies: [
      { column: 'revenue', rowLabel: 'ORD-1008', value: 11439.12, direction: 'high', expectedRange: '1,000 .. 6,500' }
    ],
    sampleRows: rows.slice(0, 5),
    activeChart: {
      type: 'bar',
      xCol: 'category',
      yCol: 'revenue',
      agg: 'sum',
      series: makeBreakdown('category').segments.map(s => ({ label: s.label, value: s.sum, count: s.count }))
    }
  };
}

async function runTests() {
  const csvPath = path.join(__dirname, '..', 'data', 'sample_ecommerce.csv');
  const { headers, rows } = parseSampleCsv(csvPath);
  assert.equal(rows.length, 20, 'sample_ecommerce.csv should have 20 rows');
  const datasetContext = buildContextFromCsv(headers, rows);

  const server = createAppServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & Security Checks
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');

    const envRes = await fetch(`${baseUrl}/.env`);
    assert.equal(envRes.status, 403, 'Access to .env must be blocked');

    const serverJsRes = await fetch(`${baseUrl}/server.js`);
    assert.equal(serverJsRes.status, 403, 'Access to server.js must be blocked');

    const indexRes = await fetch(`${baseUrl}/`);
    assert.equal(indexRes.status, 200);

    // 2. AI Analyze
    const analyzeRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datasetContext })
    });
    assert.equal(analyzeRes.status, 200);
    const analysis = await analyzeRes.json();
    assert.ok(analysis.summary.includes('sample_ecommerce.csv'));
    assert.ok(analysis.anomalies.length >= 1, 'Should detect ORD-1008 anomaly');
    assert.ok(analysis.recommendations.length >= 1, 'Should generate recommendations');
    assert.ok(analysis.forecastSummary.includes('PREDICTION'), 'Forecast must be clearly labeled as prediction');

    // 3. Explain My Data & Explain Chart
    const explainRes = await fetch(`${baseUrl}/api/ai/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'dataset', datasetContext })
    });
    assert.equal(explainRes.status, 200);
    const explained = await explainRes.json();
    assert.ok(explained.columnGuide.length > 0);

    // 4. Data Copilot Chat Queries
    const questions = [
      { q: 'Which product is performing best?', expect: 'Electronics' },
      { q: 'Which region has the lowest sales?', expect: 'Latin America' },
      { q: 'Why did sales decrease?', expect: '2026-02' },
      { q: 'Are there any unusual patterns?', expect: 'ORD-1008' },
      { q: 'What is our customer acquisition cost (CAC)?', expect: 'does not include' }
    ];

    const history = [];
    for (const item of questions) {
      const chatRes = await fetch(`${baseUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: item.q, history, datasetContext })
      });
      assert.equal(chatRes.status, 200);
      const chat = await chatRes.json();
      assert.ok(
        chat.answer.toLowerCase().includes(item.expect.toLowerCase()),
        `Expected "${item.expect}" in answer to "${item.q}", got: ${chat.answer}`
      );
      history.push({ role: 'user', content: item.q });
      history.push({ role: 'assistant', content: chat.answer });
    }

    // Empty question validation
    const badChat = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '   ', datasetContext })
    });
    assert.equal(badChat.status, 400);

    // 5. AI Executive Report
    const reportRes = await fetch(`${baseUrl}/api/ai/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datasetContext })
    });
    assert.equal(reportRes.status, 200);
    const report = await reportRes.json();
    assert.ok(report.markdown.includes('## 1. Dataset Overview'));
    assert.ok(report.markdown.includes('## 6. Business Recommendations'));

    console.log('ALL TESTS PASSED: sample_ecommerce.csv + AI Copilot backend verified.');
  } finally {
    server.close();
  }
}

runTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
