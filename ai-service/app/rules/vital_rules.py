import math

from app.schemas import VitalAlert, Vitals


def evaluate_vitals(vitals: Vitals) -> tuple[list[VitalAlert], float | None]:
    assessments: list[VitalAlert] = []

    def add(name, value, level, description):
        labels = {'safe': 'An toàn', 'warning': 'Lưu ý', 'danger': 'Cảnh báo'}
        assessments.append(VitalAlert(chiSo=name, giaTri=str(value), level=level, mucDo=labels[level], moTa=description))

    temp = vitals.NhietDo
    if temp is not None:
        level = 'danger' if temp < 35.5 or temp >= 38 else 'safe' if 36.1 <= temp <= 37.2 else 'warning'
        add('NhietDo', f'{temp:g} °C', level, 'Trong khoảng tham chiếu 36,1–37,2°C.' if level == 'safe' else 'Nhiệt độ ngoài khoảng tham chiếu; cần đo kiểm chứng trước can thiệp.')
    systolic, diastolic = vitals.HuyetApTamThu, vitals.HuyetApTamTruong
    if systolic is not None or diastolic is not None:
        invalid_order = systolic is not None and diastolic is not None and diastolic >= systolic
        danger = invalid_order or (systolic is not None and (systolic < 90 or systolic >= 140)) or (diastolic is not None and (diastolic < 60 or diastolic >= 90))
        complete = systolic is not None and diastolic is not None
        level = 'danger' if danger else 'safe' if complete and systolic < 120 and diastolic < 80 else 'warning'
        message = 'Tâm trương không nhỏ hơn tâm thu: nghi sai số đo, cần kiểm tra ngay.' if invalid_order else 'Trong khoảng tham chiếu tâm thu 90–119, tâm trương 60–79 mmHg.' if level == 'safe' else 'Chưa đủ hai trị số để đánh giá huyết áp.' if not complete else 'Huyết áp ngoài khoảng tham chiếu; cần đo lại và đánh giá trực tiếp.'
        add('HuyetAp', f'{systolic if systolic is not None else "?"}/{diastolic if diastolic is not None else "?"} mmHg', level, message)
    for field, low, high, danger_low, danger_high, label in [
        ('NhipTim', 60, 100, 50, 120, 'Nhịp tim'), ('NhipTho', 12, 20, 10, 25, 'Nhịp thở')]:
        value = getattr(vitals, field)
        if value is not None:
            level = 'danger' if value < danger_low or value >= danger_high else 'safe' if low <= value <= high else 'warning'
            add(field, f'{value} lần/phút', level, f'{label} trong khoảng tham chiếu {low}–{high} lần/phút.' if level == 'safe' else f'{label} ngoài khoảng tham chiếu; cần kiểm chứng và đánh giá trước thủ thuật.')
    bmi = None
    if vitals.CanNang is not None and vitals.ChieuCao is not None:
        if vitals.CanNang > 0 and vitals.ChieuCao >= 1:
            bmi = round(vitals.CanNang / (vitals.ChieuCao / 100) ** 2, 2)
            if not math.isfinite(bmi):
                bmi = None
            if bmi is not None:
                level = 'danger' if bmi >= 25 else 'safe' if 18.5 <= bmi < 23 else 'warning'
                description = 'Trong khoảng tham chiếu người lớn Châu Á 18,5–22,9 kg/m².' if level == 'safe' else 'Thiếu cân theo khoảng tham chiếu người lớn Châu Á.' if bmi < 18.5 else 'Thừa cân Châu Á; cần đối chiếu tình trạng toàn thân.' if bmi < 25 else 'Béo phì Châu Á; cần đánh giá nguy cơ toàn thân trước thủ thuật.'
                add('BMI', f'{bmi:g} kg/m²', level, description)
        if bmi is None:
            add('BMI', 'Chưa tính được', 'danger', 'Cần kiểm tra cân nặng lớn hơn 0 và chiều cao theo cm từ 1 trở lên.')
    missing = [name for name, value in vitals.model_dump().items() if value is None]
    if missing:
        add('DuLieu', 'Chưa ghi nhận', 'warning', 'Thiếu chỉ số: ' + ', '.join(missing) + '. Không suy diễn giá trị chưa đo.')
    return assessments, bmi
