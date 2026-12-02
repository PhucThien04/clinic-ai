import {showToast} from '../utils/toastBus';
import { useState } from 'react';
import {getApiErrorMessage} from '../utils/apiErrors';

export function useManagementAction(){
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const runAction=async(action:()=>Promise<unknown>,success:string)=>{
    if(saving)return false;
    setSaving(true);setError('');
    try{await action();showToast(success);return true;}catch(error){showToast(getApiErrorMessage(error,'Không thể xử lý yêu cầu. Vui lòng thử lại.'),'error');return false;}
    finally{setSaving(false);}
  };
  return {saving,error,setError,runAction};
}
