import type {ReactNode} from 'react';
import {CalendarDays,ExternalLink,Info,CheckCircle2,ArrowRight} from 'lucide-react';

import {validBirthDate,ageOnDate} from './Eligibility';

const rulebook='https://usaclimbing.org/wp-content/uploads/2026/09/USA_Climbing_Rulebook_2026-2027.20260901.pdf';
const categories=[
 {label:'U11',years:'2017 or later',min:2017,max:Infinity,code:'Mixed',age:'10 or younger',color:'teal'},
 {label:'U13',years:'2015–2016',min:2015,max:2016,code:'F-13 / M/O-13',age:'11 or 12',color:'blue'},
 {label:'U15',years:'2013–2014',min:2013,max:2014,code:'F-15 / M/O-15',age:'13 or 14',color:'indigo'},
 {label:'U17',years:'2011–2012',min:2011,max:2012,code:'F-17 / M/O-17',age:'15 or 16',color:'plum'},
 {label:'U19+',years:'2008–2010',min:2008,max:2010,code:'F-19+ / M/O-19+',age:'17, 18, or 19',color:'gold'}
];
export function YouthAgeCalculator({birthdate,today,onBirthdateChange,matchingCount,onViewMatches,switcher,athleteName,grade,onGradeChange}:{birthdate:string;today:string;onBirthdateChange:(value:string)=>void;matchingCount:number;onViewMatches:()=>void;switcher:ReactNode;athleteName:string;grade:string;onGradeChange:(v:string)=>void}){
 const valid=validBirthDate(birthdate,today);
 const year=valid?Number(birthdate.slice(0,4)):null;
 const group=year===null?undefined:categories.find(c=>year>=c.min&&year<=c.max);
 return <section id="youth-age-calculator" className="youth-age-calculator" aria-labelledby="youth-age-title">
  <div className="age-calc-heading"><span><CalendarDays size={24}/></span><div><h3 id="youth-age-title">Find Your USA Climbing Youth Category</h3><p>September 2026 through August 2027</p></div></div>
  {switcher}
  <div className="age-calc-input"><label htmlFor="athlete-birthdate">Athlete's date of birth</label><div className="age-input-line"><input id="athlete-birthdate" type="date" value={birthdate} min="1900-01-01" max={today} onChange={e=>onBirthdateChange(e.target.value)}/><button className="outline" type="button" onClick={()=>onBirthdateChange('')} disabled={!birthdate}>Clear date</button></div><small>Enter the date once to find this athlete's USA Climbing category and filter competitions automatically.</small></div>
  <label className="calculator-grade">School grade (optional)<select aria-label="School grade in calculator" value={grade} onChange={e=>onGradeChange(e.target.value)}><option value="">Any grade</option>{Array.from({length:13},(_,i)=><option key={i} value={i}>{i===0?'Kindergarten':'Grade '+i}</option>)}</select><small>Used for school league eligibility.</small></label>
  <div className={'age-result '+(group?'age-result-'+group.color:'')} role="status" aria-live="polite">{group?<><div><span>2026–27 Youth Category</span><strong>{group.label}{group.label==='U11'?' Mixed':''}</strong><p>Age today: {ageOnDate(birthdate,today)} · Birth year: {year} · Turns {2027-year!} in 2027</p></div><p><strong>Registration category:</strong> {group.code}. {year===2008?'The oldest U19+ birth year is designated Extra Advancement (EA). See the official advancement rules.':group.label==='U11'?'Mixed category; check the particular event’s minimum age and eligibility.':'Check your membership and event eligibility before registering.'}</p></>:valid?<><strong>Outside the 2026–27 Youth age categories</strong><p>Athletes born before 2008 age out of this Youth season. Explore citizens, Collegiate (if eligible), or Elite events.</p></>:<><strong>{birthdate?'Enter a valid date of birth.':'Enter a date to see the category.'}</strong><p>The category remains the same for the whole published season, even if the athlete has a birthday during it.</p></>}</div>
  {valid&&<div className="age-filter-status"><CheckCircle2 size={24}/><div><strong>Athlete filter is active</strong><p className="active-athlete-label">Showing matches for {athleteName}</p><p>Age on each event date is used for age limits. USA Climbing categories use birth year. School grade is optional for school leagues.</p><span aria-live="polite">{matchingCount} {matchingCount===1?'competition matches':'competitions match'} your current filters.</span></div><a className="age-filter-link" href="#events" onClick={e=>{e.preventDefault();onViewMatches()}}>View Matches <ArrowRight size={18}/></a></div>}
  <div className="age-calc-table" aria-label="2026–27 youth category birth years">{categories.map(c=><div key={c.label} className={'age-calc-row '+(group?.label===c.label?'selected':'')}><strong>{c.label}{c.label==='U11'?' Mixed':''}</strong><span>{c.years}</span></div>)}</div>
  <div className="age-calc-source"><Info size={19}/><div><strong>Rulebook version: September 1, 2026 (20260901)</strong><p>Table 1-3, regulation 1.3. For this season, U19 and U20 are combined into U19+. The September 2026 rulebook is the current version listed by USA Climbing as of December 28, 2026. Other leagues and citizens events may use different age categories.</p><a href={rulebook+'#page=30'} target="_blank" rel="noreferrer">Official age-category table <ExternalLink size={13}/></a> · <a href="https://usaclimbing.org/about/resources/policies/" target="_blank" rel="noreferrer">Check current rules and updates <ExternalLink size={13}/></a></div></div>
 </section>
}
