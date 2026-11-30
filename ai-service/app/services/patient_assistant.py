"""Tư vấn tham khảo; triage gửi triệu chứng đã lọc định danh, chăm sóc chỉ gửi câu cố định."""
import asyncio
import json
import re
import unicodedata
from urllib.parse import quote

import httpx
from pydantic import Field

from app.config import get_settings
from app.schemas import Model, DISCLAIMER
from app.services.triage_llm import analyze_triage


class PublicService(Model):
    IdDichVu: str = Field(pattern=r'^DV[A-Za-z0-9]{11}$')
    TenDichVu: str = Field(min_length=1, max_length=255)


class TriageRequest(Model):
    symptoms: str = Field(min_length=5, max_length=1500)
    services: list[PublicService] = Field(max_length=300)


class CareRequest(Model):
    ChuanDoan: str = Field(max_length=255)
    KetLuan: str = Field(max_length=255)
    tienSuBenh: list[str] = Field(max_length=100)


def normalize(value):
    return ''.join(c for c in unicodedata.normalize('NFD', value.lower().replace('đ', 'd')) if unicodedata.category(c) != 'Mn')


async def arrange_guidance(lines):
    """LLM chỉ sắp xếp các câu hướng dẫn cố định, không nhận triệu chứng/hồ sơ tự do."""
    settings = get_settings()
    if not settings.api_key or settings.provider not in ('gemini', 'openai', 'openai-compatible'):
        return lines, False
    system = 'Sắp xếp nguyên văn các câu hướng dẫn, không thêm/bớt/sửa. Trả JSON {"lines": [các câu]}.'
    prompt = json.dumps({'lines': lines}, ensure_ascii=False)
    try:
        async with asyncio.timeout(settings.timeout_seconds):
            async with httpx.AsyncClient(timeout=settings.timeout_seconds, follow_redirects=False) as client:
                if settings.provider == 'gemini':
                    response = await client.post(f'{settings.base_url}/models/{quote(settings.model.removeprefix("models/"), safe="")}:generateContent',
                        headers={'x-goog-api-key': settings.api_key}, json={'systemInstruction': {'parts': [{'text': system}]},
                        'contents': [{'role': 'user', 'parts': [{'text': prompt}]}], 'generationConfig': {'temperature': 0.1, 'responseMimeType': 'application/json'}})
                    response.raise_for_status()
                    content = ''.join(p.get('text', '') for p in response.json()['candidates'][0]['content']['parts'])
                else:
                    response = await client.post(f'{settings.base_url}/chat/completions', headers={'Authorization': f'Bearer {settings.api_key}'},
                        json={'model': settings.model, 'temperature': 0.1, 'response_format': {'type': 'json_object'},
                        'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': prompt}]})
                    response.raise_for_status()
                    content = response.json()['choices'][0]['message']['content']
                if not isinstance(content, str) or len(content) > 10000:
                    return lines, False
                result = json.loads(content).get('lines')
                if isinstance(result, list) and all(isinstance(item, str) for item in result) and sorted(result) == sorted(lines):
                    return result, True
    except (httpx.HTTPError, httpx.InvalidURL, TimeoutError, ValueError, KeyError, IndexError, TypeError, AttributeError):
        pass
    return lines, False


async def triage(request: TriageRequest):
    text = normalize(request.symptoms)
    # Tín hiệu khẩn cấp ưu tiên hơn gợi ý dịch vụ, không khẳng định nguyên nhân bệnh.
    urgent = any(word in text for word in ('kho tho', 'kho nuot', 'sung co', 'sung mat', 'chay mau khong cam', 'bat tinh'))
    groups = [(['dau', 'sau rang', 'buot'], ['kham', 'tuy', 'tram'], 'Đau hoặc ê buốt có thể liên quan nhiều vấn đề răng miệng; cần khám để xác định nguyên nhân.'),
              (['loi', 'nuou', 'cao rang', 'hoi mieng'], ['cao voi', 'nha chu', 'kham'], 'Triệu chứng vùng nướu cần được bác sĩ kiểm tra trực tiếp.'),
              (['mat rang', 'implant'], ['implant', 'phuc hinh', 'kham'], 'Nhu cầu phục hồi răng cần đánh giá tình trạng răng và mô nâng đỡ.'),
              (['nieng', 'lech', 'ho rang'], ['nieng', 'chinh nha', 'kham'], 'Bác sĩ cần đánh giá khớp cắn trước khi tư vấn chỉnh nha.'),
              (['rang khon'], ['rang khon', 'nho', 'kham'], 'Vùng răng khôn cần thăm khám trước khi quyết định xử trí.')]
    matches = [(keys, words, summary) for keys, words, summary in groups if any(key in text for key in keys)]
    words = [word for _, hints, _ in matches for word in hints] or ['kham', 'tong quat']
    scores = [(sum(word in normalize(service.TenDichVu) for word in words), service) for service in request.services]
    scores.sort(key=lambda item: -item[0])
    chosen = scores[0][1] if scores and scores[0][0] > 0 and not urgent else None
    lines = ['Chuẩn bị danh sách thuốc đang dùng, bệnh nền và dị ứng để trao đổi với bác sĩ.',
        'Ghi nhớ thời điểm khởi phát và yếu tố làm triệu chứng tăng hoặc giảm.', 'Không tự dùng kháng sinh hoặc thay đổi thuốc đang điều trị theo nội dung tư vấn này.']
    result = {'summary': matches[0][2] if matches else 'Chưa đủ thông tin để nhận định; nên đặt lịch khám nha khoa trực tiếp.',
            'urgency': 'urgent' if urgent else 'routine',
            'warning': 'Có dấu hiệu cần đánh giá khẩn: hãy đến cơ sở cấp cứu ngay, không chờ đặt lịch trực tuyến.' if urgent else 'Nếu khó thở, khó nuốt, sưng lan mặt/cổ hoặc chảy máu không cầm, cần đi cấp cứu ngay.',
            'service': chosen.model_dump() if chosen else None, 'preparation': lines, 'disclaimer': DISCLAIMER, 'llmUsed': False}
    settings = get_settings()
    reason = 'missing_api_key' if not settings.api_key else 'unsupported_provider' if settings.provider not in ('gemini', 'openai', 'openai-compatible') else 'missing_model' if not settings.model else None
    # Không trì hoãn cảnh báo cấp cứu để chờ LLM.
    if urgent:
        reason = 'emergency_rules'
    if reason is None:
        analysis, reason = await analyze_triage(request.symptoms, [service.model_dump() for service in request.services], settings)
        if analysis:
            selected = next((service.model_dump() for service in request.services if service.IdDichVu == analysis.serviceId), None)
            result.update(summary=analysis.summary, urgency=analysis.urgency, service=selected if analysis.urgency!='urgent' else None,
                          preparation=analysis.preparation, warning=analysis.warning + ' ' + result['warning'], llmUsed=True)
    result['metadata'] = {'llmUsed': result['llmUsed'], 'model': settings.model if result['llmUsed'] else None, 'fallbackReason': reason}
    return result


async def care_guide(request: CareRequest):
    text = normalize(request.ChuanDoan + ' ' + request.KetLuan)
    lines = ['Ưu tiên hướng dẫn và lịch hẹn do bác sĩ điều trị trực tiếp cung cấp.',
             'Vệ sinh răng miệng nhẹ nhàng; trao đổi với bác sĩ về cách làm sạch phù hợp vùng đang điều trị.',
             'Không tự đổi liều, ngừng thuốc hoặc sử dụng kháng sinh khi chưa trao đổi với bác sĩ.']
    if re.search(r'nho|phau thuat|implant|cat chi', text):
        lines += ['Nếu vừa thực hiện thủ thuật, liên hệ bác sĩ để xác nhận chế độ ăn, vệ sinh và thời điểm tái khám phù hợp; không suy ra từ tên chẩn đoán rằng thủ thuật đã được thực hiện.']
    if request.tienSuBenh:
        lines += ['Có tiền sử được ghi nhận: cần nhắc lại bệnh nền và dị ứng với bác sĩ trước khi dùng bất kỳ thuốc hoặc sản phẩm chăm sóc mới.']
    history = normalize(' '.join(request.tienSuBenh))
    if 'tieu duong' in history or 'dai thao duong' in history:
        lines += ['Nếu có đái tháo đường, trao đổi với bác sĩ điều trị về kế hoạch ăn uống và theo dõi đường huyết phù hợp trong quá trình chăm sóc răng miệng.']
    if 'huyet ap' in history:
        lines += ['Thông báo tình trạng huyết áp và thuốc đang dùng trước mỗi lần điều trị; không tự ngừng thuốc.']
    if 'di ung' in history:
        lines += ['Cung cấp tên chất/thuốc từng gây dị ứng và biểu hiện đã gặp; không tự thử lại sản phẩm nghi gây phản ứng.']
    if 'tai kham' in text or 'cat chi' in text:
        lines += ['Xác nhận lịch tái khám/cắt chỉ với phòng khám theo kết luận của bác sĩ; không tự suy ra thời điểm từ phiếu tham khảo này.']
    lines, used = await arrange_guidance(lines)
    return {'instructions': lines, 'warning': 'Khó thở, khó nuốt, sưng lan mặt/cổ hoặc chảy máu không cầm cần được cấp cứu ngay. Đau/sưng tăng hoặc sốt sau khám cần liên hệ cơ sở điều trị sớm.',
            'disclaimer': DISCLAIMER, 'llmUsed': used}
