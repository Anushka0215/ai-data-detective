/**
 * ============================================================================
 * AI Data Detective — Secure Backend API & Static Server
 * Zero external npm dependencies; runs cleanly on Node.js 18+.
 * ============================================================================
 */

'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const { sanitizeText, sanitizeDatasetContext } = require('./services/dataAnalyzer');
const {
  getProviderConfig,
  analyzeDatasetWithAI,
  explainDataWithAI,
  chatWithCopilot,
  generateReportWithAI
} = require('./services/aiService');

const ROOT_DIR = __dirname;
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB request cap

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.csv': 'text/csv; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

/**
 * Load .env key-value pairs into process.env without overwriting existing vars.
 */
function loadEnvFile(envPath = path.join(ROOT_DIR, '.env')) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        const err = new Error('Request payload exceeds 2 MB limit.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        const err = new Error('Invalid JSON body.');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', reject);
  });
}

function serveStaticFile(reqPath, res) {
  const cleanUrlPath = reqPath === '/' ? '/index.html' : reqPath;
  const safePath = path.normalize(cleanUrlPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(ROOT_DIR, safePath);

  // Prevent directory traversal and block access to server/env/service files
  const rel = path.relative(ROOT_DIR, fullPath);
  if (
    rel.startsWith('..') ||
    path.isAbsolute(rel) ||
    rel.startsWith('.env') ||
    rel.startsWith('services') ||
    rel.startsWith('tests') ||
    rel === 'server.js' ||
    rel === 'package.json'
  ) {
    sendJson(res, 403, { error: 'Access denied.' });
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      sendJson(res, 404, { error: 'Not found.' });
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN'
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

function createAppServer() {
  return http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    // Health check endpoint (never exposes secrets)
    if (req.method === 'GET' && pathname === '/api/health') {
      const cfg = getProviderConfig();
      sendJson(res, 200, {
        status: 'ok',
        provider: cfg.provider,
        model: cfg.model,
        externalApiConfigured: cfg.configured
      });
      return;
    }

    // AI endpoints
    if (req.method === 'POST' && pathname.startsWith('/api/ai/')) {
      try {
        const body = await readJsonBody(req);
        const ctx = sanitizeDatasetContext(body.datasetContext);

        if (pathname === '/api/ai/analyze') {
          const analysis = await analyzeDatasetWithAI(ctx);
          sendJson(res, 200, analysis);
          return;
        }

        if (pathname === '/api/ai/explain') {
          const mode = body.mode === 'chart' ? 'chart' : 'dataset';
          const explanation = await explainDataWithAI(ctx, mode);
          sendJson(res, 200, explanation);
          return;
        }

        if (pathname === '/api/ai/chat') {
          const question = sanitizeText(body.question, 1000);
          if (!question) {
            sendJson(res, 400, { error: 'Please enter a non-empty question.' });
            return;
          }
          const reply = await chatWithCopilot(question, body.history, ctx);
          sendJson(res, 200, reply);
          return;
        }

        if (pathname === '/api/ai/report') {
          const report = await generateReportWithAI(ctx);
          sendJson(res, 200, report);
          return;
        }

        sendJson(res, 404, { error: 'Unknown AI endpoint.' });
      } catch (err) {
        const code = err.statusCode || 500;
        sendJson(res, code, { error: err.message || 'AI processing failed.' });
      }
      return;
    }

    if (req.method === 'GET') {
      serveStaticFile(pathname, res);
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed.' });
  });
}

if (require.main === module) {
  loadEnvFile();
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    const cfg = getProviderConfig();
    console.log(`AI Data Detective running at http://localhost:${port}`);
    console.log(`AI Engine: ${cfg.provider} (${cfg.model}) | External key configured: ${cfg.configured}`);
  });
}

module.exports = { createAppServer, loadEnvFile };
