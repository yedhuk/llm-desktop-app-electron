# PDF Outline Extractor

A cross-platform desktop application that extracts a hierarchical outline from any PDF document using Azure OpenAI GPT-4.1. Upload a PDF, and the app returns a collapsible tree of chapters, sections, and subsections — each with page ranges and AI-generated summaries.

![App Screenshot](docs/screenshot.png)

---

## Features

- **Drag-and-drop PDF upload** — drop any PDF or click to browse
- **AI-powered outline extraction** — GPT-4.1 infers document structure from page content
- **Hierarchical tree view** — chapters → sections → subsections, all collapsible
- **Page range badges** — every node shows its exact page span (e.g. `pp. 3–12`)
- **One-sentence summaries** — each section summarised by the model
- **In-app credentials management** — Settings UI reads/writes Azure credentials without touching config files manually
- **Dark theme UI** — optimised for long reading sessions

---

## Architecture

```
Electron (electron/main.js)
  ├── spawns  FastAPI backend  (python3 backend/main.py  →  :8765)
  ├── polls   GET /health      (up to 40 × 500 ms retries)
  └── loads   React frontend   (dev: http://localhost:5173 | prod: frontend/dist/)

React UI  ──HTTP──►  FastAPI
  POST /upload    PDF bytes → PyMuPDF extraction → Azure OpenAI → outline JSON
  GET  /settings  masked credentials for display
  POST /settings  write backend/settings.json
  GET  /health    liveness probe
```

**Tech stack**

| Layer | Technology |
|---|---|
| Desktop shell | Electron 33 |
| Frontend | React 18 + Vite 5 |
| Backend | FastAPI + Uvicorn |
| PDF parsing | PyMuPDF |
| AI | Azure OpenAI GPT-4.1 |
| HTTP client | Axios |
| Settings | `.env` (dev) + `backend/settings.json` (runtime overrides) |

---

## Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.10
- An **Azure OpenAI** resource with a GPT-4.1 deployment

---

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/yedhuk/llm-desktop-app-electron.git
cd llm-desktop-app-electron
```

### 2. Install Node dependencies

```bash
npm install          # root (Electron + concurrently)
cd frontend && npm install && cd ..
```

### 3. Set up the Python backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd ..
```

### 4. Configure Azure credentials

```bash
cp .env.example .env
```

Edit `.env`:

```env
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_KEY=your-api-key-here
AZURE_OPENAI_DEPLOYMENT=gpt-4-1
AZURE_OPENAI_API_VERSION=2024-12-01-preview
```

Alternatively, leave `.env` empty and enter credentials via the **⚙ Settings** button inside the app after launch.

### 5. Run in development mode

```bash
npm run dev
```

This starts the backend, the Vite dev server, and Electron — in order — using `concurrently` + `wait-on`.

---

## Project Structure

```
├── electron/
│   ├── main.js          # Spawns backend, polls health, creates BrowserWindow
│   └── preload.js       # Exposes backendPort to renderer via contextBridge
├── frontend/
│   ├── vite.config.js   # base: './' required for Electron file:// in production
│   └── src/
│       ├── App.jsx              # Root: switches Upload ↔ Tree views
│       ├── api/client.js        # Axios wrapper — resolves port via IPC or fallback
│       ├── hooks/
│       │   ├── useUpload.js     # State machine: idle→uploading→processing→done|error
│       │   └── useSettings.js   # Load/save settings
│       └── components/
│           ├── UploadZone.jsx   # Drag-and-drop input + progress/spinner states
│           ├── TreeView.jsx     # Toolbar (filename, pages, time) + node list
│           ├── TreeNode.jsx     # Recursive collapsible node
│           ├── PageBadge.jsx    # "pp. 3–7" chip
│           └── SettingsModal.jsx
└── backend/
    ├── main.py            # FastAPI app — 4 endpoints
    ├── pdf_extractor.py   # PyMuPDF: extracts up to 500 chars/page
    ├── llm_client.py      # Azure OpenAI call + JSON parsing
    ├── settings_store.py  # .env defaults merged with settings.json overrides
    ├── models.py          # Pydantic: TreeNode, OutlineResponse, SettingsPayload
    └── requirements.txt
```

---

## API Reference

### `POST /upload`
Upload a PDF file for outline extraction.

**Request:** `multipart/form-data` with field `file` (`.pdf` only)

**Response:**
```json
{
  "filename": "document.pdf",
  "totalPages": 42,
  "processingTimeMs": 8312,
  "nodes": [
    {
      "id": "1",
      "title": "Introduction",
      "level": "chapter",
      "pageStart": 1,
      "pageEnd": 8,
      "summary": "Provides an overview of the document's purpose and scope.",
      "children": [
        {
          "id": "1.1",
          "title": "Background",
          "level": "section",
          "pageStart": 1,
          "pageEnd": 4,
          "summary": "Describes the historical context of the problem.",
          "children": []
        }
      ]
    }
  ]
}
```

### `GET /settings`
Returns current credentials (API key is masked).

### `POST /settings`
Saves credential overrides to `backend/settings.json`.

```json
{
  "azure_endpoint": "https://...",
  "azure_api_key": "sk-...",
  "azure_deployment": "gpt-4-1",
  "azure_api_version": "2024-12-01-preview"
}
```

### `GET /health`
Liveness probe. Returns `{"status": "ok"}`.

---

## Settings Precedence

Credentials are resolved in this order (later overrides earlier):

1. **`.env` file** at project root or `backend/` directory
2. **`backend/settings.json`** — written by the in-app Settings UI

Both files are gitignored. Deleting `settings.json` falls back to `.env`.

---

## Building for Production (Windows)

> **Note:** The Python backend must be bundled with PyInstaller on a Windows machine (PyInstaller produces platform-native binaries). The recommended approach is to use GitHub Actions or build directly on a Windows machine.

**Step 1 — Bundle the backend (on Windows):**
```bash
cd backend
.venv\Scripts\activate
pip install pyinstaller
pyinstaller --onedir main.py        # outputs to backend/dist/main/
```

**Step 2 — Build the frontend:**
```bash
npm run build:frontend
```

**Step 3 — Package with electron-builder:**
Add this script to root `package.json`:
```json
"dist": "npm run build:frontend && electron-builder --win"
```
Then run:
```bash
npm run dist
```
The NSIS installer is output to `dist/`.

**Supported targets per platform:**

| Platform | Format |
|---|---|
| Windows | NSIS installer (`.exe`) |
| Linux | AppImage |
| macOS | `.app` bundle |

---

## Development Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start backend + frontend + Electron together |
| `npm run dev:backend` | Start only the FastAPI backend |
| `npm run dev:frontend` | Start only the Vite dev server |
| `npm start` | Launch Electron (requires backend + frontend already running) |
| `npm run build:frontend` | Build React app to `frontend/dist/` |

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `AZURE_OPENAI_ENDPOINT` | Yes | — | Azure resource URL |
| `AZURE_OPENAI_API_KEY` | Yes | — | API key |
| `AZURE_OPENAI_DEPLOYMENT` | No | `gpt-4-1` | Deployment name |
| `AZURE_OPENAI_API_VERSION` | No | `2024-12-01-preview` | API version |
| `BACKEND_PORT` | No | `8765` | FastAPI listen port |

---

## How It Works

1. **PDF extraction** — PyMuPDF reads each page and extracts up to 500 characters of text. This caps the token budget while retaining enough context (headings, numbering, opening sentences) for the model to infer structure.

2. **Prompt construction** — Pages are sent as `[Page N]\n<text>` blocks in a single user message. A system prompt embeds the exact JSON schema the model must return.

3. **Azure OpenAI call** — Uses `response_format: {"type": "json_object"}` with `temperature: 0.1` for deterministic, structured output. GPT-4.1's 128K context window supports documents up to ~200 pages within the token budget.

4. **Tree rendering** — The returned `nodes` array is rendered recursively by `TreeNode.jsx`. Chapters are expanded by default up to depth 2; deeper nodes start collapsed.

---

## License

MIT
