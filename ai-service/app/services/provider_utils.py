"""Chọn endpoint Gemini và ghi chẩn đoán không chứa URL, key hay payload."""
import logging
import re
from urllib.parse import quote

import httpx

logger = logging.getLogger(__name__)


def gemini_request_options(settings):
    model = quote(settings.model.removeprefix('models/'), safe='')
    base_url=settings.base_url.rstrip('/')
    return {'url': f'{base_url}/models/{model}:generateContent',
            'headers': {'x-goog-api-key': settings.api_key}}


def safe_http_reason(error):
    reason=f'HTTP {error.response.status_code}'
    try:
        if len(error.response.content)<=8192:
            data=error.response.json()
            status=data.get('error',{}).get('status')
            if isinstance(status,str) and re.fullmatch(r'[A-Z0-9_]{1,40}',status):
                reason+=f' - {status}'
    except (ValueError,TypeError,AttributeError,httpx.ResponseNotRead):
        pass
    return reason


def log_provider_failure(error, provider):
    if isinstance(error, httpx.HTTPStatusError):
        logger.warning('AI provider=%s failed %s', provider, safe_http_reason(error))
    elif isinstance(error, (httpx.HTTPError, TimeoutError)):
        logger.warning('AI provider=%s failed (%s)', provider, type(error).__name__)
