import {useState} from 'react';
import type {FormEvent} from 'react';
import {profileService} from '../services/profileService';
import {showToast} from '../utils/toastBus';
import {clinicalError} from '../utils/clinicalExamUtils';
const empty={currentPassword:'',newPassword:'',confirmPassword:''};
export function useChangePassword(){
  const [form,setForm]=useState(empty);const [saving,setSaving]=useState(false);
  const submit=async(event:FormEvent)=>{event.preventDefault();if(saving)return;
    if(form.newPassword!==form.confirmPassword){showToast('Mật khẩu xác nhận chưa khớp.','warning');return;}
    setSaving(true);try{await profileService.changePassword(form.currentPassword,form.newPassword);setForm(empty);showToast('Đã đổi mật khẩu.');}catch(error){showToast(clinicalError(error),'error');}finally{setSaving(false);}
  };
  return {form,saving,submit,change:(name:keyof typeof empty,value:string)=>setForm(previous=>({...previous,[name]:value}))};
}
