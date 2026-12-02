import API from './api';
export interface OverviewData {metrics:{label:string;value:number|string}[];listTitle:string;shortcut:string;items:{id:string;title:string;subtitle:string;link:string}[]}
export const overviewService={get:async(signal:AbortSignal)=>(await API.get<OverviewData>('/overview',{signal})).data};
