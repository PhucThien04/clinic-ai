// Giữ nguyên văn bản lâm sàng; chỉ loại bỏ hậu tố sơ đồ của phiên bản cũ.
export function stripOdontogramMarker(value:string|null|undefined):string {
  return (value||'').replace(/\s*\[R1:[^\]\r\n]*\]\s*$/, '');
}
