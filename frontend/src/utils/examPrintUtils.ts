export const printVitalRows = [
  [{name:'NhietDo',label:'Nhiệt độ',unit:'°C'}, {name:'NhipTim',label:'Nhịp tim',unit:'lần/phút'}],
  [{name:'HuyetApTamThu',label:'Huyết áp tâm thu',unit:'mmHg'}, {name:'HuyetApTamTruong',label:'Huyết áp tâm trương',unit:'mmHg'}],
  [{name:'NhipTho',label:'Nhịp thở',unit:'lần/phút'}, {name:'CanNang',label:'Cân nặng',unit:'kg'}],
  [{name:'ChieuCao',label:'Chiều cao',unit:'cm'}],
] as const;

export function formatPrintMeasurement(value:number|string|null|undefined,unit:string) {
  return value===null||value===undefined||String(value).trim()===''?'Chưa đo':`${value} ${unit}`;
}
