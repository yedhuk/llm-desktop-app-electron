# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this app does

Desktop app (Electron + React + FastAPI) that accepts a PDF upload, sends page text to Azure OpenAI GPT-4.1, and renders the document's hierarchical outline (chapters → sections → subsections with page ranges) as a collapsible tree.

## Development commands

**Start everything together (recommended):**
```bash
npm run dev
```
This uses `concurrently` to start backend, frontend dev server, and Electron — in that order, gated by `wait-on`.

**Start individually:**
```bash
# Backend (requires venv activated)
cd backend && source .venv/bin/activate && python3 main.py

# Frontend dev server only
cd frontend && npm run dev

# Electron only (after backend + frontend are up)
npm start
```

**Build frontend for production:**
```bash
npm run build:frontend   # outputs to frontend/dist/
```

**Backend venv setup (first time):**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

**Test backend endpoints manually:**
```bash
curl http://localhost:8765/health
curl http://localhost:8765/settings
curl -X POST http://localhost:8765/upload -F "file=@sample.pdf"
```

## Architecture

```
Electron (electron/main.js)
  ├── spawns backend/main.py via .venv/bin/python3
  ├── polls GET /health (40 retries × 500ms) before showing window
  └── dev: loads http://localhost:5173 | prod: loads frontend/dist/index.html

React UI (frontend/src/) ──HTTP──► FastAPI (backend/main.py :8765)
```

**Request flow for PDF upload:**
1. `UploadZone` → `useUpload` hook → `api/client.js uploadPDF()`
2. `POST /upload` → `pdf_extractor.extract_pages_text()` (PyMuPDF, 500 char/page cap)
3. → `settings_store.load_settings()` (merge .env + settings.json)
4. → `llm_client.generate_outline()` (Azure OpenAI, `json_object` response format)
5. Returns `OutlineResponse` → `TreeView` → recursive `TreeNode` components

## Key design decisions

**Settings precedence:** `.env` file sets defaults → `backend/settings.json` overrides at runtime. The Settings UI writes to `settings.json`. Both files are gitignored. Place `.env` at either the project root or `backend/` directory — `settings_store.py` checks both.

**Azure OpenAI:** Uses `response_format={"type": "json_object"}` (not `json_schema` — GPT-4.1 doesn't support it). Deployment name is configurable (default: `gpt-4-1`). The model is invoked via `settings["azure_deployment"]`, not hardcoded.

**Electron ↔ renderer IPC:** The renderer cannot call Node APIs directly. `preload.js` exposes `window.electronAPI.getBackendPort()` via `contextBridge`. `api/client.js` calls this to resolve the base URL, falling back to port 8765 when running outside Electron (browser dev mode).

**Frontend styling:** All styles are inline React objects — no CSS files, no CSS-in-JS library. Dark theme using a slate/indigo palette.

**Upload state machine** in `useUpload.js`: `idle → uploading → processing → done | error`. The `processing` state is entered when upload progress hits 100% (while the LLM call runs server-side).

**`vite.config.js` must keep `base: './'`** — required for Electron to load assets via `file://` protocol in production builds.

## Environment variables

See `.env.example`. All four are required for PDF processing:
- `AZURE_OPENAI_ENDPOINT` — resource URL (e.g. `https://foo.openai.azure.com/`)
- `AZURE_OPENAI_API_KEY`
- `AZURE_OPENAI_DEPLOYMENT` — deployment name (default: `gpt-4-1`)
- `AZURE_OPENAI_API_VERSION` — (default: `2024-12-01-preview`)

## Ports

- Backend FastAPI: `8765` (set via `BACKEND_PORT` env var)
- Frontend Vite dev server: `5173`
