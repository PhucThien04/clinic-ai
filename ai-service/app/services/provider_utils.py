"""Chọn endpoint Gemini và ghi chẩn đoán không chứa URL, key hay payload."""
import logging
from urllib.parse import quote

import httpx

from app.config import GEMINI_BASE_URL

logger = logging.getLogger(__name__)


def gemini_request_options(settings):
    model = quote(settings.model.removeprefix('models/'), safe='')
    if settings.api_key.startswith('AQ.') and settings.base_url.rstrip('/') == GEMINI_BASE_URL:
        return {'url': f'https://aiplatform.googleapis.com/v1/publishers/google/models/{model}:generateContent',
                'params': {'key': settings.api_key}}
    return {'url': f'{settings.base_url.rstrip("/")}/models/{model}:generateContent',
            'headers': {'x-goog-api-key': settings.api_key}}


def log_provider_failure(error, provider):
    if isinstance(error, httpx.HTTPStatusError):
        logger.warning('AI provider=%s failed HTTP %s', provider, error.response.status_code)
    elif isinstance(error, (httpx.HTTPError, TimeoutError)):
        logger.warning('AI provider=%s failed (%s)', provider, type(error).__name__)
