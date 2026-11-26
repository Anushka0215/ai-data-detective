/**
 * ============================================================================
 * AI Data Detective — Business Intelligence Copilot & EDA Workbench
 * Pure Vanilla JavaScript (ES6+)
 * Connects securely to backend /api/ai/* endpoints (no API keys in frontend).
 * ============================================================================
 */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Curated Sample Datasets (Immediately usable on first load)
  // --------------------------------------------------------------------------
  const SAMPLE_DATASETS = {
    ecommerce: {
      name: 'ecommerce_revenue_2026.csv',
      format: 'CSV',
      headers: [
        'order_id', 'order_date', 'region', 'category',
        'units_sold', 'unit_price', 'revenue', 'customer_rating', 'discount_pct'
      ],
      rows: [
        { order_id: 'ORD-1001', order_date: '2026-01-05', region: 'North America', category: 'Electronics', units_sold: 14, unit_price: 129.99, revenue: 1819.86, customer_rating: 4.7, discount_pct: 5 },
        { order_id: 'ORD-1002', order_date: '2026-01-08', region: 'Europe', category: 'Software', units_sold: 32, unit_price: 49.00, revenue: 1568.00, customer_rating: 4.8, discount_pct: 0 },
        { order_id: 'ORD-1003', order_date: '2026-01-12', region: 'Asia Pacific', category: 'Electronics', units_sold: 9, unit_price: 249.50, revenue: 2245.50, customer_rating: 4.5, discount_pct: 10 },
        { order_id: 'ORD-1004', order_date: '2026-01-17', region: 'North America', category: 'Home Office', units_sold: 21, unit_price: 89.00, revenue: 1869.00, customer_rating: 4.2, discount_pct: 5 },
        { order_id: 'ORD-1005', order_date: '2026-01-22', region: 'Europe', category: 'Accessories', units_sold: 45, unit_price: 24.50, revenue: 1102.50, customer_rating: 4.6, discount_pct: 0 },
        { order_id: 'ORD-1006', order_date: '2026-02-02', region: 'Latin America', category: 'Electronics', units_sold: 7, unit_price: 199.00, revenue: 1393.00, customer_rating: 4.1, discount_pct: 12 },
        { order_id: 'ORD-1007', order_date: '2026-02-07', region: 'Asia Pacific', category: 'Software', units_sold: 58, unit_price: 49.00, revenue: 2842.00, customer_rating: 4.9, discount_pct: 0 },
        { order_id: 'ORD-1008', order_date: '2026-02-14', region: 'North America', category: 'Electronics', units_sold: 88, unit_price: 129.99, revenue: 11439.12, customer_rating: 4.8, discount_pct: 15 },
        { order_id: 'ORD-1009', order_date: '2026-02-19', region: 'Europe', category: 'Home Office', units_sold: 16, unit_price: 115.00, revenue: 1840.00, customer_rating: null, discount_pct: 5 },
        { order_id: 'ORD-1010', order_date: '2026-02-26', region: 'Asia Pacific', category: 'Accessories', units_sold: 63, unit_price: 29.99, revenue: 1889.37, customer_rating: 4.4, discount_pct: 0 },
        { order_id: 'ORD-1011', order_date: '2026-03-03', region: 'North America', category: 'Software', units_sold: 41, unit_price: 59.00, revenue: 2419.00, customer_rating: 4.9, discount_pct: 0 },
        { order_id: 'ORD-1012', order_date: '2026-03-09', region: 'Europe', category: 'Electronics', units_sold: 19, unit_price: 210.00, revenue: 3990.00, customer_rating: 4.6, discount_pct: 8 },
        { order_id: 'ORD-1013', order_date: '2026-03-15', region: 'Latin America', category: 'Home Office', units_sold: 11, unit_price: 95.00, revenue: 1045.00, customer_rating: 3.9, discount_pct: 10 },
        { order_id: 'ORD-1014', order_date: '2026-03-21', region: 'North America', category: 'Accessories', units_sold: 52, unit_price: 22.00, revenue: 1144.00, customer_rating: 4.5, discount_pct: 0 },
        { order_id: 'ORD-1015', order_date: '2026-03-28', region: 'Asia Pacific', category: 'Electronics', units_sold: 27, unit_price: 189.00, revenue: 5103.00, customer_rating: 4.7, discount_pct: 5 },
        { order_id: 'ORD-1016', order_date: '2026-04-04', region: 'Europe', category: 'Software', units_sold: 48, unit_price: 59.00, revenue: 2832.00, customer_rating: 4.8, discount_pct: 0 },
        { order_id: 'ORD-1017', order_date: '2026-04-11', region: 'North America', category: 'Home Office', units_sold: 24, unit_price: 110.00, revenue: 2640.00, customer_rating: null, discount_pct: 5 },
        { order_id: 'ORD-1018', order_date: '2026-04-18', region: 'Latin America', category: 'Accessories', units_sold: 39, unit_price: 26.00, revenue: 1014.00, customer_rating: 4.3, discount_pct: 0 },
        { order_id: 'ORD-1019', order_date: '2026-04-24', region: 'Asia Pacific', category: 'Software', units_sold: 64, unit_price: 59.00, revenue: 3776.00, customer_rating: 4.9, discount_pct: 0 },
        { order_id: 'ORD-1020', order_date: '2026-04-29', region: 'North America', category: 'Electronics', units_sold: 31, unit_price: 175.00, revenue: 5425.00, customer_rating: 4.6, discount_pct: 5 }
      ]
    },
    saas: {
      name: 'saas_churn_cohort_q2.xlsx',
      format: 'XLSX',
      headers: [
        'account_id', 'plan_tier', 'country', 'monthly_spend',
        'active_seats', 'support_tickets', 'nps_score', 'churn_risk_pct'
      ],
      rows: [
        { account_id: 'ACC-401', plan_tier: 'Enterprise', country: 'USA', monthly_spend: 2400, active_seats: 64, support_tickets: 1, nps_score: 68, churn_risk_pct: 8.5 },
        { account_id: 'ACC-402', plan_tier: 'Growth', country: 'Germany', monthly_spend: 490, active_seats: 15, support_tickets: 4, nps_score: 42, churn_risk_pct: 29.0 },
        { account_id: 'ACC-403', plan_tier: 'Starter', country: 'Canada', monthly_spend: 120, active_seats: 4, support_tickets: 9, nps_score: -10, churn_risk_pct: 72.4 },
        { account_id: 'ACC-404', plan_tier: 'Enterprise', country: 'UK', monthly_spend: 3100, active_seats: 88, support_tickets: 2, nps_score: 74, churn_risk_pct: 6.2 },
        { account_id: 'ACC-405', plan_tier: 'Growth', country: 'USA', monthly_spend: 540, active_seats: 19, support_tickets: 3, nps_score: 51, churn_risk_pct: 18.0 },
        { account_id: 'ACC-406', plan_tier: 'Starter', country: 'India', monthly_spend: 99, active_seats: 3, support_tickets: 12, nps_score: -25, churn_risk_pct: 84.0 },
        { account_id: 'ACC-407', plan_tier: 'Enterprise', country: 'USA', monthly_spend: 8900, active_seats: 240, support_tickets: 1, nps_score: 82, churn_risk_pct: 4.1 },
        { account_id: 'ACC-408', plan_tier: 'Growth', country: 'France', monthly_spend: 460, active_seats: 14, support_tickets: 6, nps_score: null, churn_risk_pct: 44.5 },
        { account_id: 'ACC-409', plan_tier: 'Starter', country: 'Brazil', monthly_spend: 120, active_seats: 5, support_tickets: 7, nps_score: 12, churn_risk_pct: 58.2 },
        { account_id: 'ACC-410', plan_tier: 'Growth', country: 'UK', monthly_spend: 620, active_seats: 22, support_tickets: 2, nps_score: 60, churn_risk_pct: 14.3 },
        { account_id: 'ACC-411', plan_tier: 'Enterprise', country: 'Germany', monthly_spend: 2750, active_seats: 72, support_tickets: 2, nps_score: 71, churn_risk_pct: 9.0 },
        { account_id: 'ACC-412', plan_tier: 'Starter', country: 'USA', monthly_spend: 140, active_seats: 6, support_tickets: 8, nps_score: 5, churn_risk_pct: 63.0 },
        { account_id: 'ACC-413', plan_tier: 'Growth', country: 'Canada', monthly_spend: 510, active_seats: 17, support_tickets: 3, nps_score: 48, churn_risk_pct: 21.8 },
        { account_id: 'ACC-414', plan_tier: 'Enterprise', country: 'Japan', monthly_spend: 3400, active_seats: 96, support_tickets: 0, nps_score: 80, churn_risk_pct: 5.0 }
      ]
    },
    climate: {
      name: 'iot_sensor_telemetry.csv',
      format: 'CSV',
      headers: [
        'timestamp', 'facility_zone', 'temp_celsius', 'humidity_pct',
        'power_kw', 'vibration_mm_s', 'alert_level'
      ],
      rows: [
        { timestamp: '2026-05-01', facility_zone: 'Turbine-A', temp_celsius: 62.4, humidity_pct: 41.2, power_kw: 412, vibration_mm_s: 1.8, alert_level: 'Normal' },
        { timestamp: '2026-05-02', facility_zone: 'Turbine-B', temp_celsius: 64.1, humidity_pct: 43.0, power_kw: 428, vibration_mm_s: 2.1, alert_level: 'Normal' },
        { timestamp: '2026-05-03', facility_zone: 'Cooling-Bay', temp_celsius: 19.5, humidity_pct: 58.4, power_kw: 185, vibration_mm_s: 0.7, alert_level: 'Normal' },
        { timestamp: '2026-05-04', facility_zone: 'Turbine-A', temp_celsius: 63.8, humidity_pct: 40.5, power_kw: 419, vibration_mm_s: 1.9, alert_level: 'Normal' },
        { timestamp: '2026-05-05', facility_zone: 'Turbine-B', temp_celsius: 94.7, humidity_pct: 36.1, power_kw: 685, vibration_mm_s: 7.4, alert_level: 'Critical' },
        { timestamp: '2026-05-06', facility_zone: 'Cooling-Bay', temp_celsius: 20.1, humidity_pct: 60.2, power_kw: 192, vibration_mm_s: 0.8, alert_level: 'Normal' },
        { timestamp: '2026-05-07', facility_zone: 'Turbine-A', temp_celsius: 65.0, humidity_pct: null, power_kw: 435, vibration_mm_s: 2.2, alert_level: 'Normal' },
        { timestamp: '2026-05-08', facility_zone: 'Server-Core', temp_celsius: 26.8, humidity_pct: 45.0, power_kw: 310, vibration_mm_s: 0.4, alert_level: 'Normal' },
        { timestamp: '2026-05-09', facility_zone: 'Turbine-B', temp_celsius: 67.2, humidity_pct: 42.1, power_kw: 446, vibration_mm_s: 2.5, alert_level: 'Warning' },
        { timestamp: '2026-05-10', facility_zone: 'Server-Core', temp_celsius: 27.4, humidity_pct: 44.8, power_kw: 318, vibration_mm_s: 0.5, alert_level: 'Normal' },
        { timestamp: '2026-05-11', facility_zone: 'Turbine-A', temp_celsius: 64.5, humidity_pct: 41.8, power_kw: 421, vibration_mm_s: 1.9, alert_level: 'Normal' },
        { timestamp: '2026-05-12', facility_zone: 'Cooling-Bay', temp_celsius: 19.8, humidity_pct: 59.1, power_kw: 188, vibration_mm_s: 0.7, alert_level: 'Normal' }
      ]
    }
  };

  // --------------------------------------------------------------------------
  // 2. Application State
  // --------------------------------------------------------------------------
  const state = {
    datasetName: '',
    format: 'CSV',
    headers: [],
    rows: [],
    profile: null,
    datasetContext: null,
    aiAnalysis: null,
    insights: [],
    insightFilter: 'all',
    chatHistory: [],
    isChatBusy: false,
    backendAvailable: true,
    table: {
      search: '',
      sortCol: null,
      sortDir: 'asc',
      page: 1,
      rowsPerPage: 15
    },
    chart: {
      type: 'bar',
      xCol: '',
      yCol: '',
      agg: 'sum',
      currentSeries: [],
      primaryHitboxes: [],
      secondaryHitboxes: []
    }
  };

  // --------------------------------------------------------------------------
  // 3. DOM Cache
  // --------------------------------------------------------------------------
  const dom = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    mobileUploadBtn: document.getElementById('mobileUploadBtn'),
    navLinks: document.querySelectorAll('.nav-link'),
    sampleBtns: document.querySelectorAll('.sample-btn'),

    sidebarFormatBadge: document.getElementById('sidebarFormatBadge'),
    sidebarDatasetName: document.getElementById('sidebarDatasetName'),
    sidebarRowCount: document.getElementById('sidebarRowCount'),
    sidebarColCount: document.getElementById('sidebarColCount'),
    sidebarHealthScore: document.getElementById('sidebarHealthScore'),
    insightsCountBadge: document.getElementById('insightsCountBadge'),
    aiEngineStatusBox: document.getElementById('aiEngineStatusBox'),
    aiEngineStatusDot: document.getElementById('aiEngineStatusDot'),
    aiEngineStatusText: document.getElementById('aiEngineStatusText'),

    kpiRows: document.getElementById('kpiRows'),
    kpiRowsSub: document.getElementById('kpiRowsSub'),
    kpiCols: document.getElementById('kpiCols'),
    kpiColsSub: document.getElementById('kpiColsSub'),
    kpiQuality: document.getElementById('kpiQuality'),
    kpiQualitySub: document.getElementById('kpiQualitySub'),
    kpiAnomalies: document.getElementById('kpiAnomalies'),
    kpiAnomaliesSub: document.getElementById('kpiAnomaliesSub'),

    dropZone: document.getElementById('dropZone'),
    fileInput: document.getElementById('fileInput'),
    browseCsvBtn: document.getElementById('browseCsvBtn'),
    browseExcelBtn: document.getElementById('browseExcelBtn'),
    uploadStatusBar: document.getElementById('uploadStatusBar'),
    uploadStatusText: document.getElementById('uploadStatusText'),
    schemaBadge: document.getElementById('schemaBadge'),
    schemaList: document.getElementById('schemaList'),

    tableSearchInput: document.getElementById('tableSearchInput'),
    rowsPerPageSelect: document.getElementById('rowsPerPageSelect'),
    tableHead: document.getElementById('tableHead'),
    tableBody: document.getElementById('tableBody'),
    tablePaginationInfo: document.getElementById('tablePaginationInfo'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageIndicator: document.getElementById('pageIndicator'),

    chartTypeSelect: document.getElementById('chartTypeSelect'),
    xAxisSelect: document.getElementById('xAxisSelect'),
    yAxisSelect: document.getElementById('yAxisSelect'),
    aggSelect: document.getElementById('aggSelect'),
    primaryChartTitle: document.getElementById('primaryChartTitle'),
    primaryChartSubtitle: document.getElementById('primaryChartSubtitle'),
    primaryChartBadge: document.getElementById('primaryChartBadge'),
    primaryCanvas: document.getElementById('primaryChartCanvas'),
    primaryTooltip: document.getElementById('primaryChartTooltip'),
    secondaryChartTitle: document.getElementById('secondaryChartTitle'),
    secondaryCanvas: document.getElementById('secondaryChartCanvas'),
    secondaryTooltip: document.getElementById('secondaryChartTooltip'),
    numericStatsStrip: document.getElementById('numericStatsStrip'),
    explainChartBtn: document.getElementById('explainChartBtn'),

    aiAnalysisBadge: document.getElementById('aiAnalysisBadge'),
    retryAiAnalyzeBtn: document.getElementById('retryAiAnalyzeBtn'),
    aiSummarySourceBadge: document.getElementById('aiSummarySourceBadge'),
    aiSummaryLoading: document.getElementById('aiSummaryLoading'),
    aiSummaryError: document.getElementById('aiSummaryError'),
    aiSummaryText: document.getElementById('aiSummaryText'),
    aiConfidenceNote: document.getElementById('aiConfidenceNote'),
    forecastNarrative: document.getElementById('forecastNarrative'),
    forecastList: document.getElementById('forecastList'),
    recommendationsList: document.getElementById('recommendationsList'),

    explainDataBtn: document.getElementById('explainDataBtn'),
    rescanBtn: document.getElementById('rescanBtn'),
    filterPills: document.querySelectorAll('.pill-btn'),
    insightsList: document.getElementById('insightsList'),

    chatMessages: document.getElementById('chatMessages'),
    chatTypingIndicator: document.getElementById('chatTypingIndicator'),
    chatForm: document.getElementById('chatForm'),
    chatInput: document.getElementById('chatInput'),
    chatSendBtn: document.getElementById('chatSendBtn'),
    clearChatBtn: document.getElementById('clearChatBtn'),
    promptChips: document.querySelectorAll('.prompt-chip'),

    expIncludeOverview: document.getElementById('expIncludeOverview'),
    expIncludeSchema: document.getElementById('expIncludeSchema'),
    expIncludeInsights: document.getElementById('expIncludeInsights'),
    expIncludeSample: document.getElementById('expIncludeSample'),
    generateAiReportBtn: document.getElementById('generateAiReportBtn'),
    exportMarkdownBtn: document.getElementById('exportMarkdownBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    exportPrintBtn: document.getElementById('exportPrintBtn'),
    copyReportBtn: document.getElementById('copyReportBtn'),
    reportPreviewBox: document.getElementById('reportPreviewBox'),

    explainModal: document.getElementById('explainModal'),
    explainModalTitle: document.getElementById('explainModalTitle'),
    explainModalLoading: document.getElementById('explainModalLoading'),
    explainModalBody: document.getElementById('explainModalBody'),
    closeExplainModalBtn: document.getElementById('closeExplainModalBtn'),

    toastContainer: document.getElementById('toastContainer')
  };

  // --------------------------------------------------------------------------
  // 4. Sanitization, Formatting & Safe Markdown Renderer
  // --------------------------------------------------------------------------
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Render plain text with lightweight markdown (**bold**, `code`, bullet lists)
   * safely by escaping HTML first before applying formatting tags.
   */
  function renderSafeMarkdown(rawText) {
    const escaped = escapeHtml(rawText);
    return escaped
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="font-mono">$1</code>')
      .replace(/\n/g, '<br/>');
  }

  function formatNumber(num, decimals = 2) {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    const abs = Math.abs(num);
    if (abs >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (Number.isInteger(num)) return num.toLocaleString();
    return Number(num.toFixed(decimals)).toLocaleString(undefined, {
      maximumFractionDigits: decimals
    });
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 220ms ease';
      setTimeout(() => toast.remove(), 240);
    }, 3200);
  }

  function isNullish(val) {
    return val === null || val === undefined || String(val).trim() === '' || String(val).toLowerCase() === 'null' || String(val).toLowerCase() === 'na';
  }

  function parseNumeric(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    if (isNullish(val)) return null;
    const cleaned = String(val).replace(/[$,%\s,]/g, '');
    if (cleaned === '') return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function looksLikeDate(val) {
    if (isNullish(val)) return false;
    const str = String(val).trim();
    if (/^\d+$/.test(str)) return false;
    return /^\d{4}-\d{1,2}-\d{1,2}/.test(str) || /^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(str);
  }

  // --------------------------------------------------------------------------
  // 5. CSV & Excel Parsers
  // --------------------------------------------------------------------------
  function parseCSVText(text) {
    const rows = [];
    let currentRow = [];
    let currentVal = '';
    let inQuotes = false;
    const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    for (let i = 0; i < normalized.length; i++) {
      const char = normalized[i];
      const next = normalized[i + 1];

      if (char === '"') {
        if (inQuotes && next === '"') {
          currentVal += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        currentRow.push(currentVal.trim());
        currentVal = '';
      } else if (char === '\n' && !inQuotes) {
        currentRow.push(currentVal.trim());
        if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
        currentRow = [];
        currentVal = '';
      } else {
        currentVal += char;
      }
    }

    if (currentVal.length > 0 || currentRow.length > 0) {
      currentRow.push(currentVal.trim());
      if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
    }

    if (rows.length < 2) {
      throw new Error('CSV file needs a header row and at least one data row.');
    }

    const headers = rows[0].map((h, idx) => (h ? String(h).trim() : `column_${idx + 1}`));
    const dataRows = rows.slice(1, 50001).map(cells => {
      const obj = {};
      headers.forEach((header, idx) => {
        const raw = cells[idx] !== undefined ? cells[idx] : '';
        if (isNullish(raw)) {
          obj[header] = null;
        } else {
          const num = parseNumeric(raw);
          obj[header] = num !== null && !looksLikeDate(raw) ? num : raw;
        }
      });
      return obj;
    });

    return { headers, rows: dataRows };
  }

  async function handleFileUpload(file) {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();

    dom.uploadStatusBar.classList.remove('hidden');
    dom.uploadStatusText.textContent = `Scanning ${file.name}...`;

    try {
      if (ext === 'csv') {
        const text = await file.text();
        const parsed = parseCSVText(text);
        loadDataset({
          name: file.name,
          format: 'CSV',
          headers: parsed.headers,
          rows: parsed.rows
        }, false);
        showToast(`Loaded ${parsed.rows.length.toLocaleString()} rows from ${file.name}`);
      } else if (ext === 'xlsx' || ext === 'xls') {
        if (typeof window.XLSX === 'undefined') {
          throw new Error('Excel parser library is unavailable offline. Please upload a .csv file or check your network connection.');
        }
        const buffer = await file.arrayBuffer();
        const workbook = window.XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) throw new Error('Workbook contains no worksheets.');
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonRows = window.XLSX.utils.sheet_to_json(worksheet, { defval: null });

        if (!jsonRows.length) throw new Error('The first worksheet is empty.');
        const headers = Object.keys(jsonRows[0]);
        const normalizedRows = jsonRows.slice(0, 50000).map(row => {
          const obj = {};
          headers.forEach(h => {
            const val = row[h];
            if (isNullish(val)) {
              obj[h] = null;
            } else {
              const num = parseNumeric(val);
              obj[h] = num !== null && !looksLikeDate(val) ? num : val;
            }
          });
          return obj;
        });

        loadDataset({
          name: file.name,
          format: ext.toUpperCase(),
          headers,
          rows: normalizedRows
        }, false);
        showToast(`Parsed Excel sheet "${firstSheetName}" (${normalizedRows.length.toLocaleString()} rows)`);
      } else {
        throw new Error('Unsupported format. Please choose a .csv, .xlsx, or .xls file.');
      }
    } catch (err) {
      showToast(err.message || 'Unable to parse dataset.');
    } finally {
      dom.uploadStatusBar.classList.add('hidden');
      dom.fileInput.value = '';
    }
  }

  // --------------------------------------------------------------------------
  // 6. Statistical Profiler, Group Breakdowns & Forecasting Engine
  // --------------------------------------------------------------------------
  function quantile(sorted, q) {
    if (!sorted.length) return 0;
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    return sorted[base + 1] !== undefined
      ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
      : sorted[base];
  }

  function pearsonCorrelation(xs, ys) {
    const n = xs.length;
    if (n < 3) return 0;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += xs[i];
      sumY += ys[i];
      sumXY += xs[i] * ys[i];
      sumX2 += xs[i] * xs[i];
      sumY2 += ys[i] * ys[i];
    }
    const numerator = n * sumXY - sumX * sumY;
    const denom = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    return denom === 0 ? 0 : numerator / denom;
  }

  function pickPrimaryMetricColumn(columns) {
    const numCols = columns.filter(c => c.type === 'numeric' && c.stats);
    if (!numCols.length) return null;
    const priority = ['revenue', 'sales', 'profit', 'amount', 'monthly_spend', 'spend', 'units_sold', 'power_kw', 'churn_risk_pct'];
    for (const key of priority) {
      const match = numCols.find(c => c.name.toLowerCase().includes(key));
      if (match) return match;
    }
    return numCols[0];
  }

  function profileDataset(headers, rows) {
    const rowCount = rows.length;
    const colCount = headers.length;
    let totalMissing = 0;
    let totalOutliers = 0;

    const columns = headers.map(name => {
      let missing = 0;
      const nonNull = [];
      const numericVals = [];
      let dateHits = 0;

      rows.forEach(row => {
        const val = row[name];
        if (isNullish(val)) {
          missing++;
        } else {
          nonNull.push(val);
          if (looksLikeDate(val)) {
            dateHits++;
          } else {
            const num = parseNumeric(val);
            if (num !== null) numericVals.push(num);
          }
        }
      });

      totalMissing += missing;
      const nonNullCount = nonNull.length;
      const uniqueCount = new Set(nonNull.map(v => String(v))).size;

      let type = 'categorical';
      if (nonNullCount > 0 && dateHits / nonNullCount >= 0.7) {
        type = 'date';
      } else if (nonNullCount > 0 && numericVals.length / nonNullCount >= 0.75) {
        type = 'numeric';
      }

      const colProfile = {
        name,
        type,
        missing,
        uniqueCount,
        nonNullCount,
        stats: null,
        topCategories: []
      };

      if (type === 'numeric' && numericVals.length > 0) {
        const sorted = [...numericVals].sort((a, b) => a - b);
        const sum = sorted.reduce((acc, v) => acc + v, 0);
        const mean = sum / sorted.length;
        const variance = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / sorted.length;
        const stdDev = Math.sqrt(variance);
        const q1 = quantile(sorted, 0.25);
        const median = quantile(sorted, 0.5);
        const q3 = quantile(sorted, 0.75);
        const iqr = q3 - q1;
        const lowerFence = q1 - 1.5 * iqr;
        const upperFence = q3 + 1.5 * iqr;

        const outlierValues = iqr > 0
          ? numericVals.filter(v => v < lowerFence || v > upperFence)
          : [];
        totalOutliers += outlierValues.length;

        colProfile.stats = {
          min: sorted[0],
          max: sorted[sorted.length - 1],
          sum,
          mean,
          median,
          stdDev,
          q1,
          q3,
          iqr,
          lowerFence,
          upperFence,
          outlierCount: outlierValues.length
        };
      } else {
        const freq = new Map();
        nonNull.forEach(v => {
          const key = String(v);
          freq.set(key, (freq.get(key) || 0) + 1);
        });
        colProfile.topCategories = [...freq.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([label, count]) => ({ label, count }));
      }

      return colProfile;
    });

    // Pairwise correlations
    const numericCols = columns.filter(c => c.type === 'numeric');
    const correlations = [];
    for (let i = 0; i < numericCols.length; i++) {
      for (let j = i + 1; j < numericCols.length; j++) {
        const colA = numericCols[i].name;
        const colB = numericCols[j].name;
        const xs = [];
        const ys = [];
        rows.forEach(r => {
          const a = parseNumeric(r[colA]);
          const b = parseNumeric(r[colB]);
          if (a !== null && b !== null) {
            xs.push(a);
            ys.push(b);
          }
        });
        const r = pearsonCorrelation(xs, ys);
        if (Math.abs(r) >= 0.35) {
          correlations.push({ colA, colB, r });
        }
      }
    }
    correlations.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));

    const totalCells = Math.max(1, rowCount * colCount);
    const completeness = ((totalCells - totalMissing) / totalCells) * 100;

    return {
      rowCount,
      colCount,
      numericCount: numericCols.length,
      categoricalCount: colCount - numericCols.length,
      totalMissing,
      completeness,
      totalOutliers,
      columns,
      correlations
    };
  }

  /**
   * Compute group-by breakdowns, chronological time series, linear regression
   * forecast, and labeled anomaly records for exact AI Copilot grounding.
   */
  function buildDatasetContext() {
    const p = state.profile;
    const primaryMetric = pickPrimaryMetricColumn(p.columns);
    const metricName = primaryMetric ? primaryMetric.name : null;

    // 1. Categorical breakdowns on primary metric (exclude unique ID columns)
    const breakdowns = [];
    if (metricName) {
      const groupCols = p.columns.filter(c =>
        c.type === 'categorical' &&
        c.uniqueCount > 1 &&
        c.uniqueCount <= 25 &&
        c.uniqueCount < p.rowCount * 0.8
      );
      groupCols.slice(0, 4).forEach(cat => {
        const map = new Map();
        let grandTotal = 0;
        state.rows.forEach(r => {
          const key = isNullish(r[cat.name]) ? 'Missing' : String(r[cat.name]);
          const val = parseNumeric(r[metricName]);
          if (val === null) return;
          if (!map.has(key)) map.set(key, { label: key, sum: 0, count: 0 });
          const entry = map.get(key);
          entry.sum += val;
          entry.count++;
          grandTotal += val;
        });

        const segments = [...map.values()]
          .map(e => ({
            label: e.label,
            sum: Number(e.sum.toFixed(2)),
            avg: Number((e.sum / e.count).toFixed(2)),
            count: e.count,
            sharePct: grandTotal !== 0 ? Number(((e.sum / grandTotal) * 100).toFixed(1)) : 0
          }))
          .sort((a, b) => b.sum - a.sum);

        if (segments.length >= 2) {
          breakdowns.push({
            groupBy: cat.name,
            metric: metricName,
            top: segments[0],
            bottom: segments[segments.length - 1],
            segments: segments.slice(0, 8)
          });
        }
      });
    }

    // 2. Time-Series & Linear Regression Forecast
    let timeSeries = null;
    let forecast = null;
    const dateCol = p.columns.find(c => c.type === 'date');
    if (dateCol && metricName) {
      const monthBuckets = new Map();
      const rawDateBuckets = new Map();

      state.rows.forEach(r => {
        const dStr = r[dateCol.name];
        const val = parseNumeric(r[metricName]);
        if (!dStr || val === null) return;
        const isoMatch = String(dStr).trim().match(/^(\d{4}-\d{2})/);
        const monthKey = isoMatch ? isoMatch[1] : String(dStr).trim();
        monthBuckets.set(monthKey, (monthBuckets.get(monthKey) || 0) + val);
        rawDateBuckets.set(String(dStr).trim(), (rawDateBuckets.get(String(dStr).trim()) || 0) + val);
      });

      const useMonthly = monthBuckets.size >= 3;
      const chosenMap = useMonthly ? monthBuckets : rawDateBuckets;
      const points = [...chosenMap.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([period, value]) => ({ period, value: Number(value.toFixed(2)) }));

      if (points.length >= 2) {
        const sortedByVal = [...points].sort((a, b) => b.value - a.value);
        timeSeries = {
          dateCol: dateCol.name,
          granularity: useMonthly ? 'monthly' : 'daily',
          metric: metricName,
          points,
          peak: sortedByVal[0],
          trough: sortedByVal[sortedByVal.length - 1]
        };

        if (points.length >= 3) {
          forecast = computeLinearForecast(points, metricName, useMonthly);
        }
      }
    }

    // 3. Detailed anomalies with row identifiers
    const idCol = p.columns.find(c => c.type === 'categorical' && c.uniqueCount === p.rowCount) || p.columns[0];
    const anomalies = [];
    p.columns
      .filter(c => c.type === 'numeric' && c.stats && c.stats.iqr > 0)
      .forEach(col => {
        const s = col.stats;
        state.rows.forEach((row, idx) => {
          const val = parseNumeric(row[col.name]);
          if (val !== null && (val < s.lowerFence || val > s.upperFence)) {
            anomalies.push({
              column: col.name,
              rowLabel: idCol ? String(row[idCol.name] ?? `Row ${idx + 1}`) : `Row ${idx + 1}`,
              value: val,
              direction: val > s.upperFence ? 'high' : 'low',
              expectedRange: `${formatNumber(s.lowerFence)} .. ${formatNumber(s.upperFence)}`
            });
          }
        });
      });

    return {
      datasetName: state.datasetName,
      format: state.format,
      headers: state.headers,
      profile: p,
      breakdowns,
      timeSeries,
      forecast,
      anomalies: anomalies.slice(0, 20),
      sampleRows: state.rows.slice(0, 8),
      activeChart: {
        type: state.chart.type,
        xCol: state.chart.xCol,
        yCol: state.chart.yCol,
        agg: state.chart.agg,
        series: state.chart.currentSeries.slice(0, 10)
      }
    };
  }

  function computeLinearForecast(points, metricName, isMonthly) {
    const n = points.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += points[i].value;
      sumXY += i * points[i].value;
      sumX2 += i * i;
    }
    const denom = n * sumX2 - sumX * sumX;
    const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
    const intercept = (sumY - slope * sumX) / n;

    const lastPeriod = points[n - 1].period;
    const nextPoints = [];
    for (let step = 1; step <= 3; step++) {
      const predicted = Math.max(0, intercept + slope * (n - 1 + step));
      nextPoints.push({
        period: advancePeriodLabel(lastPeriod, step, isMonthly),
        value: Number(predicted.toFixed(2)),
        isPrediction: true
      });
    }

    const avgVal = sumY / n || 1;
    const relSlopePct = (slope / Math.abs(avgVal)) * 100;
    const direction = Math.abs(relSlopePct) < 1.5 ? 'stable' : (slope > 0 ? 'upward' : 'downward');
    const confidence = n >= 10 ? 'Medium-High' : n >= 5 ? 'Moderate' : 'Low (short history)';

    return {
      metric: metricName,
      observedCount: n,
      direction,
      slopePerPeriod: Number(slope.toFixed(2)),
      slopeLabel: `${slope >= 0 ? '+' : ''}${formatNumber(slope)} / period`,
      confidence,
      points: nextPoints
    };
  }

  function advancePeriodLabel(lastPeriod, step, isMonthly) {
    if (isMonthly && /^\d{4}-\d{2}$/.test(lastPeriod)) {
      const [yStr, mStr] = lastPeriod.split('-');
      const d = new Date(Date.UTC(Number(yStr), Number(mStr) - 1 + step, 1));
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(lastPeriod)) {
      const d = new Date(lastPeriod + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + step);
      return d.toISOString().slice(0, 10);
    }
    return `Forecast +${step}`;
  }

  // --------------------------------------------------------------------------
  // 7. Backend API Integration Layer
  // --------------------------------------------------------------------------
  async function checkBackendHealth() {
    if (window.location.protocol === 'file:') {
      state.backendAvailable = false;
      updateEngineStatusUI('Static Preview • Run node server.js for AI API', false);
      return;
    }

    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      state.backendAvailable = true;
      const label = data.externalApiConfigured
        ? `Copilot API • ${data.provider} (${data.model})`
        : 'Copilot Server • Grounded Local Engine';
      updateEngineStatusUI(label, true);
    } catch {
      state.backendAvailable = false;
      updateEngineStatusUI('Offline / Static Mode • Start server.js', false);
    }
  }

  function updateEngineStatusUI(text, online) {
    dom.aiEngineStatusText.textContent = text;
    dom.aiEngineStatusDot.style.background = online ? 'var(--accent-emerald)' : 'var(--accent-amber)';
  }

  async function callBackendApi(endpoint, payload) {
    if (window.location.protocol === 'file:') {
      throw new Error('Backend server is not running (opened via file://). Start the server with "node server.js" and visit http://localhost:3000.');
    }
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Server returned HTTP ${res.status}`);
    }
    return data;
  }

  async function runAIAnalysisPipeline() {
    dom.aiAnalysisBadge.textContent = 'ANALYZING...';
    dom.aiSummaryLoading.classList.remove('hidden');
    dom.aiSummaryError.classList.add('hidden');
    dom.retryAiAnalyzeBtn.classList.add('hidden');
    dom.aiSummaryText.textContent = '';

    try {
      const result = await callBackendApi('/api/ai/analyze', {
        datasetContext: state.datasetContext
      });
      state.aiAnalysis = result;
      renderAIBriefing(result);
      renderInsights();
    } catch (err) {
      dom.aiAnalysisBadge.textContent = 'FALLBACK';
      dom.aiSummaryError.textContent = `AI request notice: ${err.message}. Showing local statistical findings below.`;
      dom.aiSummaryError.classList.remove('hidden');
      dom.retryAiAnalyzeBtn.classList.remove('hidden');
      const localFallback = buildLocalFallbackAnalysis();
      state.aiAnalysis = localFallback;
      renderAIBriefing(localFallback);
      renderInsights();
    } finally {
      dom.aiSummaryLoading.classList.add('hidden');
    }
  }

  /**
   * Local safety fallback only used when server.js isn't running (e.g. file:// preview).
   */
  function buildLocalFallbackAnalysis() {
    const p = state.profile;
    const primary = pickPrimaryMetricColumn(p.columns);
    const bd = state.datasetContext.breakdowns[0];
    const summary = `${state.datasetName} has ${p.rowCount} records across ${p.colCount} columns (${p.completeness.toFixed(1)}% complete).${primary ? ` "${primary.name}" totals ${formatNumber(primary.stats.sum)} (avg ${formatNumber(primary.stats.mean)}).` : ''}${bd ? ` Top ${bd.groupBy} is "${bd.top.label}" (${formatNumber(bd.top.sum)}).` : ''}`;

    const insights = [];
    if (bd) {
      insights.push({
        category: 'trend',
        severity: 'positive',
        tag: 'Top Segment',
        title: `"${bd.top.label}" leads "${bd.groupBy}"`,
        body: `"${bd.top.label}" generates ${bd.top.sharePct}% of ${bd.metric}, compared to ${bd.bottom.sharePct}% from "${bd.bottom.label}".`
      });
    }
    p.correlations.slice(0, 2).forEach(c => {
      insights.push({
        category: 'correlation',
        severity: 'positive',
        tag: `r = ${c.r.toFixed(2)}`,
        title: `Correlation: "${c.colA}" & "${c.colB}"`,
        body: `Pearson r = ${c.r.toFixed(3)} indicates a meaningful linear relationship.`
      });
    });
    if (p.totalMissing > 0) {
      insights.push({
        category: 'quality',
        severity: 'medium',
        tag: 'Missing Cells',
        title: `${p.totalMissing} missing cell(s) detected`,
        body: 'Fill or validate empty values before relying on averages or forecasts.'
      });
    }

    const anomalies = state.datasetContext.anomalies.slice(0, 4).map(a => ({
      ...a,
      severity: a.direction === 'high' ? 'high' : 'medium',
      title: `Unusual ${a.direction} value in "${a.column}" (${formatNumber(a.value)})`,
      explanation: `${a.rowLabel} sits outside IQR range [${a.expectedRange}].`,
      whyItMatters: 'Outliers can skew averages and indicate bulk events or logging errors.'
    }));

    return {
      summary,
      insights,
      anomalies,
      recommendations: bd ? [{
        priority: 'High Impact',
        title: `Replicate "${bd.top.label}" playbook in "${bd.bottom.label}"`,
        action: `Review why "${bd.top.label}" captures ${bd.top.sharePct}% of ${bd.metric} and address bottlenecks in "${bd.bottom.label}".`
      }] : [],
      forecastSummary: state.datasetContext.forecast
        ? `PREDICTION: "${state.datasetContext.forecast.metric}" is trending ${state.datasetContext.forecast.direction}.`
        : 'Not enough sequential time periods for forecasting.',
      confidenceNote: `Sample size: ${p.rowCount} rows.`,
      source: 'local-browser-fallback'
    };
  }

  // --------------------------------------------------------------------------
  // 8. Dataset Loading & Dashboard Rendering Pipeline
  // --------------------------------------------------------------------------
  function loadDataset(dataset, isSample = false) {
    state.datasetName = dataset.name;
    state.format = dataset.format;
    state.headers = dataset.headers;
    state.rows = dataset.rows;
    state.profile = profileDataset(dataset.headers, dataset.rows);
    state.chatHistory = [];

    state.table.search = '';
    state.table.sortCol = null;
    state.table.sortDir = 'asc';
    state.table.page = 1;
    dom.tableSearchInput.value = '';

    // Pick smart default chart axes (prefer date for trend if available, else categorical)
    const catOrDate = state.profile.columns.find(c => c.type === 'categorical' && c.uniqueCount <= 25 && c.uniqueCount > 1)
      || state.profile.columns.find(c => c.type === 'date')
      || state.profile.columns[0];
    const numCol = pickPrimaryMetricColumn(state.profile.columns) || state.profile.columns[0];

    state.chart.xCol = catOrDate ? catOrDate.name : '';
    state.chart.yCol = numCol ? numCol.name : '';

    if (!isSample) {
      dom.sampleBtns.forEach(btn => btn.classList.remove('active'));
    }

    populateChartSelectors();
    renderCharts();
    state.datasetContext = buildDatasetContext();

    renderSidebarAndKpis();
    renderSchemaList();
    renderTable();
    renderForecastCard();
    renderReportPreview();
    seedWelcomeChat();
    runAIAnalysisPipeline();
  }

  function renderSidebarAndKpis() {
    const p = state.profile;
    dom.sidebarFormatBadge.textContent = state.format;
    dom.sidebarDatasetName.textContent = state.datasetName;
    dom.sidebarDatasetName.title = state.datasetName;
    dom.sidebarRowCount.textContent = p.rowCount.toLocaleString();
    dom.sidebarColCount.textContent = p.colCount;
    dom.sidebarHealthScore.textContent = `${p.completeness.toFixed(1)}%`;

    dom.kpiRows.textContent = p.rowCount.toLocaleString();
    dom.kpiRowsSub.textContent = `${state.format} source • ${state.datasetName}`;
    dom.kpiCols.textContent = p.colCount;
    dom.kpiColsSub.textContent = `${p.numericCount} numeric • ${p.categoricalCount} categorical`;
    dom.kpiQuality.textContent = `${p.completeness.toFixed(1)}%`;
    dom.kpiQualitySub.textContent = `${p.totalMissing} missing cell${p.totalMissing === 1 ? '' : 's'} detected`;
    dom.kpiAnomalies.textContent = p.totalOutliers;
    dom.kpiAnomaliesSub.textContent = `IQR outlier signals detected`;
  }

  function renderSchemaList() {
    const cols = state.profile.columns;
    dom.schemaBadge.textContent = `${cols.length} fields`;
    dom.schemaList.innerHTML = cols.map(col => {
      const typeClass = col.type === 'numeric' ? 'type-num' : col.type === 'date' ? 'type-date' : 'type-str';
      const typeLabel = col.type === 'numeric' ? 'NUM' : col.type === 'date' ? 'DATE' : 'STR';
      const statText = col.type === 'numeric' && col.stats
        ? `μ ${formatNumber(col.stats.mean)} • ${col.missing} null`
        : `${col.uniqueCount} uniq • ${col.missing} null`;

      return `
        <div class="schema-item">
          <div class="schema-col-info">
            <span class="type-pill ${typeClass}">${typeLabel}</span>
            <span class="schema-col-name" title="${escapeHtml(col.name)}">${escapeHtml(col.name)}</span>
          </div>
          <span class="schema-col-stats">${escapeHtml(statText)}</span>
        </div>
      `;
    }).join('');
  }

  function renderAIBriefing(analysis) {
    dom.aiAnalysisBadge.textContent = analysis.source === 'grounded-local-engine' ? 'GROUNDED AI' : 'AI READY';
    dom.aiSummarySourceBadge.textContent = analysis.source || 'AI Engine';
    dom.aiSummaryText.innerHTML = renderSafeMarkdown(analysis.summary || 'Summary unavailable.');
    dom.aiConfidenceNote.textContent = analysis.confidenceNote
      ? `Confidence & Scope: ${analysis.confidenceNote}`
      : 'Analysis strictly grounded in uploaded records.';

    if (analysis.forecastSummary) {
      dom.forecastNarrative.innerHTML = renderSafeMarkdown(analysis.forecastSummary);
    }

    const recs = analysis.recommendations || [];
    dom.recommendationsList.innerHTML = recs.length
      ? recs.map(r => `
        <article class="rec-card">
          <span class="rec-priority">${escapeHtml(r.priority || 'Action')}</span>
          <h4 class="rec-title">${escapeHtml(r.title)}</h4>
          <p class="rec-action">${escapeHtml(r.action)}</p>
        </article>
      `).join('')
      : '<p class="muted-text">No recommendations generated yet.</p>';
  }

  function renderForecastCard() {
    const fc = state.datasetContext?.forecast;
    if (!fc || !fc.points || !fc.points.length) {
      dom.forecastNarrative.textContent = 'Upload a dataset with a date column spanning 3+ time periods to unlock trend forecasting.';
      dom.forecastList.innerHTML = '';
      return;
    }

    dom.forecastList.innerHTML = fc.points.map(pt => `
      <div class="forecast-pill">
        <span class="forecast-pill-period">${escapeHtml(pt.period)}</span>
        <span class="forecast-pill-val">${formatNumber(pt.value)}</span>
        <span class="forecast-pill-tag">Prediction</span>
      </div>
    `).join('');
  }

  function renderInsights() {
    const ai = state.aiAnalysis || { insights: [], anomalies: [] };
    const combined = [
      ...(ai.anomalies || []).map(a => ({
        category: 'anomaly',
        severity: a.severity || 'high',
        tag: 'Anomaly',
        title: a.title || `Unusual value in ${a.column}`,
        body: a.explanation || '',
        whyItMatters: a.whyItMatters || ''
      })),
      ...(ai.insights || []).map(i => ({
        category: i.category || 'trend',
        severity: i.severity || 'positive',
        tag: i.tag || 'Insight',
        title: i.title,
        body: i.body,
        whyItMatters: ''
      }))
    ];

    dom.insightsCountBadge.textContent = combined.length;
    dom.kpiAnomaliesSub.textContent = `${combined.length} total AI findings`;

    const filtered = state.insightFilter === 'all'
      ? combined
      : combined.filter(item => item.category === state.insightFilter);

    if (!filtered.length) {
      dom.insightsList.innerHTML = `<div class="insight-card"><p class="insight-body">No findings match this filter category.</p></div>`;
      return;
    }

    dom.insightsList.innerHTML = filtered.map(item => `
      <article class="insight-card severity-${escapeHtml(item.severity)}">
        <div class="insight-top">
          <h3 class="insight-title">${escapeHtml(item.title)}</h3>
          <span class="insight-tag">${escapeHtml(item.tag)}</span>
        </div>
        <p class="insight-body">${escapeHtml(item.body)}</p>
        ${item.whyItMatters ? `<p class="insight-why"><strong>Why it matters:</strong> ${escapeHtml(item.whyItMatters)}</p>` : ''}
      </article>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // 9. Data Preview Table (Filter, Sort, Paginate, Outlier Highlight)
  // --------------------------------------------------------------------------
  function getFilteredAndSortedRows() {
    const query = state.table.search.trim().toLowerCase();
    let filtered = state.rows;

    if (query) {
      filtered = state.rows.filter(row =>
        state.headers.some(h => String(row[h] ?? '').toLowerCase().includes(query))
      );
    }

    if (state.table.sortCol) {
      const col = state.table.sortCol;
      const dir = state.table.sortDir === 'asc' ? 1 : -1;
      const colProfile = state.profile.columns.find(c => c.name === col);
      const isNum = colProfile && colProfile.type === 'numeric';

      filtered = [...filtered].sort((a, b) => {
        const va = a[col];
        const vb = b[col];
        if (isNullish(va) && isNullish(vb)) return 0;
        if (isNullish(va)) return 1;
        if (isNullish(vb)) return -1;
        if (isNum) return (parseNumeric(va) - parseNumeric(vb)) * dir;
        return String(va).localeCompare(String(vb)) * dir;
      });
    }

    return filtered;
  }

  function renderTable() {
    const filtered = getFilteredAndSortedRows();
    const total = filtered.length;
    const perPage = state.table.rowsPerPage;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    state.table.page = Math.min(state.table.page, totalPages);

    const startIdx = (state.table.page - 1) * perPage;
    const pageRows = filtered.slice(startIdx, startIdx + perPage);

    dom.tableHead.innerHTML = `<tr>${state.headers.map(h => {
      const isSorted = state.table.sortCol === h;
      const arrow = isSorted ? (state.table.sortDir === 'asc' ? '▲' : '▼') : '⇅';
      return `<th data-col="${escapeHtml(h)}"><span class="th-inner">${escapeHtml(h)} <span class="sort-indicator">${arrow}</span></span></th>`;
    }).join('')}</tr>`;

    dom.tableHead.querySelectorAll('th').forEach(th => {
      th.addEventListener('click', () => {
        const col = th.dataset.col;
        if (state.table.sortCol === col) {
          state.table.sortDir = state.table.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          state.table.sortCol = col;
          state.table.sortDir = 'asc';
        }
        renderTable();
      });
    });

    if (pageRows.length === 0) {
      dom.tableBody.innerHTML = `<tr><td colspan="${state.headers.length}" style="text-align:center; padding: 2rem; color: var(--text-muted);">No matching records found.</td></tr>`;
    } else {
      const colMap = new Map(state.profile.columns.map(c => [c.name, c]));
      dom.tableBody.innerHTML = pageRows.map(row => `<tr>${state.headers.map(h => {
        const val = row[h];
        if (isNullish(val)) return `<td class="cell-null">NULL</td>`;
        const colP = colMap.get(h);
        let cls = '';
        if (colP && colP.type === 'numeric' && colP.stats && colP.stats.iqr > 0) {
          const num = parseNumeric(val);
          if (num !== null && (num < colP.stats.lowerFence || num > colP.stats.upperFence)) {
            cls = 'cell-outlier';
          }
        }
        const display = colP && colP.type === 'numeric' ? formatNumber(parseNumeric(val)) : String(val);
        return `<td class="${cls}" title="${escapeHtml(val)}">${escapeHtml(display)}</td>`;
      }).join('')}</tr>`).join('');
    }

    const from = total === 0 ? 0 : startIdx + 1;
    const to = Math.min(startIdx + perPage, total);
    dom.tablePaginationInfo.textContent = `Showing ${from}–${to} of ${total.toLocaleString()} rows`;
    dom.pageIndicator.textContent = `Page ${state.table.page} / ${totalPages}`;
    dom.prevPageBtn.disabled = state.table.page <= 1;
    dom.nextPageBtn.disabled = state.table.page >= totalPages;
  }

  // --------------------------------------------------------------------------
  // 10. HiDPI Canvas Visualizations (with Forecast Prediction Overlay)
  // --------------------------------------------------------------------------
  function populateChartSelectors() {
    dom.xAxisSelect.innerHTML = state.headers.map(h =>
      `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`
    ).join('');
    dom.xAxisSelect.value = state.chart.xCol;

    const numHeaders = state.profile.columns.filter(c => c.type === 'numeric').map(c => c.name);
    const yOptions = numHeaders.length ? numHeaders : state.headers;
    dom.yAxisSelect.innerHTML = yOptions.map(h =>
      `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`
    ).join('');
    if (!yOptions.includes(state.chart.yCol)) {
      state.chart.yCol = yOptions[0] || '';
    }
    dom.yAxisSelect.value = state.chart.yCol;
  }

  function setupHiDPICanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(280, Math.floor(rect.width));
    const height = Math.max(240, Math.floor(rect.height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function aggregateSeries(xCol, yCol, agg) {
    const groups = new Map();
    state.rows.forEach(row => {
      const xRaw = isNullish(row[xCol]) ? 'Missing' : String(row[xCol]);
      const yNum = parseNumeric(row[yCol]);
      if (!groups.has(xRaw)) groups.set(xRaw, { sum: 0, count: 0, validCount: 0 });
      const g = groups.get(xRaw);
      g.count++;
      if (yNum !== null) {
        g.sum += yNum;
        g.validCount++;
      }
    });

    const entries = [...groups.entries()].map(([label, g]) => {
      let value = 0;
      if (agg === 'count') value = g.count;
      else if (agg === 'avg') value = g.validCount ? g.sum / g.validCount : 0;
      else value = g.sum;
      return { label, value, count: g.count };
    });

    const xColProfile = state.profile.columns.find(c => c.name === xCol);
    if (xColProfile && xColProfile.type === 'date') {
      entries.sort((a, b) => a.label.localeCompare(b.label));
    } else if (state.chart.type !== 'line') {
      entries.sort((a, b) => b.value - a.value);
    }

    return entries.slice(0, 14);
  }

  function renderCharts() {
    renderPrimaryChart();
    renderSecondaryHistogram();
    if (state.datasetContext) {
      state.datasetContext.activeChart = {
        type: state.chart.type,
        xCol: state.chart.xCol,
        yCol: state.chart.yCol,
        agg: state.chart.agg,
        series: state.chart.currentSeries.slice(0, 10)
      };
    }
  }

  function renderPrimaryChart() {
    const { ctx, width, height } = setupHiDPICanvas(dom.primaryCanvas);
    const { type, xCol, yCol, agg } = state.chart;
    state.chart.primaryHitboxes = [];
    dom.primaryChartBadge.textContent = type.toUpperCase();

    if (!xCol || !yCol || state.rows.length === 0) return;

    if (type === 'scatter') {
      state.chart.currentSeries = [];
      dom.primaryChartTitle.textContent = `${yCol} vs. ${xCol}`;
      dom.primaryChartSubtitle.textContent = 'Pairwise observation scatter plot';
      drawScatterChart(ctx, width, height, xCol, yCol);
      return;
    }

    const series = aggregateSeries(xCol, yCol, agg);
    state.chart.currentSeries = series;
    const aggLabel = agg === 'sum' ? 'Total' : agg === 'avg' ? 'Average' : 'Count of';
    dom.primaryChartTitle.textContent = `${aggLabel} ${yCol} by ${xCol}`;
    dom.primaryChartSubtitle.textContent = `Showing top ${series.length} ${xCol} groups`;

    if (type === 'donut') {
      drawDonutChart(ctx, width, height, series);
    } else if (type === 'line') {
      drawLineChart(ctx, width, height, series, xCol, yCol);
    } else {
      drawBarChart(ctx, width, height, series);
    }
  }

  function drawGridAndAxes(ctx, pad, plotW, plotH, maxVal, minVal = 0) {
    const steps = 4;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= steps; i++) {
      const y = pad.top + (plotH * i) / steps;
      const val = maxVal - ((maxVal - minVal) * i) / steps;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillText(formatNumber(val, 1), pad.left - 8, y);
    }
  }

  function drawBarChart(ctx, width, height, series) {
    const pad = { top: 20, right: 18, bottom: 52, left: 64 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(1, ...series.map(d => d.value)) * 1.12;

    drawGridAndAxes(ctx, pad, plotW, plotH, maxVal, 0);

    const slotW = plotW / Math.max(1, series.length);
    const barW = Math.min(48, Math.max(12, slotW * 0.62));

    series.forEach((d, idx) => {
      const barH = Math.max(2, (d.value / maxVal) * plotH);
      const x = pad.left + idx * slotW + (slotW - barW) / 2;
      const y = pad.top + plotH - barH;

      const grad = ctx.createLinearGradient(x, y, x, pad.top + plotH);
      grad.addColorStop(0, '#a855f7');
      grad.addColorStop(0.55, '#3b82f6');
      grad.addColorStop(1, 'rgba(6, 182, 212, 0.72)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [7, 7, 2, 2]);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      const shortLabel = d.label.length > 10 ? d.label.slice(0, 9) + '…' : d.label;
      ctx.fillText(shortLabel, x + barW / 2, pad.top + plotH + 18);
      ctx.restore();

      state.chart.primaryHitboxes.push({
        type: 'rect',
        x, y, w: barW, h: barH,
        cx: x + barW / 2,
        cy: y,
        label: d.label,
        value: d.value,
        extra: `${d.count} row(s)`
      });
    });
  }

  function drawLineChart(ctx, width, height, series, xCol, yCol) {
    const pad = { top: 20, right: 24, bottom: 52, left: 64 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Append linear forecast points when X is a date column and Y has >= 3 points
    const xColProfile = state.profile.columns.find(c => c.name === xCol);
    let combined = series.map(d => ({ ...d, isPrediction: false }));
    if (xColProfile && xColProfile.type === 'date' && series.length >= 3) {
      const fc = computeLinearForecast(series.map(s => ({ period: s.label, value: s.value })), yCol, false);
      combined = combined.concat(fc.points.map(pt => ({
        label: pt.period,
        value: pt.value,
        count: 0,
        isPrediction: true
      })));
      dom.primaryChartSubtitle.textContent = 'Solid line: observed data • Dashed line: linear trend PREDICTION';
    }

    const maxVal = Math.max(1, ...combined.map(d => d.value)) * 1.12;
    drawGridAndAxes(ctx, pad, plotW, plotH, maxVal, 0);

    const points = combined.map((d, i) => ({
      x: pad.left + (combined.length === 1 ? plotW / 2 : (i / (combined.length - 1)) * plotW),
      y: pad.top + plotH - (d.value / maxVal) * plotH,
      ...d
    }));

    const observedPts = points.filter(p => !p.isPrediction);
    const predPts = points.filter(p => p.isPrediction);

    // Observed area & line
    if (observedPts.length > 1) {
      const areaGrad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
      areaGrad.addColorStop(0, 'rgba(139, 92, 246, 0.36)');
      areaGrad.addColorStop(1, 'rgba(6, 182, 212, 0.01)');

      ctx.beginPath();
      ctx.moveTo(observedPts[0].x, pad.top + plotH);
      observedPts.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(observedPts[observedPts.length - 1].x, pad.top + plotH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      const lineGrad = ctx.createLinearGradient(pad.left, 0, pad.left + plotW, 0);
      lineGrad.addColorStop(0, '#a855f7');
      lineGrad.addColorStop(1, '#3b82f6');
      ctx.beginPath();
      observedPts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Forecast dashed line
    if (predPts.length > 0 && observedPts.length > 0) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      const anchor = observedPts[observedPts.length - 1];
      ctx.moveTo(anchor.x, anchor.y);
      predPts.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    const labelStep = Math.max(1, Math.ceil(points.length / 7));
    points.forEach((p, idx) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = '#0b1120';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = p.isPrediction ? '#22d3ee' : '#a855f7';
      ctx.stroke();

      if (idx % labelStep === 0 || idx === points.length - 1) {
        ctx.fillStyle = p.isPrediction ? '#67e8f9' : '#94a3b8';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        const shortLabel = p.label.length > 10 ? p.label.slice(0, 9) + '…' : p.label;
        ctx.fillText(shortLabel, p.x, pad.top + plotH + 18);
      }

      state.chart.primaryHitboxes.push({
        type: 'circle',
        cx: p.x,
        cy: p.y,
        r: 12,
        label: p.isPrediction ? `${p.label} (Prediction)` : p.label,
        value: p.value,
        extra: p.isPrediction ? 'Forecast projection' : `${p.count} row(s)`
      });
    });
  }

  function drawScatterChart(ctx, width, height, xCol, yCol) {
    const pad = { top: 20, right: 24, bottom: 52, left: 64 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const pts = [];
    state.rows.forEach((r, idx) => {
      const y = parseNumeric(r[yCol]);
      const xNum = parseNumeric(r[xCol]);
      if (y !== null) {
        pts.push({
          xVal: xNum !== null ? xNum : idx + 1,
          yVal: y,
          label: String(r[xCol] ?? `Row ${idx + 1}`)
        });
      }
    });

    if (!pts.length) return;
    const minX = Math.min(...pts.map(p => p.xVal));
    const maxX = Math.max(...pts.map(p => p.xVal), minX + 1);
    const minY = Math.min(0, ...pts.map(p => p.yVal));
    const maxY = Math.max(1, ...pts.map(p => p.yVal)) * 1.1;

    drawGridAndAxes(ctx, pad, plotW, plotH, maxY, minY);

    pts.forEach(p => {
      const px = pad.left + ((p.xVal - minX) / (maxX - minX || 1)) * plotW;
      const py = pad.top + plotH - ((p.yVal - minY) / (maxY - minY || 1)) * plotH;

      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.72)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      state.chart.primaryHitboxes.push({
        type: 'circle',
        cx: px,
        cy: py,
        r: 10,
        label: `${xCol}: ${p.label}`,
        value: p.yVal,
        extra: `${yCol}`
      });
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(xCol, pad.left + plotW / 2, pad.top + plotH + 28);
  }

  function drawDonutChart(ctx, width, height, series) {
    const palette = ['#8b5cf6', '#3b82f6', '#06b6d4', '#a855f7', '#6366f1', '#22d3ee', '#ec4899', '#10b981'];
    const total = series.reduce((acc, d) => acc + Math.max(0, d.value), 0) || 1;
    const cx = width * 0.36;
    const cy = height * 0.5;
    const outerR = Math.min(width * 0.28, height * 0.4);
    const innerR = outerR * 0.58;

    let startAngle = -Math.PI / 2;
    const topSlices = series.slice(0, 7);

    topSlices.forEach((d, idx) => {
      const sliceAngle = (Math.max(0, d.value) / total) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;
      const color = palette[idx % palette.length];

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startAngle, endAngle);
      ctx.arc(cx, cy, innerR, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      const mid = (startAngle + endAngle) / 2;
      state.chart.primaryHitboxes.push({
        type: 'circle',
        cx: cx + Math.cos(mid) * ((outerR + innerR) / 2),
        cy: cy + Math.sin(mid) * ((outerR + innerR) / 2),
        r: 22,
        label: d.label,
        value: d.value,
        extra: `${((d.value / total) * 100).toFixed(1)}% share`
      });

      startAngle = endAngle;
    });

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatNumber(total, 1), cx, cy - 6);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('TOTAL', cx, cy + 12);

    const legendX = width * 0.65;
    let legendY = Math.max(28, cy - (topSlices.length * 24) / 2);
    topSlices.forEach((d, idx) => {
      const color = palette[idx % palette.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(legendX, legendY - 6, 11, 11, 3);
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'left';
      const pct = ((d.value / total) * 100).toFixed(1);
      const lbl = d.label.length > 14 ? d.label.slice(0, 13) + '…' : d.label;
      ctx.fillText(`${lbl} (${pct}%)`, legendX + 18, legendY);
      legendY += 25;
    });
  }

  function renderSecondaryHistogram() {
    const { ctx, width, height } = setupHiDPICanvas(dom.secondaryCanvas);
    state.chart.secondaryHitboxes = [];

    const yCol = state.chart.yCol;
    const colProfile = state.profile.columns.find(c => c.name === yCol);
    const values = state.rows.map(r => parseNumeric(r[yCol])).filter(v => v !== null);

    if (!colProfile || values.length === 0) {
      dom.secondaryChartTitle.textContent = 'Numeric Distribution';
      dom.numericStatsStrip.innerHTML = '';
      ctx.fillStyle = '#64748b';
      ctx.font = '13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Select a numeric column to view its distribution', width / 2, height / 2);
      return;
    }

    dom.secondaryChartTitle.textContent = `${yCol} Distribution`;
    const s = colProfile.stats;
    dom.numericStatsStrip.innerHTML = `
      <div class="mini-stat-box"><span>Min</span><strong>${formatNumber(s.min)}</strong></div>
      <div class="mini-stat-box"><span>Median</span><strong>${formatNumber(s.median)}</strong></div>
      <div class="mini-stat-box"><span>Mean</span><strong>${formatNumber(s.mean)}</strong></div>
      <div class="mini-stat-box"><span>Max</span><strong>${formatNumber(s.max)}</strong></div>
    `;

    const binsCount = Math.min(8, Math.max(4, Math.ceil(Math.sqrt(values.length))));
    const range = s.max - s.min || 1;
    const binWidth = range / binsCount;
    const bins = Array.from({ length: binsCount }, (_, i) => ({
      from: s.min + i * binWidth,
      to: s.min + (i + 1) * binWidth,
      count: 0
    }));

    values.forEach(v => {
      const idx = Math.min(binsCount - 1, Math.floor((v - s.min) / binWidth));
      bins[idx].count++;
    });

    const pad = { top: 20, right: 16, bottom: 48, left: 46 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxCount = Math.max(1, ...bins.map(b => b.count));

    drawGridAndAxes(ctx, pad, plotW, plotH, maxCount, 0);

    const slotW = plotW / bins.length;
    const barW = Math.max(12, slotW * 0.72);

    bins.forEach((b, i) => {
      const barH = Math.max(2, (b.count / maxCount) * plotH);
      const x = pad.left + i * slotW + (slotW - barW) / 2;
      const y = pad.top + plotH - barH;

      const grad = ctx.createLinearGradient(x, y, x, pad.top + plotH);
      grad.addColorStop(0, '#06b6d4');
      grad.addColorStop(1, 'rgba(59, 130, 246, 0.55)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [6, 6, 2, 2]);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(formatNumber(b.from, 0), x + barW / 2, pad.top + plotH + 17);

      state.chart.secondaryHitboxes.push({
        type: 'rect',
        x, y, w: barW, h: barH,
        cx: x + barW / 2,
        cy: y,
        label: `${formatNumber(b.from, 1)} – ${formatNumber(b.to, 1)}`,
        value: b.count,
        extra: 'observations'
      });
    });
  }

  function attachCanvasTooltip(canvas, tooltipEl, getHitboxes) {
    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hitboxes = getHitboxes();

      const hit = hitboxes.find(box => {
        if (box.type === 'rect') {
          return mx >= box.x && mx <= box.x + box.w && my >= box.y - 6 && my <= box.y + box.h;
        }
        return Math.hypot(mx - box.cx, my - box.cy) <= box.r;
      });

      if (!hit) {
        tooltipEl.classList.add('hidden');
        return;
      }

      tooltipEl.innerHTML = `
        <strong>${escapeHtml(hit.label)}</strong><br/>
        <span class="font-mono" style="color:#67e8f9">${formatNumber(hit.value)}</span>
        <span style="color:#94a3b8"> • ${escapeHtml(hit.extra)}</span>
      `;
      tooltipEl.style.left = `${hit.cx}px`;
      tooltipEl.style.top = `${Math.max(40, hit.cy)}px`;
      tooltipEl.classList.remove('hidden');
    });

    canvas.addEventListener('mouseleave', () => tooltipEl.classList.add('hidden'));
  }

  // --------------------------------------------------------------------------
  // 11. Data Copilot Chat & Explain Modal
  // --------------------------------------------------------------------------
  function seedWelcomeChat() {
    const p = state.profile;
    dom.chatMessages.innerHTML = '';
    appendCopilotMessage({
      sender: 'ai',
      rawText: `Hello! I'm **Data Copilot**. I've analyzed **${state.datasetName}** (${p.rowCount.toLocaleString()} rows × ${p.colCount} columns). Ask me about sales trends, top or lowest segments, anomalies, or what to focus on next month.`,
      keyMetrics: [
        `${p.completeness.toFixed(1)}% complete`,
        `${p.totalOutliers} anomalies`,
        `${p.correlations.length} correlations`
      ],
      confidence: 'High'
    });
  }

  function appendCopilotMessage({ sender, rawText, keyMetrics = [], followUpQuestions = [], confidence = '', limitationNote = '', isError = false }) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;

    const isLimited = confidence.toLowerCase().includes('limited');
    const confHtml = sender === 'ai' && confidence
      ? `<span class="confidence-badge ${isLimited ? 'limited' : ''}">${escapeHtml(confidence)}</span>`
      : '';

    const pillsHtml = keyMetrics.length
      ? `<div class="chat-metric-pills">${keyMetrics.map(m => `<span class="chat-metric-pill">${escapeHtml(m)}</span>`).join('')}</div>`
      : '';

    const limitationHtml = limitationNote
      ? `<div class="confidence-note" style="margin-top:0.5rem; font-size:0.74rem;">Note: ${escapeHtml(limitationNote)}</div>`
      : '';

    const followUpsHtml = followUpQuestions.length
      ? `<div class="chat-followups">${followUpQuestions.map(q => `<button type="button" class="followup-chip">${escapeHtml(q)}</button>`).join('')}</div>`
      : '';

    bubble.innerHTML = `
      <div class="chat-meta-row">
        <span class="chat-sender">${sender === 'user' ? 'You' : 'Data Copilot'}</span>
        ${confHtml}
      </div>
      <div ${isError ? 'style="color:#fecdd3"' : ''}>${sender === 'user' ? escapeHtml(rawText) : renderSafeMarkdown(rawText)}</div>
      ${pillsHtml}
      ${limitationHtml}
      ${followUpsHtml}
    `;

    bubble.querySelectorAll('.followup-chip').forEach(btn => {
      btn.addEventListener('click', () => sendCopilotQuery(btn.textContent));
    });

    dom.chatMessages.appendChild(bubble);
    dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
  }

  async function sendCopilotQuery(text) {
    const trimmed = text.trim();
    if (!trimmed || state.isChatBusy) return;

    state.isChatBusy = true;
    dom.chatSendBtn.disabled = true;
    dom.chatInput.value = '';

    appendCopilotMessage({ sender: 'user', rawText: trimmed });
    dom.chatTypingIndicator.classList.remove('hidden');

    try {
      const reply = await callBackendApi('/api/ai/chat', {
        question: trimmed,
        history: state.chatHistory,
        datasetContext: state.datasetContext
      });

      state.chatHistory.push({ role: 'user', content: trimmed });
      state.chatHistory.push({ role: 'assistant', content: reply.answer });

      appendCopilotMessage({
        sender: 'ai',
        rawText: reply.answer,
        keyMetrics: reply.keyMetrics || [],
        followUpQuestions: reply.followUpQuestions || [],
        confidence: reply.confidence || 'High',
        limitationNote: reply.limitationNote || ''
      });
    } catch (err) {
      appendCopilotMessage({
        sender: 'ai',
        rawText: `Unable to reach the Data Copilot API (${err.message}). Please ensure \`node server.js\` is running and try again.`,
        isError: true,
        confidence: 'Error'
      });
    } finally {
      state.isChatBusy = false;
      dom.chatSendBtn.disabled = false;
      dom.chatTypingIndicator.classList.add('hidden');
    }
  }

  async function openExplainModal(mode = 'dataset') {
    dom.explainModal.classList.remove('hidden');
    dom.explainModalTitle.textContent = mode === 'chart' ? 'Explain This Chart' : 'Explain My Data';
    dom.explainModalLoading.classList.remove('hidden');
    dom.explainModalBody.innerHTML = '';

    try {
      const data = await callBackendApi('/api/ai/explain', {
        mode,
        datasetContext: state.datasetContext
      });

      const guideHtml = (data.columnGuide || []).map(item => `
        <div class="explain-guide-item">
          <strong>${escapeHtml(item.name)}</strong>
          <span>${escapeHtml(item.meaning)}</span>
        </div>
      `).join('');

      const qHtml = (data.suggestedQuestions || []).map(q =>
        `<button type="button" class="prompt-chip modal-ask-chip">${escapeHtml(q)}</button>`
      ).join('');

      dom.explainModalBody.innerHTML = `
        <h3 style="font-size:1.02rem; color:#e2e8f0;">${escapeHtml(data.title)}</h3>
        <p class="explain-overview">${renderSafeMarkdown(data.overview)}</p>
        <div>
          <span class="nav-group-label" style="padding-left:0;">Field &amp; Metric Guide</span>
          <div class="explain-guide-list">${guideHtml}</div>
        </div>
        ${qHtml ? `<div><span class="nav-group-label" style="padding-left:0;">Ask Data Copilot Next</span><div class="quick-prompts" style="margin-top:0.4rem;">${qHtml}</div></div>` : ''}
      `;

      dom.explainModalBody.querySelectorAll('.modal-ask-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          closeExplainModal();
          document.getElementById('chat-section').scrollIntoView({ behavior: 'smooth' });
          sendCopilotQuery(btn.textContent);
        });
      });
    } catch (err) {
      dom.explainModalBody.innerHTML = `<div class="ai-error-banner">${escapeHtml(err.message)}</div>`;
    } finally {
      dom.explainModalLoading.classList.add('hidden');
    }
  }

  function closeExplainModal() {
    dom.explainModal.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 12. Executive Report Builder & Exports
  // --------------------------------------------------------------------------
  function buildMarkdownReport() {
    const p = state.profile;
    const ai = state.aiAnalysis;
    const lines = [
      `# AI Data Detective — Executive Intelligence Report`,
      `**Dataset:** \`${state.datasetName}\` (${state.format})  `,
      `**Generated:** ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      ``
    ];

    if (dom.expIncludeOverview.checked) {
      lines.push(
        `## 1. Executive Summary`,
        ai ? ai.summary : `Dataset contains ${p.rowCount} rows and ${p.colCount} columns.`,
        ``,
        `- **Total Records:** ${p.rowCount.toLocaleString()}`,
        `- **Columns:** ${p.colCount} (${p.numericCount} numeric, ${p.categoricalCount} categorical)`,
        `- **Completeness Score:** ${p.completeness.toFixed(1)}% (${p.totalMissing} missing cells)`,
        `- **Detected IQR Outliers:** ${p.totalOutliers}`,
        ``
      );
    }

    if (dom.expIncludeSchema.checked) {
      lines.push(`## 2. Column Schema & Telemetry`, `| Column | Type | Unique | Missing | Mean / Top Value |`, `| :--- | :--- | ---: | ---: | :--- |`);
      p.columns.forEach(c => {
        const summary = c.type === 'numeric' && c.stats
          ? `mean ${formatNumber(c.stats.mean)} (range ${formatNumber(c.stats.min)}..${formatNumber(c.stats.max)})`
          : (c.topCategories[0] ? `${c.topCategories[0].label} (${c.topCategories[0].count})` : '—');
        lines.push(`| ${c.name} | ${c.type} | ${c.uniqueCount} | ${c.missing} | ${summary} |`);
      });
      lines.push('');
    }

    if (dom.expIncludeInsights.checked && ai) {
      lines.push(`## 3. AI Insights, Anomalies & Recommendations`);
      (ai.insights || []).forEach((ins, idx) => {
        lines.push(`${idx + 1}. **[${ins.tag}] ${ins.title}** — ${ins.body}`);
      });
      if ((ai.anomalies || []).length) {
        lines.push('', `### Flagged Anomalies`);
        ai.anomalies.forEach(a => lines.push(`- **${a.title}**: ${a.explanation} *Why it matters:* ${a.whyItMatters}`));
      }
      if ((ai.recommendations || []).length) {
        lines.push('', `### Business Recommendations`);
        ai.recommendations.forEach((r, idx) => lines.push(`${idx + 1}. **[${r.priority}] ${r.title}** — ${r.action}`));
      }
      if (ai.forecastSummary) {
        lines.push('', `### Forecast (Prediction)`, ai.forecastSummary);
      }
      lines.push('');
    }

    if (dom.expIncludeSample.checked) {
      lines.push(`## 4. Sample Records (First 5 Rows)`);
      lines.push('```json');
      lines.push(JSON.stringify(state.rows.slice(0, 5), null, 2));
      lines.push('```');
    }

    return lines.join('\n');
  }

  function renderReportPreview() {
    dom.reportPreviewBox.textContent = buildMarkdownReport();
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // --------------------------------------------------------------------------
  // 13. Event Wiring
  // --------------------------------------------------------------------------
  function bindEvents() {
    const openSidebar = () => {
      dom.sidebar.classList.add('open');
      dom.sidebarBackdrop.classList.add('visible');
      dom.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    };
    const closeSidebar = () => {
      dom.sidebar.classList.remove('open');
      dom.sidebarBackdrop.classList.remove('visible');
      dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    };

    dom.mobileMenuBtn.addEventListener('click', openSidebar);
    dom.closeSidebarBtn.addEventListener('click', closeSidebar);
    dom.sidebarBackdrop.addEventListener('click', closeSidebar);
    dom.mobileUploadBtn.addEventListener('click', () => {
      document.getElementById('upload-section').scrollIntoView({ behavior: 'smooth' });
    });

    dom.navLinks.forEach(link => {
      link.addEventListener('click', () => {
        dom.navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        closeSidebar();
      });
    });

    dom.sampleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sample;
        if (!SAMPLE_DATASETS[key]) return;
        dom.sampleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadDataset(SAMPLE_DATASETS[key], true);
        showToast(`Switched to ${SAMPLE_DATASETS[key].name}`);
        closeSidebar();
      });
    });

    dom.browseCsvBtn.addEventListener('click', e => {
      e.stopPropagation();
      dom.fileInput.accept = '.csv,text/csv';
      dom.fileInput.click();
    });

    dom.browseExcelBtn.addEventListener('click', e => {
      e.stopPropagation();
      dom.fileInput.accept = '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';
      dom.fileInput.click();
    });

    dom.dropZone.addEventListener('click', () => {
      dom.fileInput.accept = '.csv,.xlsx,.xls';
      dom.fileInput.click();
    });

    dom.dropZone.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dom.fileInput.click();
      }
    });

    dom.fileInput.addEventListener('change', e => {
      if (e.target.files[0]) handleFileUpload(e.target.files[0]);
    });

    ['dragenter', 'dragover'].forEach(evt => {
      dom.dropZone.addEventListener(evt, e => {
        e.preventDefault();
        dom.dropZone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(evt => {
      dom.dropZone.addEventListener(evt, e => {
        e.preventDefault();
        dom.dropZone.classList.remove('drag-over');
      });
    });

    dom.dropZone.addEventListener('drop', e => {
      const file = e.dataTransfer.files[0];
      if (file) handleFileUpload(file);
    });

    dom.tableSearchInput.addEventListener('input', e => {
      state.table.search = e.target.value;
      state.table.page = 1;
      renderTable();
    });

    dom.rowsPerPageSelect.addEventListener('change', e => {
      state.table.rowsPerPage = Number(e.target.value);
      state.table.page = 1;
      renderTable();
    });

    dom.prevPageBtn.addEventListener('click', () => {
      if (state.table.page > 1) {
        state.table.page--;
        renderTable();
      }
    });

    dom.nextPageBtn.addEventListener('click', () => {
      state.table.page++;
      renderTable();
    });

    [dom.chartTypeSelect, dom.xAxisSelect, dom.yAxisSelect, dom.aggSelect].forEach(sel => {
      sel.addEventListener('change', () => {
        state.chart.type = dom.chartTypeSelect.value;
        state.chart.xCol = dom.xAxisSelect.value;
        state.chart.yCol = dom.yAxisSelect.value;
        state.chart.agg = dom.aggSelect.value;
        renderCharts();
      });
    });

    attachCanvasTooltip(dom.primaryCanvas, dom.primaryTooltip, () => state.chart.primaryHitboxes);
    attachCanvasTooltip(dom.secondaryCanvas, dom.secondaryTooltip, () => state.chart.secondaryHitboxes);

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderCharts, 120);
    });

    dom.filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        dom.filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.insightFilter = pill.dataset.filter;
        renderInsights();
      });
    });

    dom.rescanBtn.addEventListener('click', () => {
      state.datasetContext = buildDatasetContext();
      runAIAnalysisPipeline();
      showToast('AI analysis refreshed.');
    });

    dom.retryAiAnalyzeBtn.addEventListener('click', runAIAnalysisPipeline);

    dom.explainDataBtn.addEventListener('click', () => openExplainModal('dataset'));
    dom.explainChartBtn.addEventListener('click', () => openExplainModal('chart'));
    dom.closeExplainModalBtn.addEventListener('click', closeExplainModal);
    dom.explainModal.addEventListener('click', e => {
      if (e.target === dom.explainModal) closeExplainModal();
    });

    dom.chatForm.addEventListener('submit', e => {
      e.preventDefault();
      sendCopilotQuery(dom.chatInput.value);
    });

    dom.promptChips.forEach(chip => {
      chip.addEventListener('click', () => sendCopilotQuery(chip.dataset.prompt));
    });

    dom.clearChatBtn.addEventListener('click', () => {
      state.chatHistory = [];
      seedWelcomeChat();
      showToast('Data Copilot conversation reset.');
    });

    [dom.expIncludeOverview, dom.expIncludeSchema, dom.expIncludeInsights, dom.expIncludeSample]
      .forEach(cb => cb.addEventListener('change', renderReportPreview));

    dom.generateAiReportBtn.addEventListener('click', async () => {
      const origText = dom.generateAiReportBtn.textContent;
      dom.generateAiReportBtn.disabled = true;
      dom.generateAiReportBtn.textContent = 'Generating AI Report...';
      try {
        const res = await callBackendApi('/api/ai/report', {
          datasetContext: state.datasetContext
        });
        dom.reportPreviewBox.textContent = res.markdown;
        showToast('Executive AI Report generated.');
      } catch (err) {
        showToast(err.message);
      } finally {
        dom.generateAiReportBtn.disabled = false;
        dom.generateAiReportBtn.textContent = origText;
      }
    });

    dom.exportMarkdownBtn.addEventListener('click', () => {
      const base = state.datasetName.replace(/\.[^.]+$/, '');
      downloadFile(`${base}_executive_report.md`, dom.reportPreviewBox.textContent || buildMarkdownReport(), 'text/markdown');
      showToast('Markdown report downloaded.');
    });

    dom.exportJsonBtn.addEventListener('click', () => {
      const base = state.datasetName.replace(/\.[^.]+$/, '');
      const payload = {
        dataset: state.datasetName,
        generatedAt: new Date().toISOString(),
        profile: state.profile,
        aiAnalysis: state.aiAnalysis,
        forecast: state.datasetContext?.forecast || null
      };
      downloadFile(`${base}_profile.json`, JSON.stringify(payload, null, 2), 'application/json');
      showToast('JSON profile downloaded.');
    });

    dom.exportCsvBtn.addEventListener('click', () => {
      const filtered = getFilteredAndSortedRows();
      const csvLines = [
        state.headers.join(','),
        ...filtered.map(r => state.headers.map(h => {
          const val = r[h] === null || r[h] === undefined ? '' : String(r[h]);
          return val.includes(',') || val.includes('"') ? `"${val.replace(/"/g, '""')}"` : val;
        }).join(','))
      ];
      const base = state.datasetName.replace(/\.[^.]+$/, '');
      downloadFile(`${base}_filtered.csv`, csvLines.join('\n'), 'text/csv');
      showToast(`Exported ${filtered.length} filtered rows as CSV.`);
    });

    dom.exportPrintBtn.addEventListener('click', () => window.print());

    dom.copyReportBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(dom.reportPreviewBox.textContent || buildMarkdownReport());
        showToast('Report copied to clipboard.');
      } catch {
        showToast('Clipboard permission unavailable in this browser.');
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeSidebar();
        closeExplainModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 14. Bootstrap
  // --------------------------------------------------------------------------
  function init() {
    bindEvents();
    checkBackendHealth();
    loadDataset(SAMPLE_DATASETS.ecommerce, true);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
