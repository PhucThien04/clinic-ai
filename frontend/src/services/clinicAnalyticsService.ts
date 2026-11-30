import API from './api';
export type AnalyticsRange='7d'|'30d'|'all';
export interface ClinicAnalytics {range:string;days:number|null;total:number;completed:number;cancelled:number;shifts:number;activeDoctors:number;completionRate:number;cancellationRate:number;
  daily:{date:string;total:number;completed:number;cancelled:number}[];topReasons:{reason:string;count:number}[];topServices:{name:string;count:number}[];peakHours:{hour:string;count:number}[];doctors:{id:string;name:string;shifts:number;total:number;completed:number}[]}
export const getClinicAnalytics=async(range:AnalyticsRange)=>(await API.get<ClinicAnalytics>('/clinic/analytics',{params:{range}})).data;
