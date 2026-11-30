import {useState} from 'react';
import {useHome} from './useHome';
import {usePagination} from './usePagination';
import {normalizeClinicalSearch} from '../utils/clinicalExamUtils';
import {useNotificationHighlight} from './useNotificationHighlight';

export function usePublicServices() {
  const home=useHome();
  const [search,setSearch]=useState('');
  const keyword=normalizeClinicalSearch(search);
  const filtered=home.services.filter(service=>normalizeClinicalSearch(`${service.TenDichVu} ${service.MoTa||''}`).includes(keyword));
  const pagination=usePagination(filtered,15,search,true);
  return {...home,search,setSearch,pagination};
}

export function usePublicEvents() {
  const home=useHome();
  const pagination=usePagination(home.events,10,'',true);
  const notification=useNotificationHighlight({param:'eventId',ids:home.events.map(row=>row.IdSuKien),ready:!home.loading,pageSize:10,currentPage:pagination.currentPage,onPageChange:pagination.onPageChange});
  return {...home,pagination,notification};
}
