from fastapi import FastAPI

from app.config import get_settings
from app.services.ai_errors import require_provider
from app.prompts.clinical_prompt import safe_results
from app.rules.vital_rules import evaluate_vitals
from app.schemas import AnalyzeRequest, AnalyzeResponse, Metadata
from app.services.llm_service import generate_results
from app.services.patient_assistant import triage, care_guide

app = FastAPI(title='Clinic AI – Hỗ trợ lâm sàng', version='1.0')

app.post('/api/v1/triage')(triage)
# Tổng hợp xác định từ phiếu khám; hoạt động độc lập với cấu hình/provider AI.
app.post('/api/v1/care-guide')(care_guide)


@app.get('/health')
async def health():
    return {'status': 'ok', 'service': 'clinic-ai-service'}


@app.post('/analyze', response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    settings = get_settings()
    require_provider(settings)
    alerts, bmi = evaluate_vitals(request.SinhHieu)
    source = safe_results(request, alerts, bmi)
    results, used = await generate_results(request, source, settings)
    return AnalyzeResponse(IdChiTietLD=request.IdChiTietLD, canhBaoSinhHieu=alerts, ketQua=results,
        metadata=Metadata(llmUsed=used, model=settings.model if used else None))
