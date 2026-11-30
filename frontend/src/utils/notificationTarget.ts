const idPrefixes={appointmentId:'CT',visitId:'CT',scheduleId:'LLV',eventId:'SK',serviceId:'DV',userId:'TK',profileId:'HS'} as const;
export type NotificationTargetKey=keyof typeof idPrefixes;
export function parseNotificationTarget(search:string) {
  const params=new URLSearchParams(search);
  const ids=Object.fromEntries(Object.entries(idPrefixes).map(([key,prefix])=>{
    const value=params.get(key)||'';
    return [key,new RegExp(`^${prefix}[A-Za-z0-9]{${13-prefix.length}}$`).test(value)?value:''];
  })) as Record<NotificationTargetKey,string>;
  const date=params.get('date')||'';
  const [year,month,day]=date.split('-').map(Number);
  const parsed=new Date(Date.UTC(year,month-1,day));
  const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&parsed.getUTCFullYear()===year&&parsed.getUTCMonth()===month-1&&parsed.getUTCDate()===day;
  const status=params.get('status')||'',tab=params.get('tab')||'';
  return {...ids,date:validDate?date:'',status:['Khóa','Hoạt động'].includes(status)?status:'',tab:['appointments','schedules','services','events','analytics','info'].includes(tab)?tab:''};
}
export function notificationTargetPage(ids:string[],target:string,pageSize:number) {
  const index=ids.indexOf(target);
  return index<0||!Number.isInteger(pageSize)||pageSize<1?null:Math.floor(index/pageSize)+1;
}
export const notificationHighlightClass='ring-2 ring-amber-400 border-amber-500! bg-amber-50/70! bg-none! shadow-md transition-all duration-300';

export function dashboardNotificationLink(link:string,workspacePath?:string) {
  if(!workspacePath)return link;
  const [pathname,search='']=link.split('?');
  if(pathname===workspacePath)return link;
  if(workspacePath==='/owner/clinic'&&['/su-kien','/dich-vu'].includes(pathname)){
    const params=new URLSearchParams(search);
    params.set('tab',pathname==='/su-kien'?'events':'services');
    return `${workspacePath}?${params}`;
  }
  return workspacePath;
}
