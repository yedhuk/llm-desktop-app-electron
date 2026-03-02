from __future__ import annotations
from typing import List
import io

try:
    import pymupdf as fitz  # newer package name
except ImportError:
    import fitz  # older package name (PyMuPDF)


MAX_CHARS_PER_PAGE = 500


def extract_pages_text(pdf_bytes: bytes) -> List[dict]:
    """Extract text from each page of a PDF, capped at MAX_CHARS_PER_PAGE chars."""
    doc = fitz.open(stream=io.BytesIO(pdf_bytes), filetype="pdf")
    pages = []
    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text("text").strip()
        char_count = len(text)
        text_preview = text[:MAX_CHARS_PER_PAGE]
        pages.append({
            "pageNumber": page_num + 1,
            "text": text_preview,
            "charCount": char_count,
        })
    doc.close()
    return pages
