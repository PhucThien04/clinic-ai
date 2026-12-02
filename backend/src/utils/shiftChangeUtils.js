const {fail}=require('./managementUtils');
const marker='\n[SC:';
const states=['pending','approved','rejected','cancelled'];
const actions=['reschedule','suspend'];
function decodeShiftChange(value){
  const source=value||'';const index=source.lastIndexOf(marker);
  if(index<0)return {note:source,request:null};
  const note=source.slice(0,index);
  try{
    const data=JSON.parse(source.slice(index+marker.length,-1));
    if(!source.endsWith(']')||!Array.isArray(data)||data.length!==8||!Number.isInteger(data[0])||!Number.isInteger(data[1])||!states[data[0]]||!actions[data[1]]||!/^TK[A-Za-z0-9]{11}$/.test(data[2])||data.slice(2).some(item=>typeof item!=='string')||!/^\d{16}$/.test(data[7])||(data[1]===0&&!/^\d{16}$/.test(data[4])))return {note,request:null};
    const [status,action,doctorId,revision,proposal,reason,staffNote,original]=data;
    const unpack=text=>text?({date:`${text.slice(0,4)}-${text.slice(4,6)}-${text.slice(6,8)}`,start:`${text.slice(8,10)}:${text.slice(10,12)}`,end:`${text.slice(12,14)}:${text.slice(14,16)}`}):({date:'',start:'',end:''});
    const proposed=unpack(proposal);
    return {note,request:{status:states[status],action:actions[action],doctorId,revision,newDate:proposed.date,newStart:proposed.start,newEnd:proposed.end,reason,staffNote,original:unpack(original)}};
  }catch{return {note,request:null};}
}
function encodeShiftChange(note,request){
  if(request&&(!states.includes(request.status)||!actions.includes(request.action)))fail(400,'Trạng thái yêu cầu đổi lịch không hợp lệ.');
  if((note||'').includes('[SC:'))fail(400,'Ghi chú không được chứa thẻ yêu cầu đổi lịch.');
  const pack=row=>`${row.date.replaceAll('-','')}${row.start.slice(0,5).replace(':','')}${row.end.slice(0,5).replace(':','')}`;
  const encoded=request?`${note||''}${marker}${JSON.stringify([states.indexOf(request.status),actions.indexOf(request.action),request.doctorId,request.revision,request.action==='reschedule'?pack({date:request.newDate,start:request.newStart,end:request.newEnd}):'',request.reason,request.staffNote||'',pack(request.original)])}]`:note||'';
  if(Array.from(encoded).length>255)fail(400,'Ghi chú gốc và yêu cầu vượt 255 ký tự. Vui lòng rút gọn lý do hoặc ghi chú duyệt.');
  return encoded;
}
module.exports={decodeShiftChange,encodeShiftChange};
