function notificationLink(path,params={}){
  const query=new URLSearchParams();
  for(const [key,value] of Object.entries(params))if(value!==undefined&&value!==null&&String(value).trim())query.set(key,String(value).trim());
  return `${path}${query.size?'?'+query.toString():''}`;
}
function visitNotificationLink(role,row){
  if(role==='Bệnh nhân')return row.Status==='Hoàn thành'
    ?notificationLink('/patient-history',{profileId:row.ProfileId,visitId:row.Id})
    :notificationLink('/patient-appointments',{profileId:row.ProfileId,appointmentId:row.Id});
  if(role==='Nhân viên')return notificationLink('/staff',{tab:'appointments',appointmentId:row.Id});
  return notificationLink(role==='Y tá'?'/nurse':'/doctor',{profileId:row.ProfileId,appointmentId:row.Id});
}
module.exports={notificationLink,visitNotificationLink};
