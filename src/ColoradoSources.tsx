import {useMemo,useState} from 'react';
import {ExternalLink,MapPin,Search,Globe,CalendarDays} from 'lucide-react';
import {BrandLogo} from './GymDirectory';
import {sources} from './events';

export type GymSource={name:string;city:string;url:string;kind:'calendar'|'website'|'competition'|'planned';chain?:string;note?:string};
const gym=(name:string,city:string,url:string,kind:GymSource['kind']='website',chain?:string,note?:string):GymSource=>({name,city,url,kind,chain,note});
export const gyms:GymSource[]=[
 gym('Springs Climbing Center','Colorado Springs','https://springsclimbingcenter.com/battleofbrawn','competition',undefined,'Battle of Brawn, annual fall competition.'),
 gym('Gripstone Climbing & Fitness','Colorado Springs','https://gripstonecs.com/'),
 gym('CityROCK - Downtown','Colorado Springs','https://climbcityrock.com/events','calendar','CityROCK'),
 gym('CityROCK - North','Colorado Springs','https://climbcityrock.com/','planned','CityROCK','Planned summer 2027; not open yet.'),
 ...['Baker','Boulder','Centennial','Englewood','Golden','RiNo'].map(b=>gym('Movement - '+b,b==='Baker'||b==='RiNo'?'Denver':b,'https://movementgyms.com/'+b.toLowerCase()+'/calendar/events/','calendar','Movement')),
 ...['Boulder','Denver','Golden','Louisville','Thornton'].map(b=>gym('The Spot - '+b,b,'https://www.thespotgym.com/events/competitions/','competition','The Spot','Shared official competition calendar.')),
 ...['Greeley','Longmont','Loveland'].map(b=>gym('Climbing Collective - '+b,b,'https://climbingcollective.co/'+b.toLowerCase()+'-events','calendar','Climbing Collective')),
 gym('Übergrippen - Castle Rock','Castle Rock','https://portal.ugclimbing.com/castle-rock','calendar','Übergrippen'),
 gym('Übergrippen - Denver','Denver','https://ugclimbing.com/denver/youth-climbing-league/','competition','Übergrippen','Youth climbing league.'),
 gym('ABC Kids Climbing','Boulder','https://www.abckidsboulder.com/boulder-events','calendar',undefined,'Youth events, including ABC Origins.'),
 gym('The Lab','Boulder','https://www.thelabclimbing.com/','website',undefined,'Adults 18+ only; board-focused training facility. No youth competition calendar verified.'),
 gym('Boulder Rock Club','Boulder','https://boulderrockclub.com/brc-competitions/','competition',undefined,'Gym-hosted USA Climbing events and competition information.'),
 gym('G1 Climbing + Fitness','Broomfield','https://g1climbing.com/events/','calendar'),
 gym('Ascent Studio Climbing & Fitness','Fort Collins','https://portal.ascentstudio.com/fortcollins/n/club-calendar','calendar'),
 gym('Whetstone Climbing','Fort Collins','https://whetstoneclimbing.com/'),
 gym('Eagle Climbing + Fitness','Eagle','https://eagleclimbing.com/competitions/','competition'),
 gym('Grip Bouldering','Grand Junction','https://www.gripbouldering.com/triple-crown-1','competition',undefined,'Triple Crown bouldering series.'),
 gym('Grand Valley Climbing Gym','Grand Junction','https://www.grandvalleyclimbing.com/'),
 gym('Gravity Lab','Durango','https://www.gravitylabclimbing.com/'),
 gym('Salida Boulders','Salida','https://www.salidaboulders.com/'),
 gym('Steamboat Climbing Collective','Steamboat Springs','https://steamboatclimbingcollective.com/','website',undefined,'Independently owned; not part of the Climbing Collective chain in Longmont, Greeley, and Loveland.'),
 gym('Estes Park Mountain Shop','Estes Park','https://www.estesparkmountainshop.com/indoor-climbing-gym'),
 gym('Estes Park Rock Climbing','Estes Park','https://estesparkrockclimbing.com/estes-park-climbing-gym'),
 gym('Montrose Recreation District','Montrose','https://www.montroserec.com/climbing-wall'),
 gym('Carbondale Recreation and Community Center','Carbondale','https://www.carbondalerec.com/recreation-center/climbing-wall/'),
 gym('Durango Recreation Center','Durango','https://www.durangoco.gov/523/Climbing-Wall'),
 gym('Montrose High School','Montrose','https://mhs.mcsd.org/','website',undefined,'School venue; competition access arranged through ASCL.'),
 gym('Ridgway Secondary School','Ridgway','https://www.ridgway.k12.co.us/','website',undefined,'School venue; competition access arranged through ASCL.'),
 gym('Western Colorado University','Gunnison','https://western.edu/campus-life/campus-recreation/mountaineer-field-house/','website',undefined,'University recreation and competition venue.'),
 gym('Fountain Valley School','Colorado Springs','https://www.fvs.edu/','website',undefined,'School venue; competition access is arranged through ASCL.'),
 gym('Colorado Academy','Denver','https://www.coloradoacademy.org/','website',undefined,'School venue; competition access is arranged through ASCL.'),
];
export const colors:Record<string,string>={'Movement':'#246db7','The Spot':'#c84254','Climbing Collective':'#7753ba','Übergrippen':'#d37c26','CityROCK':'#168b97','Independent / other':'#53687f'};
const label=(g:GymSource)=>g.kind==='calendar'?'Gym event calendar':g.kind==='competition'?'Gym competition page':g.kind==='planned'?'Planned location':'Official website';
const region=(city:string)=>city==='Colorado Springs'?'Colorado Springs':/Denver|Centennial|Englewood|Golden|Thornton|Castle Rock|Broomfield/.test(city)?'Denver metro':/Boulder|Louisville|Longmont|Greeley|Loveland|Fort Collins|Estes Park/.test(city)?'Northern Front Range':'Other Colorado';
const leagues=[...sources.filter(s=>s.name.startsWith('USA Climbing')||s.name.startsWith('ASCL')||s.name==='USA Ice Climbing'),{name:'ASCL · Denver Northwest',url:'https://climbtheleague.org/denver-northwest-region-competitions/',desc:'School league competition schedule.'},{name:'ASCL · Northern Colorado',url:'https://climbtheleague.org/northern-colorado-region-competitions/',desc:'School league competition schedule.'},{name:'ASCL · Western Slope',url:'https://climbtheleague.org/western-slope-region-competitions/',desc:'School league competition schedule.'}];
export function ColoradoSources(){
 const [q,setQ]=useState(''),[area,setArea]=useState('all'),[type,setType]=useState('all');
 const matching=useMemo(()=>gyms.filter(g=>(area==='all'||region(g.city)===area)&&(type==='all'||(type==='events'?['calendar','competition'].includes(g.kind):g.kind===type))&&[g.name,g.city,g.note,g.chain].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name)),[q,area,type]);
 return <section id="sources" className="sources-section"><div className="wrap section"><div className="section-title"><div><h2>Competition Sources</h2><p>Official league schedules and gym event pages. A listing is not confirmation of an upcoming competition. Check the host before registering.</p></div></div>
 <h3 className="co-source-title"><CalendarDays size={20}/> Competition Organizations</h3><div className="source-grid league-source-grid">{leagues.map(s=><a key={s.name} className={s.name.startsWith('ASCL')?'league-ascl':'league-usac'} href={s.url} target="_blank" rel="noreferrer"><BrandLogo name={s.name}/><div className="source-copy"><strong>{s.name}</strong><p>{s.desc}</p></div><ExternalLink size={17}/></a>)}</div>
 <h3 className="co-source-title"><MapPin size={20}/> Colorado Gym Sources</h3><p className="co-source-intro">Each location has its own entry, even when it shares a competition calendar with other gyms in the chain. If no competition calendar is verified, the official gym website is listed instead.</p>
 <div className="co-source-filters"><div className="co-source-search"><label htmlFor="source-gym-search">Search Gyms</label><div className="search-field"><Search size={19}/><input id="source-gym-search" type="search" aria-label="Search competition sources" placeholder="Gym, chain, or city" value={q} onChange={e=>setQ(e.target.value)}/></div></div><label>Region<select aria-label="Source region" value={area} onChange={e=>setArea(e.target.value)}><option value="all">All Colorado</option>{['Colorado Springs','Denver metro','Northern Front Range','Other Colorado'].map(r=><option key={r}>{r}</option>)}</select></label><label>Link type<select aria-label="Source link type" value={type} onChange={e=>setType(e.target.value)}><option value="all">All sources</option><option value="events">Events &amp; competitions</option><option value="website">Official websites</option><option value="planned">Planned gyms</option></select></label></div>
 <p className="co-source-intro" aria-live="polite">{matching.length} of {gyms.length} Colorado locations · directory reviewed December 28, 2026</p>
 <div className="source-grid colorado-source-grid">{matching.map(g=><a key={g.name} className={'co-gym-source '+g.kind} style={{borderLeftColor:colors[g.chain||'Independent / other']}} href={g.url} target="_blank" rel="noreferrer"><BrandLogo name={g.name}/><div className="source-copy"><strong>{g.name}</strong><p>{g.city}, CO · {g.chain?'Chain':'Independent / other'}</p><span className="co-source-kind">{g.kind==='website'?<Globe size={13}/>:<CalendarDays size={13}/>} {label(g)}</span>{g.note&&<p>{g.note}</p>}</div><ExternalLink size={17}/></a>)}</div>{!matching.length&&<p className="no-events">No locations match these filters.</p>}<p className="co-map-note">This directory covers verified public climbing gyms, selected school competition venues, and recreation walls. It will grow as additional sources are confirmed; it is not an exhaustive registry of every private or campus wall.</p></div></section>
}
