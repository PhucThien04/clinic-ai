from fastapi import HTTPException
import httpx
from app.config import GOOGLE_PROVIDERS


def require_provider(settings):
    if not settings.api_key or not settings.model or settings.provider not in (*GOOGLE_PROVIDERS, 'openai', 'openai-compatible'):
        raise HTTPException(status_code=503, detail='Chưa cấu hình AI_API_KEY cho dịch vụ AI.')


def provider_error(error=None):
    reason='invalid_response'
    if isinstance(error,httpx.HTTPStatusError):
        reason=f'HTTP {error.response.status_code}'
    elif isinstance(error,(httpx.TimeoutException,TimeoutError)):
        reason='timeout'
    elif isinstance(error,httpx.RequestError):
        reason='connection_error'
    return HTTPException(status_code=502, detail=f'Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI ({reason}).')
