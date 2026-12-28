import {useEffect,useState} from 'react';
import {CalendarDays,Clock} from 'lucide-react';
import type {Event} from './events';

const zone='America/Denver';
export const registrationPolicy='https://usaclimbing.org/wp-content/uploads/2026/03/USA_Climbing_Event_Registration_Policy.20260228.pdf';
export const dateFormat=(s:string,opts:Intl.DateTimeFormatOptions)=>new Date(s+'T12:00:00Z').toLocaleDateString('en-US',{...opts,timeZone:'UTC'});
export const humanDate=(s:string)=>dateFormat(s,{weekday:'long',month:'short',day:'numeric',year:'numeric'});
export const shortDate=(s:string)=>dateFormat(s,{weekday:'long',month:'short',day:'numeric'});
export const eventDate=(e:Event)=>humanDate(e.date)+(e.endDate&&e.endDate!==e.date?' – '+humanDate(e.endDate):'');
export function mountainToday(now=new Date()){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(k=>p.find(x=>x.type===k)!.value).join('-');
}
export function useToday(){const [today,setToday]=useState(mountainToday);useEffect(()=>{const tick=()=>setToday(mountainToday());const timer=window.setInterval(tick,30000);window.addEventListener('focus',tick);return()=>{window.clearInterval(timer);window.removeEventListener('focus',tick)}},[]);return today}
export const offsetDate=(s:string,n:number)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export const daysUntil=(date:string,today:string)=>Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);
export function eventCountdown(e:Event,today:string){const d=daysUntil(e.date,today);return d>0?'In '+d+' '+(d===1?'day':'days'):d===0?'Today':(e.endDate||e.date)>=today?'In progress':'Past event'}
export type RegistrationDate={label:string;date:string;time?:string;type:'opening'|'deadline'|'price';source:string;estimated?:boolean};
export function registrationDates(e:Event):RegistrationDate[]{
 const dates=[...(e.registration||[])];
 if(e.kind==='USA Climbing'&&!dates.some(r=>r.type==='deadline'&&!r.estimated)){
  const add=(label:string,offset:number,time:string)=>dates.push({label,date:offsetDate(e.date,offset),time,type:'deadline',source:registrationPolicy,estimated:true});
  if(/Regional Championship/.test(e.title)){add('Phase 1 deadline',-8,'11:59 PM MT');add('Phase 2 deadline (if available)',-5,'Noon MT')}
  else if(/Divisional Championship/.test(e.title)){add('Normal registration deadline',-8,'11:59 PM MT');add('Late registration deadline (if available)',-5,'Noon MT')}
  else if(/Qualification Event/.test(e.title))add('Registration deadline',-3,'Noon MT');
 }
 return dates.sort((a,b)=>a.date.localeCompare(b.date));
}
export function registrationCountdown(r:RegistrationDate,today:string){const d=daysUntil(r.date,today);return d>0?'In '+d+' '+(d===1?'day':'days'):d===0?'Today':r.type==='opening'?'Opening date passed':r.type==='price'?'Price increase date passed':'Deadline passed'}
export function registrationSummary(e:Event){const dates=registrationDates(e);return dates.map(r=>r.label+': '+humanDate(r.date)+(r.time?' at '+r.time:'')+(r.estimated?' (estimated from USA Climbing policy; confirm with organizer)':'')).join('\n')||'Registration dates not announced separately; check the event page.'}
export function RegistrationDates({event,today}:{event:Event;today:string}){
 const dates=registrationDates(event);
 return dates.length?<div className="registration-dates">{dates.map((r,i)=><div className={'registration-date '+(r.type==='deadline'||r.type==='price'?'deadline':'opening')+(daysUntil(r.date,today)<0?' elapsed':'')} key={r.label+i}><Clock size={14}/><div><strong>{r.label} · {registrationCountdown(r,today)}</strong><span>{shortDate(r.date)}{r.time?' · '+r.time:''} {r.estimated&&<a href={r.source} target="_blank" rel="noreferrer" title="Calculated from USA Climbing policy; confirm the event-specific deadline, eligibility, and availability">Estimated date</a>}{!r.estimated&&<a href={r.source} target="_blank" rel="noreferrer">Source</a>}</span></div></div>)}</div>:<div className="registration-not-posted">Registration dates not announced separately</div>
}
export function CompetitionCountdown({event,today}:{event:Event;today:string}){return <span className={'competition-countdown '+(daysUntil(event.date,today)<=0?'current':'')}><CalendarDays size={14}/>{eventCountdown(event,today)}</span>}
