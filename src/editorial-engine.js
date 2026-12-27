// Browser-safe date selection, shared by builds, preview and live date refresh.
export function editorialToday(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return `${parts.year}-${parts.month}-${parts.day}`;
}
export function splitEvents(events,today=editorialToday()){
 const upcoming=events.filter(e=>(e.endDate||e.startDate)>=today).sort((a,b)=>a.startDate.localeCompare(b.startDate)||a.id.localeCompare(b.id));
 const past=events.filter(e=>(e.endDate||e.startDate)<today).sort((a,b)=>b.startDate.localeCompare(a.startDate)||a.id.localeCompare(b.id));
 return {upcoming,past};
}
export const publishedItems=(items,includeDrafts=false)=>items.filter(item=>!item.draft||includeDrafts);
