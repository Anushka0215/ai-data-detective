# AI Data Detective — Business Intelligence Copilot

An AI-powered **Data Analyst & Business Intelligence Copilot** built with **HTML5**, **CSS3 (Dark Glassmorphism)**, **Vanilla JavaScript**, and a **secure Node.js backend API** (zero external npm dependencies). Designed to help small businesses understand CSV/Excel datasets, uncover trends and risks, and make data-driven decisions without needing a dedicated data analyst.

## Core & AI Copilot Features

1. **AI Data Summary**: Automatically generates a plain-English business summary right after dataset load or upload.
2. **AI Insights**: Identifies key trends, segment leaders, statistical correlations, and data hygiene issues.
3. **AI Anomaly Detection**: Flags IQR outliers and explains *what* happened and *why it matters* operationally.
4. **AI Recommendations**: Produces prioritized, practical next steps tailored to the uploaded dataset.
5. **Data Copilot Chat**: Conversational assistant answering real business questions using exact dataset numbers (e.g., *"Why did sales decrease?"*, *"Which region has the lowest sales?"*, *"What should I focus on next month?"*).
6. **Multi-Turn Context Memory**: Remembers conversation history and active dataset context across follow-up questions.
7. **Explain My Data & Explain This Chart**: One-click beginner-friendly explanations of columns, metrics, and active charts.
8. **Time-Series Forecasting**: Computes linear trend predictions for future periods (explicitly labeled as **PREDICTION**) and renders dashed forecast projections on the Trend Line chart.
9. **AI Executive Report Generator**: Generates executive briefings covering overview, key metrics, trends, anomalies, insights, and recommendations — exportable as **Markdown (`.md`)**, **JSON**, **Filtered CSV**, or **Print / PDF**.
10. **Confidence & Limitation Handling**: Explicitly reports sample-size caveats and refuses to fabricate numbers when the dataset lacks required fields.

## Project Structure

```text
AI-Data-Detective/
├── assets/
│   └── logo.svg                 # Brand emblem & favicon
├── data/
│   └── sample_ecommerce.csv     # Sample e-commerce CSV for testing
├── services/
│   ├── aiService.js             # Gemini / OpenAI API integration + grounded fallback
│   └── dataAnalyzer.js          # Grounded BI analytics, sanitization & report builder
├── tests/
│   └── test-app.js              # Automated end-to-end API & sample CSV test suite
├── .env.example                 # Environment variable template
├── .gitignore                   # Excludes .env and logs
├── index.html                   # Dashboard UI
├── style.css                    # Dark glassmorphism styles & print layout
├── script.js                    # Frontend parsers, canvas charts, & Copilot client
├── server.js                    # Secure Node.js static + AI API server
├── package.json
└── README.md
```

## Setup & Installation

### Prerequisites
- **Node.js 18+** (tested on Node.js 24)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and add your preferred AI API key (keep `.env` private — never commit it):

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3000
AI_PROVIDER=auto

# Option A: Google Gemini API (recommended)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash

# Option B: OpenAI or OpenAI-compatible API
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://api.openai.com/v1
```

> **Note:** If neither API key is set, the backend automatically operates in **Grounded Local Copilot** mode using deterministic statistical analysis so every feature remains functional and grounded without inventing data.

### 2. Start the Server
```bash
node server.js
```
(Or `npm start` if npm scripts are enabled.)

Then open **http://localhost:3000** in your browser.

### 3. Run Automated Tests
```bash
node tests/test-app.js
```
This tests the backend endpoints, security guards, and full analysis/chat/forecast/report flow against `data/sample_ecommerce.csv`.
