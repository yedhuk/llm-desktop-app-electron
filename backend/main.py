import os
import time

import uvicorn
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from llm_client import generate_outline
from models import OutlineResponse, SettingsPayload, SettingsResponse
from pdf_extractor import extract_pages_text
from settings_store import load_settings, mask_key, save_settings

app = FastAPI(title="PDF Outline Extractor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/upload", response_model=OutlineResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    start_ms = time.time() * 1000
    pdf_bytes = await file.read()

    try:
        pages = extract_pages_text(pdf_bytes)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"PDF extraction failed: {e}")

    settings = load_settings()
    if not settings.get("azure_endpoint") or not settings.get("azure_api_key"):
        raise HTTPException(
            status_code=503,
            detail="Azure OpenAI credentials not configured. Open Settings to add them.",
        )

    try:
        nodes = generate_outline(pages, settings)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"LLM call failed: {e}")

    elapsed_ms = int(time.time() * 1000 - start_ms)

    return OutlineResponse(
        filename=file.filename,
        totalPages=len(pages),
        processingTimeMs=elapsed_ms,
        nodes=nodes,
    )


@app.get("/settings", response_model=SettingsResponse)
def get_settings():
    s = load_settings()
    return SettingsResponse(
        azure_endpoint=s.get("azure_endpoint", ""),
        azure_api_key_masked=mask_key(s.get("azure_api_key", "")),
        azure_deployment=s.get("azure_deployment", ""),
        azure_api_version=s.get("azure_api_version", ""),
    )


@app.post("/settings")
def post_settings(payload: SettingsPayload):
    save_settings(payload.model_dump(exclude_none=True))
    return {"status": "saved"}


if __name__ == "__main__":
    port = int(os.getenv("BACKEND_PORT", "8765"))
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=False)
