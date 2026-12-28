import {useMemo,useState} from 'react';
import {ExternalLink,MapPin,Search,Globe,CalendarDays} from 'lucide-react';
import {BrandLogo} from './GymDirectory';
import {sources} from './events';

type GymSource={name:string;city:string;url:string;kind:'calendar'|'website'|'competition'|'planned';chain?:string;note?:string};
const gym=(name:string,city:string,url:string,kind:GymSource['kind']='website',chain?:string,note?:string):GymSource=>({name,city,url,kind,chain,note});
const gyms:GymSource[]=[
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
 gym('Boulder Rock Club','Boulder','https://boulderrockclub.com/brc-competitions/','competition',undefined,'Gym-hosted USA Climbing events and competition information.'),
 gym('G1 Climbing + Fitness','Broomfield','https://g1climbing.com/events/','calendar'),
 gym('Ascent Studio Climbing & Fitness','Fort Collins','https://portal.ascentstudio.com/fortcollins/n/club-calendar','calendar'),
 gym('Whetstone Climbing','Fort Collins','https://whetstoneclimbing.com/'),
 gym('Eagle Climbing + Fitness','Eagle','https://eagleclimbing.com/competitions/','competition'),
 gym('Grip Bouldering','Grand Junction','https://www.gripbouldering.com/triple-crown-1','competition',undefined,'Triple Crown bouldering series.'),
 gym('Grand Valley Climbing Gym','Grand Junction','https://www.grandvalleyclimbing.com/'),
 gym('Gravity Lab','Durango','https://www.gravitylabclimbing.com/'),
 gym('Salida Boulders','Salida','https://www.salidaboulders.com/'),
 gym('Steamboat Climbing Collective','Steamboat Springs','https://steamboatclimbingcollective.com/'),
 gym('Estes Park Mountain Shop','Estes Park','https://www.estesparkmountainshop.com/indoor-climbing-gym'),
 gym('Estes Park Rock Climbing','Estes Park','https://estesparkrockclimbing.com/estes-park-climbing-gym'),
 gym('Montrose Recreation District','Montrose','https://www.montroserec.com/climbing-wall'),
 gym('Carbondale Recreation and Community Center','Carbondale','https://www.carbondalerec.com/recreation-center/climbing-wall/'),
 gym('Durango Recreation Center','Durango','https://www.flydurango.com/523/Climbing-Wall'),
 gym('Montrose High School','Montrose','https://mhs.mcsd.org/','website',undefined,'School venue; competition access arranged through ASCL.'),
 gym('Ridgway Secondary School','Ridgway','https://www.ridgway.k12.co.us/','website',undefined,'School venue; competition access arranged through ASCL.'),
 gym('Western Colorado University','Gunnison','https://western.edu/campus-life/campus-recreation/mountaineer-field-house/','website',undefined,'University recreation and competition venue.'),
 gym('Fountain Valley School','Colorado Springs','https://www.fvs.edu/','website',undefined,'School venue; competition access is arranged through ASCL.'),
 gym('Colorado Academy','Denver','https://www.coloradoacademy.org/','website',undefined,'School venue; competition access is arranged through ASCL.'),
];
const colors:Record<string,string>={'Movement':'#246db7','The Spot':'#c84254','Climbing Collective':'#7753ba','Übergrippen':'#d37c26','CityROCK':'#168b97','Independent / other':'#53687f'};
const points:Record<string,[number,number]>={'Colorado Springs':[38.84,-104.82],Denver:[39.74,-104.99],Boulder:[40.015,-105.27],Centennial:[39.58,-104.87],Englewood:[39.65,-104.99],Golden:[39.76,-105.22],Louisville:[39.98,-105.13],Thornton:[39.87,-104.97],Greeley:[40.42,-104.71],Longmont:[40.17,-105.10],Loveland:[40.40,-105.07],'Castle Rock':[39.37,-104.86],Broomfield:[39.92,-105.09],'Fort Collins':[40.59,-105.08],Eagle:[39.66,-106.83],'Grand Junction':[39.06,-108.55],Durango:[37.28,-107.88],Salida:[38.53,-106.0],'Steamboat Springs':[40.48,-106.83],'Estes Park':[40.38,-105.52],Montrose:[38.48,-107.88],Carbondale:[39.40,-107.21],Ridgway:[38.15,-107.76],Gunnison:[38.55,-106.93]};
const label=(g:GymSource)=>g.kind==='calendar'?'Gym event calendar':g.kind==='competition'?'Gym competition page':g.kind==='planned'?'Planned location':'Official website';
const region=(city:string)=>city==='Colorado Springs'?'Colorado Springs':/Denver|Centennial|Englewood|Golden|Thornton|Castle Rock|Broomfield/.test(city)?'Denver metro':/Boulder|Louisville|Longmont|Greeley|Loveland|Fort Collins|Estes Park/.test(city)?'Northern Front Range':'Other Colorado';
// City-center positions indicate density, not the exact building or driving route.
export function ColoradoGymMap(){
 const [zoom,setZoom]=useState<'state'|'front'|'metro'>('state'),[city,setCity]=useState('Colorado Springs'),[brand,setBrand]=useState('all');
 const filtered=gyms.filter(g=>g.kind!=='planned'&&(brand==='all'||(g.chain||'Independent / other')===brand));
 const grouped=Object.keys(points).map(c=>({city:c,gyms:filtered.filter(g=>g.city===c),at:points[c],next:'' as ''|'front'|'metro'})).filter(x=>x.gyms.length);
 const northCities=['Fort Collins','Greeley','Longmont','Loveland','Estes Park'];
 const metroCities=['Boulder','Louisville','Denver','Thornton','Golden','Broomfield','Englewood','Centennial','Castle Rock'];
 const cluster=(name:string,cities:string[],at:[number,number],next:'front'|'metro')=>({city:name,gyms:filtered.filter(g=>cities.includes(g.city)),at,next});
 const groups=zoom==='state'?[...grouped.filter(x=>!northCities.includes(x.city)&&!metroCities.includes(x.city)),cluster('Northern Front Range',northCities,[40.47,-104.92],'front'),cluster('Denver & Boulder',metroCities,[39.77,-104.99],'metro')]:zoom==='front'?[...grouped.filter(x=>!metroCities.includes(x.city)),cluster('Denver & Boulder',metroCities,[39.78,-104.98],'metro')]:grouped;
 const bounds=zoom==='metro'?{west:-105.47,east:-104.60,south:39.19,north:40.17}:zoom==='front'?{west:-105.7,east:-104.45,south:38.55,north:40.85}:{west:-109.05,east:-102.05,south:37,north:41};
 const visible=groups.filter(({at:[lat,lon],gyms})=>gyms.length&&lat>=bounds.south&&lat<=bounds.north&&lon>=bounds.west&&lon<=bounds.east);
 const selected=filtered.filter(g=>g.city===city);
 function chooseCity(c:string){setCity(c);if(region(c)==='Other Colorado')setZoom('state');else if(metroCities.includes(c))setZoom('metro');else if(zoom==='metro')setZoom('front')}
 return <section className="co-gym-map" aria-labelledby="co-map-title">
 <div className="co-map-heading"><div><h3 id="co-map-title">Colorado Climbing Gym Map</h3><p>See where gyms are concentrated. Select a marker to find the gyms and their official links.</p></div><div className="co-map-mode"><button type="button" aria-pressed={zoom==='state'} onClick={()=>setZoom('state')}>Colorado</button><button type="button" aria-pressed={zoom==='front'} onClick={()=>setZoom('front')}>Front Range</button><button type="button" aria-pressed={zoom==='metro'} onClick={()=>setZoom('metro')}>Denver &amp; Boulder</button></div></div>
 <div className="co-map-legend">{Object.entries(colors).map(([k,c])=><button key={k} type="button" className={brand===k?'selected':''} aria-pressed={brand===k} onClick={()=>setBrand(brand===k?'all':k)}><i style={{background:c}}/>{k}</button>)}{brand!=='all'&&<button onClick={()=>setBrand('all')}>Show all</button>}</div>
 <div className="co-map-layout"><div className={'co-map-surface '+(zoom!=='state'?'front-zoom':'')} aria-label={zoom==='metro'?'Denver and Boulder city locations':zoom==='front'?'Front Range city locations':'Colorado city locations'}><div className="co-map-terrain" aria-hidden="true"/><span className="co-map-north">N ↑</span><span className="co-map-label">{zoom==='metro'?'DENVER & BOULDER':zoom==='front'?'FRONT RANGE':'COLORADO'}</span>
 {visible.map(({city:c,gyms:items,at:[lat,lon],next})=>{const shorten:Record<string,string>={'Colorado Springs':'CO Springs','Grand Junction':'Grand Jct.','Steamboat Springs':'Steamboat','Northern Front Range':'North Front Range','Denver & Boulder':'Denver / Boulder'};const showLabel=zoom==='state'||zoom==='front'||['Boulder','Denver','Castle Rock','Golden','Thornton'].includes(c)||city===c;const chains=[...new Set(items.map(g=>g.chain||'Independent / other'))];return <button key={c} className={'co-map-marker '+(city===c?'active':'')+(next?' co-map-cluster':'')} type="button" style={{left:((lon-bounds.west)/(bounds.east-bounds.west)*100)+'%',top:((bounds.north-lat)/(bounds.north-bounds.south)*100)+'%'}} onClick={()=>{if(next){setZoom(next);setCity(items[0].city)}else setCity(c)}} aria-label={c+', '+items.length+' locations'} title={c+' · '+items.length+' locations'}><span className="co-marker-dots">{(next?chains:items.map(g=>g.chain||'Independent / other')).map((chain,i)=><i key={i} style={{background:colors[chain]}}/>)}</span><b>{items.length}</b>{showLabel&&<span className={'co-marker-name '+(lon>bounds.west+(bounds.east-bounds.west)*.62?'label-left':'')}>{shorten[c]||c}</span>}</button>})}
 </div><div className="co-map-list"><label htmlFor="co-map-city">Explore a city</label><select id="co-map-city" value={city} onChange={e=>chooseCity(e.target.value)}>{Object.keys(points).sort().map(c=><option key={c}>{c}</option>)}</select><h4>{city} <span>{selected.length}</span></h4>{selected.length?selected.map(g=><a key={g.name} href={g.url} target="_blank" rel="noreferrer"><i style={{background:colors[g.chain||'Independent / other']}}/><span>{g.name}<small>{label(g)}</small></span><ExternalLink size={14}/></a>):<p>No locations match the selected chain. Select Show all to see the other gyms.</p>}<a href="#sources" className="co-map-source-link">Browse all competition sources <ExternalLink size={14}/></a></div></div>
 <p className="co-map-note">Markers show approximate city centers and location counts. Select a larger cluster to zoom in. Schools and recreation facilities are included where listed; CityROCK North is not counted until it opens.</p></section>
}

const leagues=[...sources.filter(s=>s.name.startsWith('USA Climbing')||s.name.startsWith('ASCL')||s.name==='USA Ice Climbing'),{name:'ASCL · Denver Northwest',url:'https://climbtheleague.org/denver-northwest-region-competitions/',desc:'School league competition schedule.'},{name:'ASCL · Northern Colorado',url:'https://climbtheleague.org/northern-colorado-region-competitions/',desc:'School league competition schedule.'},{name:'ASCL · Western Slope',url:'https://climbtheleague.org/western-slope-region-competitions/',desc:'School league competition schedule.'}];
export function ColoradoSources(){
 const [q,setQ]=useState(''),[area,setArea]=useState('all'),[type,setType]=useState('all');
 const matching=useMemo(()=>gyms.filter(g=>(area==='all'||region(g.city)===area)&&(type==='all'||(type==='events'?['calendar','competition'].includes(g.kind):g.kind===type))&&[g.name,g.city,g.note,g.chain].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name)),[q,area,type]);
 return <section id="sources" className="sources-section"><div className="wrap section"><div className="section-title"><div><h2>Competition Sources</h2><p>Official league schedules and gym event pages. A listing is not confirmation of an upcoming competition. Check the host before registering.</p></div></div>
 <h3 className="co-source-title"><CalendarDays size={20}/> Competition Organizations</h3><div className="source-grid league-source-grid">{leagues.map(s=><a key={s.name} className={s.name.startsWith('ASCL')?'league-ascl':'league-usac'} href={s.url} target="_blank" rel="noreferrer"><BrandLogo name={s.name}/><div className="source-copy"><strong>{s.name}</strong><p>{s.desc}</p></div><ExternalLink size={17}/></a>)}</div>
 <h3 className="co-source-title"><MapPin size={20}/> Colorado Gym Sources</h3><p className="co-source-intro">Each location has its own entry, even when it shares a competition calendar with other gyms in the chain. If no competition calendar is verified, the official gym website is listed instead.</p>
 <div className="co-source-filters"><label className="search-field"><Search size={17}/><input aria-label="Search competition sources" placeholder="Search gym, chain, or city" value={q} onChange={e=>setQ(e.target.value)}/></label><label>Region<select aria-label="Source region" value={area} onChange={e=>setArea(e.target.value)}><option value="all">All Colorado</option>{['Colorado Springs','Denver metro','Northern Front Range','Other Colorado'].map(r=><option key={r}>{r}</option>)}</select></label><label>Link type<select aria-label="Source link type" value={type} onChange={e=>setType(e.target.value)}><option value="all">All sources</option><option value="events">Events &amp; competitions</option><option value="website">Official websites</option><option value="planned">Planned gyms</option></select></label></div>
 <p className="co-source-intro" aria-live="polite">{matching.length} of {gyms.length} Colorado locations · directory reviewed December 28, 2026</p>
 <div className="source-grid colorado-source-grid">{matching.map(g=><a key={g.name} className={'co-gym-source '+g.kind} style={{borderLeftColor:colors[g.chain||'Independent / other']}} href={g.url} target="_blank" rel="noreferrer"><BrandLogo name={g.name==='Steamboat Climbing Collective'?'Steamboat':g.name}/><div className="source-copy"><strong>{g.name}</strong><p>{g.city}, CO · {g.chain?'Chain':'Independent / other'}</p><span className="co-source-kind">{g.kind==='website'?<Globe size={13}/>:<CalendarDays size={13}/>} {label(g)}</span>{g.note&&<p>{g.note}</p>}</div><ExternalLink size={17}/></a>)}</div>{!matching.length&&<p className="no-events">No locations match these filters.</p>}<p className="co-map-note">This directory covers verified public climbing gyms, selected school competition venues, and recreation walls. It will grow as additional sources are confirmed; it is not an exhaustive registry of every private or campus wall.</p></div></section>
}
