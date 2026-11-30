import {useState} from 'react';
import type {ChangeEvent,FormEvent} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {authService} from '../services/authService';
import {safeReturnPath} from '../utils/bookingIntent';
import {loginDestination} from '../utils/managementConfig';
import {getApiErrorMessage} from '../utils/apiErrors';

export function useLogin() {
  const [credentials,setCredentials]=useState({TenTaiKhoan:'',MatKhau:''});
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const navigate=useNavigate();const location=useLocation();
  const handleChange=(event:ChangeEvent<HTMLInputElement>)=>setCredentials(previous=>({...previous,[event.target.name]:event.target.value}));
  const handleSubmit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();if(loading)return;
    setError('');setLoading(true);
    try{
      const result=await authService.login(credentials);
      navigate(loginDestination(result.user?.VaiTro,safeReturnPath(location.search)),{replace:true});
    }catch(error){setError(getApiErrorMessage(error,'Tên tài khoản hoặc mật khẩu không chính xác!'));}
    finally{setLoading(false);}
  };
  return {credentials,error,loading,handleChange,handleSubmit};
}
