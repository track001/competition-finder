import type {ReactNode} from 'react';
import {CheckCircle2,AlertCircle,Users,ShieldCheck,GraduationCap,CalendarDays,Info} from 'lucide-react';
import type {Event} from './events';

export type EligibilityMode='youth'|'all'|'adult'|'community'|'unknown';
export type AgePolicy='all-ages'|'school'|'youth-series'|'youth-adult'|'adults'|'unknown';
export type Athlete={age:number|null;grade:number|null;birthYear:number|null;birthDate?:string};
export const emptyAthlete:Athlete={age:null,grade:null,birthYear:null};
export const eligibilityModes:{id:EligibilityMode;label:string;description:string}[]=[
 {id:'youth',label:'Youth Opportunities',description:'Verified opportunities accepting some athletes under 18. Individual age, grade, membership, and qualification rules still apply.'},
 {id:'all',label:'All Events',description:'Show every event, including adult-only and community-specific competitions.'},
 {id:'adult',label:'18+ Only',description:'Competitions whose published minimum competitor age is 18 or older.'},
 {id:'community',label:'Community-Specific',description:'Competitions reserved for a particular community. Check the host’s definition of who can enter.'},
 {id:'unknown',label:'Age Not Confirmed',description:'The host has not confirmed age eligibility. Ask before registering a young athlete.'},
];
export function agePolicy(e:Event):AgePolicy{
 if(e.minAge!==undefined&&e.minAge>=18)return 'adults';
 if(e.unconfirmedAge)return 'unknown';
 if(e.agePolicy)return e.agePolicy;
 if(e.birthYears)return 'youth-series';
 if(e.grades)return 'school';
 if(e.minAge!==undefined||e.maxAge!==undefined)return 'youth-adult';
 return 'unknown';
}
export function matchesEligibilityMode(e:Event,mode:EligibilityMode){
 const policy=agePolicy(e);
 if(mode==='all')return true;
 if(mode==='adult')return policy==='adults';
 if(mode==='community')return !!e.audience;
 if(mode==='unknown')return policy==='unknown';
 return policy!=='adults'&&policy!=='unknown';
}
export const readNumber=(s:string,min:number,max:number):number|null=>s.trim()!==''&&Number.isInteger(Number(s))&&Number(s)>=min&&Number(s)<=max?Number(s):null;
export function validBirthDate(value:string,today:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<'1900-01-01'||value>today)return false;
 const date=new Date(value+'T00:00:00Z');
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function ageOnDate(birthDate:string,date:string){
 return Number(date.slice(0,4))-Number(birthDate.slice(0,4))-(date.slice(5)<birthDate.slice(5)?1:0);
}
export function profileActive(p:Athlete){return !!p.birthDate||p.age!==null||p.grade!==null||p.birthYear!==null}
function ageRange(e:Event,p:Athlete):[number,number]|null{
 if(p.birthDate)return [ageOnDate(p.birthDate,e.date),ageOnDate(p.birthDate,e.endDate??e.date)];
 if(p.age!==null)return [p.age,p.age];
 if(p.birthYear!==null){
  const seasonYear=Number(e.date.slice(0,4)),age=seasonYear-p.birthYear;
  return [age-1,age];
 }
 return null;
}
export type AthleteFit={state:'match'|'check'|'no';detail:string};
export function athleteFit(e:Event,p:Athlete):AthleteFit{
 const policy=agePolicy(e),range=ageRange(e,p),questions:string[]=[];
 if(range&&range[1]<0)return {state:'no',detail:'Birth year is after this competition.'};
 if(e.birthYears){
  if(p.birthYear!==null){
   if(p.birthYear<e.birthYears[0]||p.birthYear>e.birthYears[1])return {state:'no',detail:'Birth year is outside the published USA Climbing Youth categories.'};
  }else if(p.age!==null){
   const year=Number(e.date.slice(0,4)),possible:[number,number]=[year-p.age-1,year-p.age];
   if(possible[1]<e.birthYears[0]||possible[0]>e.birthYears[1])return {state:'no',detail:'The athlete’s age is outside the published Youth birth-year categories.'};
   questions.push('Enter the birth year to confirm the USA Climbing category.');
  }else questions.push('Check the athlete’s birth year against the USA Climbing Youth categories.');
 }
 if(e.grades){
  if(p.grade!==null&&(p.grade<e.grades[0]||p.grade>e.grades[1]))return {state:'no',detail:'The athlete’s school grade is outside the published student divisions.'};
  if(p.grade===null)questions.push('Confirm the athlete’s school grade.');
 }
 const lower=e.minAge??(policy==='adults'?18:undefined);
 const upper=e.kind==='ASCL'&&p.grade!==null&&p.grade<=8?Math.min(e.maxAge??15,15):e.maxAge;
 if(range){
  if(lower!==undefined&&range[1]<lower)return {state:'no',detail:'The athlete is younger than the published minimum age.'};
  if(upper!==undefined&&range[0]>upper)return {state:'no',detail:'The athlete is older than the published maximum age.'};
  if((lower!==undefined&&range[0]<lower)||(upper!==undefined&&range[1]>upper))questions.push(p.birthDate?'The athlete has a birthday during this event. Confirm the session date and organizer’s age cutoff.':'Confirm the athlete’s exact age on competition day.');
  if(e.kind==='ASCL'&&p.grade===null&&range[1]>15)questions.push('Middle school and high school have different age limits.');
 }else if(lower!==undefined||upper!==undefined)questions.push('Confirm the athlete’s age on competition day.');
 // An age category or an all-ages listing does not establish readiness for a very young child.
 if(range&&range[0]===0)questions.push('An infant is not ready to compete. When the child is older, ask the organizer about age, supervision, and readiness before entering.');
 else if(range&&range[0]<11&&lower===undefined&&!e.grades)questions.push('No minimum age is listed for this event. Confirm that the child can participate safely and meets the host’s requirements.');
 if(e.qualification)questions.push('Confirm the athlete has earned a place at this championship.');
 if(policy==='unknown')questions.push('Age eligibility has not been confirmed by the host.');
 if(policy==='youth-adult')questions.push('Confirm division-specific age requirements with the host.');
 if(e.audience)questions.push('The athlete must meet the organizer’s community eligibility.');
 if(e.sessionEligibility)questions.push('Check the correct competition session.');
 if(e.kind==='Youth league'&&p.grade!==null&&p.grade<=5)questions.push('Grades K–5 climb ropes only.');
 if(e.kind==='Youth league'&&p.grade===null)questions.push('Grades K–5 climb ropes only; grades 6–12 also boulder.');
 if(questions.length)return {state:'check',detail:[...new Set(questions)].join(' ')};
 return {state:'match',detail:'Matches the published age and grade rules provided. Other entry requirements may apply.'};
}
export function matchesProfile(e:Event,p:Athlete){return !profileActive(p)||athleteFit(e,p).state!=='no'}
export function matchesAthleteDiscipline(e:Event,p:Athlete,discipline:string){return !(e.kind==='Youth league'&&p.grade!==null&&p.grade<=5&&['boulder','lead'].includes(discipline))}
function ageLabel(e:Event){
 const policy=agePolicy(e);
 switch(policy){
  case 'all-ages':return {label:'All Ages Welcome',tone:'green',Icon:CheckCircle2};
  case 'school':return {label:e.grades?.[0]===0?'Youth · Grades K–12':e.grades?.[0]===9?'High School · Grades 9–12':'Youth · Grades 6–12',tone:'green',Icon:GraduationCap};
  case 'youth-series':return {label:'USA Climbing Youth Series',tone:'green',Icon:GraduationCap};
  case 'youth-adult':return {label:'Youth & Adult Divisions',tone:'green',Icon:Users};
  case 'adults':return {label:(e.minAge??18)+'+ Only',tone:'red',Icon:AlertCircle};
  default:return {label:'Age Not Confirmed',tone:'amber',Icon:AlertCircle};
 }
}
export function EligibilityBadges({event}:{event:Event}){
 const {label,tone,Icon}=ageLabel(event);
 return <div className="eligibility-badges"><span className={'eligible-badge eligible-'+tone}><Icon size={14}/>{label}</span>{event.audience&&<span className="eligible-badge eligible-purple"><Users size={14}/> Community-Specific</span>}{event.qualification&&<span className="eligible-badge eligible-amber"><ShieldCheck size={14}/> Qualification Required</span>}{event.sessionEligibility&&<span className="eligible-badge eligible-blue">{event.sessionEligibility}</span>}{event.entryNote&&<span className="eligible-badge eligible-amber">{event.entryNote}</span>}</div>
}
export function EligibilitySummary({event,athlete=emptyAthlete,compact=false}:{event:Event;athlete?:Athlete;compact?:boolean}){
 const policy=agePolicy(event),active=profileActive(athlete),fit=athleteFit(event,athlete),ages=athlete.birthDate?ageRange(event,athlete):null;
 const membership=event.kind==='USA Climbing'?'Check USA Climbing membership, region, and registration rules.':event.kind==='ASCL'&&event.id!=='ascl-national'?'ASCL season membership and event registration required.':event.kind==='Youth league'?'Gym league registration required.':null;
 return <div className={'eligibility-summary eligibility-'+(policy==='adults'?'red':policy==='unknown'?'amber':event.audience?'purple':'green')}><EligibilityBadges event={event}/>{!compact&&<>{event.audience?<p className="eligibility-description"><strong>Who can compete:</strong> {event.audience}. Check the organizer’s eligibility rules before buying a competitor ticket.</p>:<p className="eligibility-description">{event.eligibility}</p>}{ages&&<p className="event-athlete-age"><CalendarDays size={14}/> {ages[0]===ages[1]?'Age on competition day: '+ages[0]:'Age during event: '+ages[0]+'–'+ages[1]}</p>}{active&&<p className={'athlete-fit fit-'+fit.state}><strong>{fit.state==='match'?'Age / grade match':fit.state==='no'?'Does not match athlete':'Check before registering'}:</strong> {fit.detail}</p>}{event.qualification&&<p className="eligibility-requirement">You must earn a place before registering.</p>}{membership&&<p className="eligibility-requirement">{membership}</p>}</>}</div>;
}
export function EligibilityFilters({mode,onMode,age,setAge,grade,setGrade,birth,setBirth,onlyOpen,setOnlyOpen,onClear,athlete,today,switcher,athleteName}:{mode:EligibilityMode;onMode:(v:EligibilityMode)=>void;age:string;setAge:(v:string)=>void;grade:string;setGrade:(v:string)=>void;birth:string;setBirth:(v:string)=>void;onlyOpen:boolean;setOnlyOpen:(v:boolean)=>void;onClear:()=>void;athlete:Athlete;today:string;switcher:ReactNode;athleteName:string}){
 return <section className="eligibility-filter" aria-labelledby="eligibility-filter-title">
 <div className="eligibility-filter-head"><div><h3 id="eligibility-filter-title"><ShieldCheck size={21}/> Who Can Compete?</h3><p>Find events that accept youth athletes, or explore specific entry requirements.</p></div></div>
 <div className="eligibility-mode-grid" role="group" aria-label="Competition eligibility">{eligibilityModes.map(m=><button key={m.id} type="button" aria-pressed={mode===m.id} data-eligibility-mode={m.id} onClick={()=>onMode(m.id)} className={'eligibility-mode mode-'+m.id+(mode===m.id?' selected':'')}>{m.id==='youth'?<GraduationCap size={17}/>:m.id==='adult'?<AlertCircle size={17}/>:m.id==='community'?<Users size={17}/>:m.id==='unknown'?<Info size={17}/>:<CalendarDays size={17}/>}<span>{m.label}</span></button>)}</div>
 <p className="eligibility-mode-description" aria-live="polite">{eligibilityModes.find(m=>m.id===mode)?.description}</p>
 {switcher}
 <div className="athlete-filter-head"><strong>Check your athlete's eligibility</strong><span>Optional</span>{(age||grade||birth||athlete.birthDate)&&<button type="button" onClick={onClear}>Clear athlete details</button>}</div>
 {athlete.birthDate&&<div className="shared-athlete-profile"><CheckCircle2 size={21}/><div><strong>Date of birth applied</strong><p className="active-athlete-label">Filtering for {athleteName}</p><p>Age today: {ageOnDate(athlete.birthDate,today)} · Birth year: {athlete.birthYear}. Age is calculated on each competition date.</p><a href="#youth-age-calculator">Change date of birth</a>{mode==='youth'&&ageOnDate(athlete.birthDate,today)>=18&&<p>To also see adult-only events, choose All Events or 18+ Only above.</p>}</div></div>}
 <div className={'athlete-filter-fields'+(athlete.birthDate?' athlete-fields-shared':'')}>{!athlete.birthDate&&<label>Athlete age at event<input aria-label="Athlete age at event" type="number" inputMode="numeric" min="1" max="99" placeholder="e.g. 15" value={age} onChange={e=>setAge(e.target.value)}/></label>}<label>School grade<select value={grade} aria-label="Athlete school grade" onChange={e=>setGrade(e.target.value)}><option value="">Any grade</option>{Array.from({length:13},(_,i)=><option key={i} value={i}>{i===0?'Kindergarten':'Grade '+i}</option>)}</select></label>{!athlete.birthDate&&<label>Birth year (USA Climbing)<input aria-label="Athlete birth year" type="number" inputMode="numeric" min="1900" max={Number(today.slice(0,4))} placeholder="e.g. 2011" value={birth} onChange={e=>setBirth(e.target.value)}/></label>}{athlete.birthDate?<p className="grade-help">School grade is optional and helps check school league eligibility.</p>:<a className="use-calculator-link" href="#youth-age-calculator">Use the date-of-birth calculator instead</a>}</div>
 <div className="athlete-filter-bottom"><label className="eligibility-checkbox"><input type="checkbox" checked={onlyOpen} onChange={e=>setOnlyOpen(e.target.checked)}/> Hide competitions that require qualifying first</label><p>{profileActive(athlete)?'Events with a known mismatch are hidden. Yellow notices are possible events to check, not confirmed entry eligibility.':'Enter age, grade, or birth year to narrow the list. Youth opportunities are not a guarantee that every youth athlete can enter.'} Profile details are never sent to a server. Manage local storage in the calculator. Check the organizer’s community eligibility yourself; identity information is not requested.</p></div>
 </section>;
}
