interface PaginationProps {
  total:number;currentPage:number;totalPages:number;pages:(number|'ellipsis')[];onPageChange:(page:number)=>void;
}
export function PaginationControls({total,currentPage,totalPages,pages,onPageChange}:PaginationProps) {
  if(totalPages<=1)return null;
  const buttonClass='rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40';
  return <nav aria-label="Phân trang" className="mt-6 flex flex-wrap items-center justify-between gap-4">
    <p role="status" className="text-sm text-slate-500">Tổng {total} mục · Trang {currentPage} / {totalPages}</p>
    <div className="flex flex-wrap items-center gap-1"><button type="button" disabled={currentPage===1} onClick={()=>onPageChange(currentPage-1)} className={buttonClass}>Trước</button>
      {pages.map((page,index)=>page==='ellipsis'?<span key={`gap-${index}`} aria-hidden="true" className="px-1 text-slate-400">…</span>:<button key={page} type="button" aria-label={`Trang ${page}`} aria-current={page===currentPage?'page':undefined} onClick={()=>onPageChange(page)} className={page===currentPage?'rounded-lg border border-sky-600 bg-sky-600 px-3 py-2 text-sm font-bold text-white':buttonClass}>{page}</button>)}
      <button type="button" disabled={currentPage===totalPages} onClick={()=>onPageChange(currentPage+1)} className={buttonClass}>Sau</button></div>
  </nav>;
}
