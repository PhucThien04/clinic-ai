export function PublicSectionHeading({id,children}:{id?:string;children:string}) {
  return <div className="mb-8 text-center"><h2 id={id} className="text-2xl font-extrabold uppercase tracking-wide text-[#062451] sm:text-3xl">{children}</h2><div aria-hidden="true" className="mt-4 flex justify-center gap-2">{[0,1,2,3,4].map(dot=><span key={dot} className="h-2 w-2 rounded-full bg-orange-500"/>)}</div></div>;
}
