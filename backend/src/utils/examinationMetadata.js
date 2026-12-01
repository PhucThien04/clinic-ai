const vitalFields=['NhietDo','HuyetApTamThu','HuyetApTamTruong','NhipTim','NhipTho','CanNang','ChieuCao'];
// Alias h/yt cố định trong các truy vấn hồ sơ và lịch sử khám.
const nurseRecorderColumns=`CASE WHEN (${vitalFields.map(field=>`h.${field} IS NOT NULL`).join(' OR ')}) THEN yt.HoTen ELSE NULL END AS "TenYTaGhiNhan"`;
module.exports={vitalFields,nurseRecorderColumns};
