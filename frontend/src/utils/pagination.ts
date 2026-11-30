export function paginationState(total:number,pageSize:number,requestedPage:number) {
  const totalPages=Math.max(1,Math.ceil(total/pageSize));
  const currentPage=Math.max(1,Math.min(totalPages,requestedPage));
  const start=(currentPage-1)*pageSize;
  return {total,currentPage,totalPages,start,end:Math.min(total,start+pageSize)};
}

export function paginationNumbers(currentPage:number,totalPages:number):(number|'ellipsis')[] {
  const pages=Array.from(new Set([1,totalPages,currentPage-1,currentPage,currentPage+1]))
    .filter(page=>page>=1&&page<=totalPages).sort((a,b)=>a-b);
  const result:(number|'ellipsis')[]=[];
  pages.forEach((page,index)=>{if(index&&page-pages[index-1]>1)result.push('ellipsis');result.push(page);});
  return result;
}
