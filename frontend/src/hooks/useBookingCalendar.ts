import {useState} from 'react';
import {calendarMonthDays,shiftCalendarMonth} from '../utils/bookingFilters';

export function useBookingCalendar(selectedDate:string,availableDates:string[],today:string) {
  const target=(selectedDate||availableDates[0]||today).slice(0,7);
  const [view,setView]=useState({target,month:target});
  if(view.target!==target)setView({target,month:target});
  const available=new Set(availableDates);
  return {month:view.month,days:calendarMonthDays(view.month),previousDisabled:view.month<=today.slice(0,7),
    previous:()=>setView({...view,month:shiftCalendarMonth(view.month,-1)}),next:()=>setView({...view,month:shiftCalendarMonth(view.month,1)}),
    enabled:(date:string)=>date>=today&&available.has(date)};
}
