import {useEffect,useState} from 'react';
import {dentalRows} from '../utils/odontogramUtils';
import type {Odontogram} from '../utils/odontogramUtils';
export function useOdontogramChart(value:Odontogram,onChange?: (chart:Odontogram)=>void){
  const [dentition,setDentition]=useState(value.mode);
  const [selectedTooth,setSelectedTooth]=useState(String(dentalRows[value.mode][0][0]));
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active){setDentition(value.mode);setSelectedTooth(previous=>dentalRows[value.mode].flat().includes(Number(previous))?previous:String(dentalRows[value.mode][0][0]));}});return()=>{active=false;};},[value.mode]);
  const update=(id:string,status:number,note='')=>{
    const teeth={...value.teeth};if(status)teeth[id]={status,note};else delete teeth[id];
    onChange?.({...value,teeth});
  };
  const changeMode=(mode:Odontogram['mode'])=>{
    if(mode===value.mode)return;
    if(!Object.keys(value.teeth).length||window.confirm('Đổi bộ răng sẽ xóa sơ đồ đang nhập. Tiếp tục?')){
      setDentition(mode);setSelectedTooth(String(dentalRows[mode][0][0]));onChange?.({mode,teeth:{}});
    }
  };
  return {update,changeMode,dentition,selectedTooth,setSelectedTooth};
}
