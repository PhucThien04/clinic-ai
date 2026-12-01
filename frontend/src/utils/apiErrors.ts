import {isAxiosError} from 'axios';
export const getApiErrorMessage=(error:unknown,fallback:string)=>{
  if(!isAxiosError<{error?:unknown;message?:unknown}>(error))return fallback;
  const data=error.response?.data;
  return [data?.error,data?.message].find((value):value is string=>typeof value==='string'&&!!value.trim())||fallback;
};
