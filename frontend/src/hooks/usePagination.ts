import {useId,useState} from 'react';
import {paginationNumbers,paginationState} from '../utils/pagination';

export function usePagination<T>(items:T[],pageSize:number,resetKey='',scrollOnChange=false) {
  const listId=useId();
  const [selection,setSelection]=useState({key:resetKey,page:1});
  const state=paginationState(items.length,pageSize,selection.key===resetKey?selection.page:1);
  if(selection.key!==resetKey||selection.page!==state.currentPage) {
    setSelection({key:resetKey,page:state.currentPage});
  }
  const onPageChange=(page:number)=>{
    const next=paginationState(items.length,pageSize,page).currentPage;
    setSelection({key:resetKey,page:next});
    if(scrollOnChange&&next!==state.currentPage)document.getElementById(listId)?.scrollIntoView({behavior:'smooth',block:'start'});
  };
  return {...state,items:items.slice(state.start,state.end),pages:paginationNumbers(state.currentPage,state.totalPages),onPageChange,listId};
}
