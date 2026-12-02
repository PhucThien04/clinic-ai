export function bookingLink(reason:string,doctorId?:string) {
  const params=new URLSearchParams({reason:reason.slice(0,255)});
  if(doctorId)params.set('doctorId',doctorId);
  return `/patient-appointments?${params}`;
}
export const loginForBooking=(path:string)=>`/login?returnTo=${encodeURIComponent(path)}`;
export function safeReturnPath(search:string) {
  const value=new URLSearchParams(search).get('returnTo');
  return value&&/^\/patient-appointments(?:\?|$)/.test(value)?value:'/';
}
