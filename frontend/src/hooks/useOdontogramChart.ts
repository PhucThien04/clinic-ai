import {toothStates} from '../utils/odontogramUtils';
import type {Odontogram} from '../utils/odontogramUtils';
export function useOdontogramChart(value:Odontogram,onChange?: (chart:Odontogram)=>void){
  const update=(id:string,status:number,note='')=>{
    const teeth={...value.teeth};if(status)teeth[id]={status,note};else delete teeth[id];
    onChange?.({...value,teeth});
  };
  const cycle=(id:string)=>update(id,((value.teeth[id]?.status||0)+1)%toothStates.length,value.teeth[id]?.note);
  const changeMode=(mode:Odontogram['mode'])=>{
    if(mode===value.mode)return;
    if(!Object.keys(value.teeth).length||window.confirm('Đổi bộ răng sẽ xóa sơ đồ đang nhập. Tiếp tục?'))onChange?.({mode,teeth:{}});
  };
  return {update,cycle,changeMode};
}
