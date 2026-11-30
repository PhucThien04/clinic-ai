export function ClinicLogo({className='h-9 w-9',ariaLabel='Biểu tượng nha khoa'}:{className?:string;ariaLabel?:string}) {
  return <svg viewBox="0 0 64 64" role="img" aria-label={ariaLabel} className={`${className} shrink-0`} fill="none">
    <rect x="1" y="1" width="62" height="62" rx="15" className="fill-sky-700"/>
    <path d="M17 22c0-8 7-12 15-8 8-4 15 0 15 8 0 9-5 24-9 26-4 2-2-15-6-15s-2 17-6 15c-4-2-9-17-9-26Z" fill="white"/>
    <path d="M32 19v10m-5-5h10" className="stroke-sky-700" strokeWidth="3" strokeLinecap="round"/>
    <circle cx="48" cy="47" r="10" className="fill-teal-600"/>
    <path d="M48 42v10m-5-5h10" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>;
}
