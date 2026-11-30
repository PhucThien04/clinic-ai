import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import dotenv_values

GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta'
VERTEX_BASE_URL = 'https://aiplatform.googleapis.com/v1/publishers/google'
GOOGLE_PROVIDERS = ('gemini', 'vertex', 'vertex-express')


@dataclass(frozen=True)
class Settings:
    provider: str = 'gemini'
    api_key: str = field(default='', repr=False)
    base_url: str = GEMINI_BASE_URL
    model: str = 'gemini-2.5-flash'
    timeout_seconds: float = 20


def get_settings() -> Settings:
    # Đọc lại ở mỗi request, không đưa secret vào log hoặc cache trong os.environ.
    explicit_path = os.getenv('AI_CONFIG_FILE')
    path = Path(explicit_path) if explicit_path else Path(__file__).resolve().parents[1] / '.env'
    values = dotenv_values(path) if path.is_file() else {}
    def setting(key, default=''):
        # File mount development trong Docker ưu tiên để thay key không cần recreate.
        if explicit_path and values.get(key) is not None:
            return values[key]
        return os.getenv(key, values.get(key) or default)
    provider = setting('AI_PROVIDER', 'gemini').strip().lower()
    api_key = next((value.strip() for key in ('AI_API_KEY','GEMINI_API_KEY','GOOGLE_API_KEY') if (value := setting(key,'')) and value.strip()), '')
    base_url = setting('AI_BASE_URL','').strip().rstrip('/')
    if (api_key.startswith('AQ.') or provider in ('vertex','vertex-express')) and base_url in ('',GEMINI_BASE_URL):
        base_url = VERTEX_BASE_URL
    elif not base_url:
        base_url = GEMINI_BASE_URL if provider in GOOGLE_PROVIDERS else 'https://api.openai.com/v1'
    model = setting('AI_MODEL','').strip() or setting('LLM_MODEL','').strip()
    if not model and setting('AI_MODEL',None) is None and setting('LLM_MODEL',None) is None:
        model = 'gemini-2.5-flash' if provider in GOOGLE_PROVIDERS else ''
    try:
        timeout = float(setting('AI_TIMEOUT_SECONDS', '20'))
        if not 0 < timeout <= 120:
            timeout = 20
    except ValueError:
        timeout = 20
    return Settings(
        provider=provider,
        api_key=api_key,
        base_url=base_url,
        model=model,
        timeout_seconds=timeout,
    )
