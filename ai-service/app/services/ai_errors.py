from fastapi import HTTPException


def require_provider(settings):
    if not settings.api_key or not settings.model or settings.provider not in ('gemini', 'openai', 'openai-compatible'):
        raise HTTPException(status_code=503, detail='Chưa cấu hình AI_API_KEY cho dịch vụ AI.')


def provider_error():
    return HTTPException(status_code=502, detail='Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI.')
