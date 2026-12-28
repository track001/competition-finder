import {useState,lazy,Suspense} from 'react';
const ColoradoGymMap=lazy(()=>import('./ColoradoGymMap').then(m=>({default:m.ColoradoGymMap})));
import {MapPin,ExternalLink,Search,CalendarDays} from 'lucide-react';
import {Event,events as allEvents} from './events';
import {ChainInfo,GymWebLinks,gymDisplayName} from './GymLinks';
export {gymDisplayName} from './GymLinks';
import {Origin,mileage,distanceLabel,directions} from './TravelOrigin';
export const regions=['Colorado Springs','Denver metro','Northern Front Range','Other Colorado','Out of state'] as const;
type Region=typeof regions[number];
export function regionFor(city:string):Region{
 if(/Colorado Springs/i.test(city))return 'Colorado Springs';
 if(!/, CO\b/i.test(city))return 'Out of state';
 if(/Boulder|Longmont|Loveland|Greeley|Fort Collins|Louisville/i.test(city))return 'Northern Front Range';
 if(/Eagle|Grand Junction|Montrose|Ridgway|Gunnison|Steamboat|Durango|Salida|Carbondale|Estes Park/i.test(city))return 'Other Colorado';
 return 'Denver metro';
}
export const regionColor=(city:string)=>['cos','denver','north','mountain','away'][regions.indexOf(regionFor(city))];
const brands:Record<string,{logo:string;dark?:boolean}> = {
 'The Lab':{logo:'./logos/the-lab.webp'},
 'Steamboat Climbing Collective':{logo:'./logos/steamboat-climbing-collective.webp',dark:true},
 'Grand Valley Climbing Gym':{logo:'./logos/grand-valley.webp'},
 'Grip Bouldering':{logo:'./logos/grip-bouldering.webp'},
 'Gravity Lab':{logo:'./logos/gravity-lab.webp',dark:true},
 'Montrose Recreation District':{logo:'./logos/montrose-rec.webp'},
 'Estes Park Mountain Shop':{logo:'./logos/estes-park-mountain-shop.webp'},
 'Estes Park Rock Climbing':{logo:'./logos/estes-park-rock-climbing.webp',dark:true},
 'Ridgway Secondary School':{logo:'./logos/ridgway-school.webp'},
 'Montrose High School':{logo:'./logos/montrose-high-school.webp'},
 'Western Colorado University':{logo:'./logos/western-colorado-university.svg'},
 'Boulder Rock Club':{logo:'./logos/boulder-rock-club.webp'},
 'Carbondale Recreation and Community Center':{logo:'./logos/carbondale-rec.webp'},
 'USA Climbing':{logo:'./logos/usa-climbing.svg',dark:true},
 'ASCL':{logo:'./logos/ascl.webp'},
 'Climbing Collective':{logo:'./logos/climbing-collective.webp',dark:true},
 'The Spot':{logo:'./logos/the-spot.webp'},
 'Springs Climbing Center':{logo:'./logos/scc-red.jpg',dark:true},
 'CityROCK':{logo:'./logos/cityrock.webp'},
 'Gripstone':{logo:'./logos/gripstone.webp'},
 'Movement':{logo:'./logos/movement.webp'},
 'Fountain Valley School':{logo:'./logos/fountain-valley-school.webp'},
 'ABC Kids Climbing':{logo:'./logos/abc-kids-climbing.webp'},
 'Eagle Climbing':{logo:'./logos/eagle-climbing.webp'},
 'Threshold':{logo:'./logos/threshold.webp',dark:true},
 'USA Ice Climbing':{logo:'./logos/usa-ice-climbing.svg'},
 'Climb Tulsa':{logo:'./logos/climb-tulsa.webp'},
 'Colorado Academy':{logo:'./logos/colorado-academy.webp'},
 'Whetstone':{logo:'./logos/whetstone.webp'},
 'Ascent Studio':{logo:'./logos/ascent-studio.webp'},
 'G1 Climbing':{logo:'./logos/g1-climbing.webp'},
 'Stone Age':{logo:'./logos/stone-age.webp'},
 'Übergrippen':{logo:'./logos/ubergrippen.webp'}
};
export function BrandLogo({name,small=false,fallback=false}:{name:string;small?:boolean;fallback?:boolean}){const key=Object.keys(brands).find(k=>name.includes(k)&&!(k==='Climbing Collective'&&name.startsWith('Steamboat')));const [failed,setFailed]=useState(false);if(!key)return fallback?<span className="source-logo map-logo-unverified" aria-label={name+" logo not verified"}><MapPin size={22}/><small>Logo unavailable</small></span>:null;const b=brands[key];return <span className={'source-logo '+(b.dark?'dark-logo ':'')+(small?'mini-logo':'')} data-brand={key} data-logo-status={failed?'fallback':'image'}>{failed?<span className="logo-fallback" role="img" aria-label={key+' logo unavailable'}>{key}</span>:<img src={b.logo} alt={key+' logo'} decoding="async" onError={()=>setFailed(true)}/>}</span>}
type Gym={name:string;displayName?:string;address:string;city:string;url:string;minutes:number;drive:string;brand?:string;disciplines?:string;note?:string;pending?:boolean};
const spot='https://www.thespotgym.com/events/competitions/';
const tracked:Gym[]=[
 {name:'The Lab',address:'1780 55th St Unit 200, Boulder, CO 80301',city:'Boulder, CO',url:'https://www.thelabclimbing.com/',minutes:110,drive:'1 hr 35 min–2 hr 10 min',disciplines:'Bouldering / board training',note:'Adults 18+ only. Independent training facility; no youth competition calendar verified.'},
 {name:'Boulder Rock Club',address:'2829 Mapleton Ave, Boulder, CO 80301',city:'Boulder, CO',url:'https://boulderrockclub.com/brc-competitions/',minutes:110,drive:'1 hr 35 min–2 hr 10 min',disciplines:'Bouldering / top rope / lead'},
 {name:'Grand Valley Climbing Gym',address:'611 25 Road, Grand Junction, CO 81505',city:'Grand Junction, CO',url:'https://www.grandvalleyclimbing.com/',minutes:315,drive:'4 hr 45 min–5 hr 45 min',disciplines:'Bouldering / top rope / lead / auto belay'},
 {name:'Gravity Lab',address:'732 CR 233, Durango, CO 81301',city:'Durango, CO',url:'https://www.gravitylabclimbing.com/',minutes:360,drive:'5 hr 30 min–6 hr 30 min',disciplines:'Bouldering / top rope / auto belay'},
 {name:'Estes Park Mountain Shop',address:'2050 Big Thompson Ave, Estes Park, CO 80517',city:'Estes Park, CO',url:'https://www.estesparkmountainshop.com/indoor-climbing-gym',minutes:165,drive:'2 hr 25 min–3 hr 05 min',disciplines:'Indoor climbing / bouldering'},

 {name:'Springs Climbing Center',address:'4642 Northpark Dr, Colorado Springs, CO 80918',city:'Colorado Springs, CO',url:'https://springsclimbingcenter.com/',minutes:15,drive:'10–25 min',disciplines:'Bouldering / auto belay'},
 {name:'Gripstone Climbing & Fitness',address:'6220 Tutt Blvd, Colorado Springs, CO 80923',city:'Colorado Springs, CO',url:'https://gripstonecs.com/facility/',minutes:20,drive:'15–30 min',disciplines:'Bouldering / ropes / 15 m (49.2 ft) speed wall',note:'Confirm current speed-wall availability with the gym.'},
 {name:'CityROCK North',address:'11541 Ent Parkway, Colorado Springs, CO 80921',city:'Colorado Springs, CO',url:'https://climbingbusinessjournal.com/colorado-springs-gym-breaks-ground-on-second-location-plans-summer-2027-opening/',minutes:25,drive:'20–35 min',disciplines:'Planned bouldering / auto belay / top rope / lead',pending:true,note:'Target opening: summer 2027 (subject to change; no exact opening date announced). CityROCK announced its groundbreaking in April 2026, and Climbing Business Journal reported a late-summer 2027 target in its interview with the founder. 32,500 sq ft facility, with walls up to 16.8 m (55 ft), separate youth/family and adult climbing areas, training boards, fitness, and yoga. Not open; competitions have not been announced.'},
 {name:'CityROCK',displayName:'CityROCK Downtown',address:'21 N Nevada Ave, Colorado Springs, CO 80903',city:'Colorado Springs, CO',url:'https://climbcityrock.com/events',minutes:10,drive:'5–15 min',disciplines:'Bouldering / auto belay / top rope / lead',note:'Current downtown gym. 15,980 sq ft of climbing surface, with rope walls up to 13.1 m (43 ft), bouldering, auto belays, youth programs, and the Aerie. Hosts Downtown Local and ASCL events.'},
 {name:'Longmont Climbing Collective',address:'155 Pinnacle St, Longmont, CO 80504',city:'Longmont, CO',url:'https://climbingcollective.co/longmont-events',minutes:120,drive:'1 hr 45 min–2 hr 15 min',disciplines:'Bouldering / ropes'},
 {name:'Loveland Climbing Collective',address:'1503 Taurus Ct, Loveland, CO 80537',city:'Loveland, CO',url:'https://climbingcollective.co/loveland-events',minutes:125,drive:'1 hr 55 min–2 hr 20 min',disciplines:'Bouldering / auto belay'},
 {name:'Greeley Climbing Collective',address:'1516 8th Ave, Greeley, CO 80631',city:'Greeley, CO',url:'https://climbingcollective.co/greeley-events',minutes:135,drive:'2 hr 05–30 min',disciplines:'Bouldering'},
 {name:'Movement Boulder',address:'2845 Valmont Rd, Boulder, CO 80301',city:'Boulder, CO',url:'https://movementgyms.com/boulder/',minutes:110,drive:'1 hr 35 min–2 hr 10 min',disciplines:'Bouldering / top rope / lead'},
 {name:'Movement Golden',address:'700 Golden Ridge Rd, Golden, CO 80401',city:'Golden, CO',url:'https://movementgyms.com/golden/',minutes:95,drive:'1 hr 20–45 min',disciplines:'Bouldering / top rope / lead'},
 {name:'Movement RiNo',address:'3201 Walnut St Suite 107, Denver, CO 80205',city:'Denver, CO',url:'https://movementgyms.com/rino/',minutes:80,drive:'1 hr 10–35 min',disciplines:'Bouldering'},
 {name:'Movement Centennial',address:'9657 E County Line Rd, Centennial, CO 80112',city:'Centennial, CO',url:'https://movementgyms.com/centennial/',minutes:65,drive:'55 min–1 hr 20 min'},
 {name:'The Spot Boulder',address:'3240 Prairie Ave, Boulder, CO 80301',city:'Boulder, CO',url:spot,minutes:110,drive:'1 hr 35 min–2 hr 10 min',disciplines:'Bouldering'},
 {name:'The Spot Denver',address:'1235 Delaware St, Denver, CO 80204',city:'Denver, CO',url:spot,minutes:80,drive:'1 hr 10–35 min',disciplines:'Bouldering'},
 {name:'The Spot Golden',address:'1391 Brickyard Rd, Golden, CO 80403',city:'Golden, CO',url:spot,minutes:95,drive:'1 hr 20–45 min',disciplines:'Bouldering'},
 {name:'The Spot Louisville',address:'1754 Dogwood St, Louisville, CO 80027',city:'Louisville, CO',url:spot,minutes:105,drive:'1 hr 35 min–2 hr',disciplines:'Bouldering / ropes'},
 {name:'The Spot Thornton',address:'9499 Washington St Suite C, Thornton, CO 80229',city:'Thornton, CO',url:spot,minutes:95,drive:'1 hr 20–45 min',disciplines:'Bouldering / ropes'}
];
export function GymDirectory({events,onGym,origin,onOrigin}:{events:Event[];onGym:(name:string)=>void;origin:Origin|null;onOrigin:(o:Origin|null)=>void}){
 const [q,setQ]=useState(''),[region,setRegion]=useState('all'),[max,setMax]=useState('all'),[radius,setRadius]=useState('all'),[only,setOnly]=useState(false),[limit,setLimit]=useState(12);
 const all=[...tracked,...events.filter(e=>!tracked.some(g=>g.name===e.venue)).reduce<Gym[]>((a,e)=>{if(!a.some(g=>g.name===e.venue))a.push({name:e.venue,address:e.address,city:e.city,url:e.source,minutes:e.minutes,drive:e.drive});return a},[])];
 const matching=all.filter(g=>(region==='all'||regionFor(g.city)===region)&&(origin?(radius==='all'||(mileage(origin,g.address,g.city)??Infinity)<=Number(radius)):(max==='all'||g.minutes<=Number(max)))&&(!only||events.some(e=>e.venue===g.name))&&[g.name,gymDisplayName(g.name),g.displayName,g.address,regionFor(g.city),g.disciplines].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>(origin?(mileage(origin,a.address,a.city)??Infinity)-(mileage(origin,b.address,b.city)??Infinity):a.minutes-b.minutes)||a.name.localeCompare(b.name));
 return <section id="gyms" className="gym-section"><div className="wrap section"><div className="section-title"><div><h2>Climbing Gyms</h2><p>Find gym locations, types of climbing, estimated travel times, and competition schedules.</p></div><MapPin size={28}/></div>
 <Suspense fallback={<section className="co-gym-map map-skeleton"><h3>Colorado Climbing Gym Map</h3><p>Loading gym map…</p></section>}><ColoradoGymMap events={events} origin={origin} onGym={onGym}/></Suspense>
 <div className="chain-guide"><h3>Commercial Gyms and Memberships</h3><p>A gym chain is a group of climbing gyms owned or operated under the same name, often in different cities. Depending on your membership, you may be able to access all locations without purchasing a separate membership. Competition registration fees are usually separate. Check each gym’s membership policy before visiting.</p><div className="chain-links">{[{name:'Movement',text:'32 open nationwide · 6 in Colorado · 1 planned',url:'https://movementgyms.com/locations/'},{name:'The Spot',text:'5 locations in Colorado',url:'https://www.thespotgym.com/locations/'},{name:'Climbing Collective',text:'3 locations in Colorado',url:'https://climbingcollective.co/first-visit'},{name:'Übergrippen',text:'2 locations in Colorado',url:'https://ugclimbing.com/'},{name:'Stone Age',text:'2 locations in New Mexico',url:'https://climbstoneage.com/locations/'},{name:'CityROCK',text:'1 open · 1 planned for summer 2027',url:'https://climbcityrock.com/'}].map(b=><a key={b.name} href={b.url} target="_blank" rel="noreferrer"><BrandLogo name={b.name}/><span><strong>{b.name}</strong><small>{b.text}</small></span><ExternalLink size={14}/></a>)}</div></div>
 <div className="gym-origin-line"><MapPin size={16}/><span>{origin?'Distance from '+origin.label:'Travel estimates from Downtown Colorado Springs'}</span><a href="#travel-location">Change Location</a>{origin&&<button onClick={()=>onOrigin(null)}>Reset</button>}</div>
 <div className="gym-controls"><label className="search-field"><Search size={17}/><input aria-label="Search gyms" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search gyms or cities"/></label><label>Region<select value={region} onChange={e=>setRegion(e.target.value)}><option value="all">All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label>{origin?<label>Distance radius<select value={radius} onChange={e=>setRadius(e.target.value)}><option value="all">Any distance</option>{[10,25,50,100,150,300,600].map(n=><option key={n} value={n}>Within {n} mi</option>)}</select></label>:<label>Approx. drive<select value={max} onChange={e=>setMax(e.target.value)}><option value="all">Any drive</option><option value="30">Up to 30 min</option><option value="60">Up to 1 hr</option><option value="120">Up to 2 hr</option><option value="180">Up to 3 hr</option></select></label>}<label className="gym-check"><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> With upcoming competitions</label></div>
 <p className="gym-results">{matching.length} {matching.length===1?'location':'locations'} · {origin?'Approx. straight-line distance between areas':'Drive time from Downtown Colorado Springs'}</p>
 <div className="gym-grid">{matching.slice(0,limit).map(g=>{const count=events.filter(e=>e.venue===g.name).length;return <article key={g.name} className={'gym-card region-'+regionColor(g.city)+(g.name==='Springs Climbing Center'?' scc-gym-card':'')}><div className="gym-card-top"><BrandLogo name={g.name}/><span className={'region-chip '+regionColor(g.city)}>{regionFor(g.city)}</span></div><h3>{gymDisplayName(g.name)}</h3><ChainInfo name={g.name}/>{g.pending&&<span className="tag qualifying">Coming soon · summer 2027</span>}<p>{g.address}</p>{g.note&&<p className="gym-note">{g.note}</p>}{/School|Academy/i.test(g.name)&&<p className="gym-note">School venue. Confirm competition access with the organizer; it may not be open to the public.</p>}<p className="gym-drive"><MapPin size={13}/> {origin?distanceLabel(origin,g.address,g.city):g.drive+' drive'}{g.disciplines?' · '+g.disciplines:''}</p>{g.name==='Springs Climbing Center'&&<div className="annual-brawn"><strong>Battle of Brawn</strong><p>Annual fall bouldering competition, generally late October through November, with a Citizens competition and an Open (Pro) competition.</p><span>Last held: Fri–Sat, Nov 6–7, 2026</span><a href="https://springsclimbingcenter.com/battleofbrawn" target="_blank" rel="noreferrer">Event Details &amp; Results <ExternalLink size={14}/></a><a href="#battle-of-brawn">2026 PDFs &amp; Finals Replay</a></div>}<div className="gym-card-links">{count?<button onClick={()=>onGym(g.name)} className="outline"><CalendarDays size={15}/> {count} upcoming {count===1?'comp':'comps'}</button>:<span className="no-posted">{g.pending?'Not open yet':g.name==='Springs Climbing Center'?'2027 dates not announced':'No upcoming competition confirmed'}</span>}<a href={directions(g.address,origin)} target="_blank" rel="noreferrer">Directions <ExternalLink size={13}/></a></div><GymWebLinks name={g.name} eventUrl={g.url} pending={g.pending} events={allEvents.filter(e=>e.venue===g.name)}/></article>})}</div>
 {matching.length>limit&&<button className="outline load-more" onClick={()=>setLimit(n=>n+12)}>Show more gyms ({matching.length-limit})</button>}
 {matching.length===0&&<p className="no-events">No locations match. Try widening your filters.</p>}
 </div></section>
}
