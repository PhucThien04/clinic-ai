// Đưa các ID đang xem về cuối để chúng không bị loại khi đạt giới hạn lưu trữ.
export function mergeReadNotificationIds(stored:string[],session:string[],viewed:string[]) {
  const latest=new Set(viewed);
  return Array.from(new Set([...stored,...session].filter(id=>!latest.has(id)).concat(viewed))).slice(-1000);
}
