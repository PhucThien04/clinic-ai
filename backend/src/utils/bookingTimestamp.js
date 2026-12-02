// Cột thời điểm đặt tùy chọn của dump cũ; không chạy DDL.
module.exports="COALESCE(NULLIF(to_jsonb(d)->>'thoidiemdat','')::timestamp,d.ThoiDiemCapNhat,NULLIF(to_jsonb(c)->>'thoidiemcapnhat','')::timestamp)";
