import {splitEvents,editorialToday} from '/editorial-engine.js';
// Move completed events to the archive and reveal the next four without a
// deployment. Dates are inclusive and use XPmed's Asia/Tashkent timezone.
function refreshEvents(){
 for(const root of document.querySelectorAll('[data-events-root]')){
  const rows=[...root.querySelectorAll('[data-event-row]')].map(element=>({id:element.dataset.eventId,startDate:element.dataset.startDate,endDate:element.dataset.endDate,element}));
  const {upcoming,past}=splitEvents(rows,editorialToday()),list=root.querySelector('[data-events-upcoming]'),archive=root.querySelector('[data-events-past]'),limit=Number(root.dataset.eventsLimit)||Infinity;
  upcoming.forEach((row,i)=>{row.element.hidden=i>=limit;list.append(row.element);});
  past.forEach(row=>{row.element.hidden=!archive;if(archive)archive.append(row.element);});
  const empty=root.querySelector('[data-events-empty]'),archiveEmpty=root.querySelector('[data-events-archive-empty]');
  if(empty)empty.hidden=upcoming.length>0;if(archiveEmpty)archiveEmpty.hidden=past.length>0;
  if(root.dataset.eventsLimit)root.hidden=upcoming.length===0;
 }
}
refreshEvents();
if(document.querySelector('[data-event-row]')){
 setInterval(refreshEvents,60_000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshEvents();});
 window.addEventListener('focus',refreshEvents);
}
