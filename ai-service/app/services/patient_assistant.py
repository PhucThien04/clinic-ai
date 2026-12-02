"""Triage dùng LLM; hướng dẫn chăm sóc tổng hợp cục bộ từ phiếu khám."""
from app.services.ai_errors import require_provider, provider_error
import re
import unicodedata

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


async def triage(request: TriageRequest):
    text = normalize(request.symptoms)
    # Tín hiệu khẩn cấp ưu tiên hơn gợi ý dịch vụ, không khẳng định nguyên nhân bệnh.
    urgent = any(word in text for word in ('kho tho', 'kho nuot', 'sung co', 'sung mat', 'chay mau khong cam', 'bat tinh'))
    settings = get_settings()
    require_provider(settings)
    analysis, _ = await analyze_triage(request.symptoms, [service.model_dump() for service in request.services], settings)
    if analysis is None:
        raise provider_error()
    selected = next((service.model_dump() for service in request.services if service.IdDichVu == analysis.serviceId), None)
    return {'summary': analysis.summary, 'urgency': 'urgent' if urgent else analysis.urgency,
            'warning': analysis.warning + (' Có dấu hiệu cần đánh giá khẩn: hãy đến cơ sở cấp cứu ngay, không chờ đặt lịch trực tuyến.' if urgent else ''), 'service': None if urgent or analysis.urgency=='urgent' else selected,
            'preparation': analysis.preparation, 'disclaimer': DISCLAIMER, 'llmUsed': True,
            'metadata': {'llmUsed': True, 'model': settings.model, 'fallbackReason': None}}



def build_care_guide(request: CareRequest):
    text = normalize(re.sub(r'\s*\[R1:[^\]\r\n]*\]\s*$', '', request.ChuanDoan + ' ' + request.KetLuan))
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
    return {'instructions': lines, 'warning': 'Khó thở, khó nuốt, sưng lan mặt/cổ hoặc chảy máu không cầm cần được cấp cứu ngay. Đau/sưng tăng hoặc sốt sau khám cần liên hệ cơ sở điều trị sớm.',
            'disclaimer': DISCLAIMER, 'llmUsed': False}


async def care_guide(request: CareRequest):
    return build_care_guide(request)
