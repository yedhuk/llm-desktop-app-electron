import json
import os
from pathlib import Path

from dotenv import load_dotenv

# Load .env from project root (two levels up from backend/)
_ROOT = Path(__file__).parent
_ENV_PATH = _ROOT / ".env"
_ROOT_ENV_PATH = _ROOT.parent / ".env"
_SETTINGS_PATH = _ROOT / "settings.json"

# Try loading .env from backend dir, then project root
if _ENV_PATH.exists():
    load_dotenv(_ENV_PATH)
elif _ROOT_ENV_PATH.exists():
    load_dotenv(_ROOT_ENV_PATH)

_DEFAULTS = {
    "azure_endpoint": os.getenv("AZURE_OPENAI_ENDPOINT", ""),
    "azure_api_key": os.getenv("AZURE_OPENAI_API_KEY", ""),
    "azure_deployment": os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4-1"),
    "azure_api_version": os.getenv("AZURE_OPENAI_API_VERSION", "2024-12-01-preview"),
}


def load_settings() -> dict:
    """Return merged settings: .env defaults overridden by settings.json."""
    settings = dict(_DEFAULTS)
    if _SETTINGS_PATH.exists():
        try:
            overrides = json.loads(_SETTINGS_PATH.read_text())
            for key, val in overrides.items():
                if val:
                    settings[key] = val
        except Exception:
            pass
    return settings


def save_settings(payload: dict) -> None:
    """Persist non-empty values to settings.json."""
    existing = {}
    if _SETTINGS_PATH.exists():
        try:
            existing = json.loads(_SETTINGS_PATH.read_text())
        except Exception:
            pass
    for key, val in payload.items():
        if val is not None:
            existing[key] = val
    _SETTINGS_PATH.write_text(json.dumps(existing, indent=2))


def mask_key(key: str) -> str:
    if not key or len(key) < 8:
        return "****"
    return key[:4] + "****" + key[-4:]
