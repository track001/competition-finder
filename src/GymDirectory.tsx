import {useState} from 'react';
import {MapPin,ExternalLink,Search,CalendarDays} from 'lucide-react';
import {Event} from './events';
export const regions=['Colorado Springs','Denver metro','Northern Front Range','Other Colorado','Out of state'] as const;
type Region=typeof regions[number];
export function regionFor(city:string):Region{
 if(/Colorado Springs/i.test(city))return 'Colorado Springs';
 if(!/, CO\b/i.test(city))return 'Out of state';
 if(/Boulder|Longmont|Loveland|Greeley|Fort Collins|Louisville/i.test(city))return 'Northern Front Range';
 if(/Eagle/i.test(city))return 'Other Colorado';
 return 'Denver metro';
}
export const regionColor=(city:string)=>['cos','denver','north','mountain','away'][regions.indexOf(regionFor(city))];
const brands:Record<string,{logo:string;dark?:boolean}> = {
 'USA Climbing':{logo:'https://usaclimbing.org/wp-content/uploads/2021/05/usa-climbing-logo.svg',dark:true},
 'ASCL':{logo:'https://i0.wp.com/climbtheleague.org/wp-content/uploads/2024/06/ASCLCrest-V2-715x850-2.png?fit=715%2C850&ssl=1'},
 'Climbing Collective':{logo:'https://images.squarespace-cdn.com/content/v1/6439be47decc65220d21ac84/884e9914-d1ee-43e1-a8dc-5b3f21be8e47/Wide_Wite_SM.png?format=1500w',dark:true},
 'The Spot':{logo:'https://www.thespotgym.com/wp-content/uploads/2024/11/The-Spot-logo-small.png'},
 'Springs Climbing Center':{logo:'https://images.squarespace-cdn.com/content/v1/5473b8c0e4b0bf373db4f0f5/2475730a-7f0b-4b48-8652-9e84e14e0f6b/logo.png?format=1500w',dark:true},
 'CityROCK':{logo:'https://framerusercontent.com/images/347qzRYxktr2UAhJtuPAEnFDLjQ.png?height=4571&scale-down-to=4096&width=7559'},
 'Übergrippen':{logo:'https://ugclimbing.com/denver/wp-content/uploads/sites/2/2021/03/Ubergrippen-logo-x1-denver.png'}
};
export function BrandLogo({name,small=false}:{name:string;small?:boolean}){const key=Object.keys(brands).find(k=>name.includes(k));const [failed,setFailed]=useState(false);if(!key||failed)return null;const b=brands[key];return <span className={'source-logo '+(b.dark?'dark-logo ':'')+(small?'mini-logo':'')}><img src={b.logo} alt={key+' logo'} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/></span>}
type Gym={name:string;address:string;city:string;url:string;minutes:number;drive:string;brand?:string;disciplines?:string;note?:string};
const spot='https://www.thespotgym.com/events/competitions/';
const tracked:Gym[]=[
 {name:'Springs Climbing Center',address:'4642 Northpark Dr, Colorado Springs, CO 80918',city:'Colorado Springs, CO',url:'https://springsclimbingcenter.com/',minutes:15,drive:'10–25 min',disciplines:'Bouldering / auto belay'},
 {name:'CityROCK',address:'21 N Nevada Ave, Colorado Springs, CO 80903',city:'Colorado Springs, CO',url:'https://climbcityrock.com/events',minutes:10,drive:'5–15 min',disciplines:'Bouldering / ropes'},
 {name:'Longmont Climbing Collective',address:'155 Pinnacle St, Longmont, CO 80504',city:'Longmont, CO',url:'https://climbingcollective.co/longmont-events',minutes:120,drive:'1 hr 45 min–2 hr 15 min',disciplines:'Bouldering / ropes'},
 {name:'Loveland Climbing Collective',address:'1503 Taurus Ct, Loveland, CO 80537',city:'Loveland, CO',url:'https://climbingcollective.co/loveland-events',minutes:125,drive:'1 hr 55 min–2 hr 20 min',disciplines:'Bouldering / auto belay'},
 {name:'Greeley Climbing Collective',address:'1516 8th Ave, Greeley, CO 80631',city:'Greeley, CO',url:'https://climbingcollective.co/greeley-events',minutes:135,drive:'2 hr 05–30 min',disciplines:'Bouldering'},
 {name:'The Spot Boulder',address:'3240 Prairie Ave, Boulder, CO 80301',city:'Boulder, CO',url:spot,minutes:110,drive:'1 hr 35 min–2 hr 10 min',disciplines:'Bouldering'},
 {name:'The Spot Denver',address:'1235 Delaware St, Denver, CO 80204',city:'Denver, CO',url:spot,minutes:80,drive:'1 hr 10–35 min',disciplines:'Bouldering'},
 {name:'The Spot Golden',address:'1391 Brickyard Rd, Golden, CO 80403',city:'Golden, CO',url:spot,minutes:95,drive:'1 hr 20–45 min',disciplines:'Bouldering'},
 {name:'The Spot Louisville',address:'1754 Dogwood St, Louisville, CO 80027',city:'Louisville, CO',url:spot,minutes:105,drive:'1 hr 35 min–2 hr',disciplines:'Bouldering / ropes'},
 {name:'The Spot Thornton',address:'9499 Washington St Suite C, Thornton, CO 80229',city:'Thornton, CO',url:spot,minutes:95,drive:'1 hr 20–45 min',disciplines:'Bouldering / ropes'}
];
export function GymDirectory({events,onGym}:{events:Event[];onGym:(name:string)=>void}){
 const [q,setQ]=useState(''),[region,setRegion]=useState('all'),[max,setMax]=useState('all'),[only,setOnly]=useState(false);
 const all=[...tracked,...events.filter(e=>!tracked.some(g=>g.name===e.venue)).reduce<Gym[]>((a,e)=>{if(!a.some(g=>g.name===e.venue))a.push({name:e.venue,address:e.address,city:e.city,url:e.source,minutes:e.minutes,drive:e.drive});return a},[])];
 const matching=all.filter(g=>(region==='all'||regionFor(g.city)===region)&&(max==='all'||g.minutes<=Number(max))&&(!only||events.some(e=>e.venue===g.name))&&[g.name,g.address,regionFor(g.city),g.disciplines].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>a.minutes-b.minutes||a.name.localeCompare(b.name));
 return <section id="gyms" className="gym-section"><div className="wrap section"><div className="section-title"><div><h2>Find a gym</h2><p>Explore locations and their event calendars. Only posted competitions appear in the schedule above.</p></div><MapPin size={28}/></div>
 <div className="gym-controls"><label className="search-field"><Search size={17}/><input aria-label="Search gyms" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search gyms or cities"/></label><label>Region<select value={region} onChange={e=>setRegion(e.target.value)}><option value="all">All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label><label>Approx. drive<select value={max} onChange={e=>setMax(e.target.value)}><option value="all">Any drive</option><option value="30">Up to 30 min</option><option value="60">Up to 1 hr</option><option value="120">Up to 2 hr</option><option value="180">Up to 3 hr</option></select></label><label className="gym-check"><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> With upcoming comps</label></div>
 <p className="gym-results">{matching.length} {matching.length===1?'location':'locations'} · Drive time from central Colorado Springs</p>
 <div className="gym-grid">{matching.map(g=>{const count=events.filter(e=>e.venue===g.name).length;return <article key={g.name} className={'gym-card region-'+regionColor(g.city)}><div className="gym-card-top"><BrandLogo name={g.name}/><span className={'region-chip '+regionColor(g.city)}>{regionFor(g.city)}</span></div><h3>{g.name}</h3><p>{g.address}</p><p className="gym-drive"><MapPin size={13}/> {g.drive} drive{g.disciplines?' · '+g.disciplines:''}</p><div className="gym-card-links">{count?<button onClick={()=>onGym(g.name)} className="outline"><CalendarDays size={15}/> {count} upcoming {count===1?'comp':'comps'}</button>:<span className="no-posted">No upcoming comp verified</span>}<a href={g.url} target="_blank" rel="noreferrer">Event source <ExternalLink size={13}/></a></div></article>})}</div>
 {matching.length===0&&<p className="no-events">No locations match. Try widening your filters.</p>}
 </div></section>
}
