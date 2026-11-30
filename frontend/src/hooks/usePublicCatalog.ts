import {useState} from 'react';
import {useHome} from './useHome';
import {usePagination} from './usePagination';
import {normalizeClinicalSearch} from '../utils/clinicalExamUtils';

export function usePublicServices() {
  const home=useHome();
  const [search,setSearch]=useState('');
  const keyword=normalizeClinicalSearch(search);
  const filtered=home.services.filter(service=>normalizeClinicalSearch(`${service.TenDichVu} ${service.MoTa||''}`).includes(keyword));
  const pagination=usePagination(filtered,16,search,true);
  return {...home,search,setSearch,pagination};
}

export function usePublicEvents() {
  const home=useHome();
  const pagination=usePagination(home.events,10,'',true);
  return {...home,pagination};
}
