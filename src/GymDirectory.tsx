import {useState} from 'react';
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
 if(/Eagle/i.test(city))return 'Other Colorado';
 return 'Denver metro';
}
export const regionColor=(city:string)=>['cos','denver','north','mountain','away'][regions.indexOf(regionFor(city))];
const brands:Record<string,{logo:string;dark?:boolean}> = {
 'USA Climbing':{logo:'https://usaclimbing.org/wp-content/uploads/2021/05/usa-climbing-logo.svg',dark:true},
 'ASCL':{logo:'https://i0.wp.com/climbtheleague.org/wp-content/uploads/2024/06/ASCLCrest-V2-715x850-2.png?fit=715%2C850&ssl=1'},
 'Climbing Collective':{logo:'https://images.squarespace-cdn.com/content/v1/6439be47decc65220d21ac84/884e9914-d1ee-43e1-a8dc-5b3f21be8e47/Wide_Wite_SM.png?format=1500w',dark:true},
 'The Spot':{logo:'https://www.thespotgym.com/wp-content/uploads/2024/11/The-Spot-logo-small.png'},
 'Springs Climbing Center':{logo:'./logos/scc-red.jpg'},
 'CityROCK':{logo:'https://framerusercontent.com/images/347qzRYxktr2UAhJtuPAEnFDLjQ.png?height=4571&scale-down-to=4096&width=7559'},
 'Gripstone':{logo:'https://climbingbusinessjournal.com/wp-content/uploads/2024/12/az-gripstone.png'},
 'Movement':{logo:'https://climbingbusinessjournal.com/wp-content/uploads/2024/10/movement-1.png'},
 'Fountain Valley School':{logo:'https://resources.finalsite.net/images/f_auto%2Cq_auto/v1720466907/fvsedu/nrrfsksq189dsx92rgx7/NoPhoto.jpg'},
 'ABC Kids Climbing':{logo:'https://images.squarespace-cdn.com/content/v1/6866ddeacd63676ae0fb4767/c83888ce-8f99-4587-8ae0-6bf12771ad27/ABC+Kids+logo.png?format=1500w'},
 'Eagle Climbing':{logo:'https://eagleclimbing.com/wp-content/uploads/2018/04/EAGLE_3_8-e1522619402304.jpg'},
 'Threshold':{logo:'https://images.squarespace-cdn.com/content/v1/62d1a0b1ddfaf56e9e4380f3/112b17b1-976d-4ba1-be9e-79523e9208b0/Threshold-logo_2023_white.png?format=1500w',dark:true},
 'USA Ice Climbing':{logo:'https://www.usaiceclimbing.org/logos/svg/USAIceClimbing_FullColor.svg'},
 'Climb Tulsa':{logo:'https://ugc.production.linktr.ee/a7a87d7f-909a-4973-8788-a48bc8e864e8_18160805-278024075990437-2586129873416224768-a.jpeg?io=true&size=avatar-v3_0',dark:true},
 'Colorado Academy':{logo:'https://www.acischools.org/_cache/files/f/6/f69d10d0-a097-4acf-b431-12daaec0bba2/FE77BA31F894B6BE89C9E61333E5F33A.colorado-academy.png'},
 'Whetstone':{logo:'https://climbingbusinessjournal.com/wp-content/uploads/2024/10/co-whetstone.png'},
 'Ascent Studio':{logo:'https://climbingbusinessjournal.com/wp-content/uploads/2024/10/co-ascent-studio.png'},
 'G1 Climbing':{logo:'https://climbingbusinessjournal.com/wp-content/uploads/2024/12/co-g1.png'},
 'Stone Age':{logo:'https://assets.simpleviewinc.com/simpleview/image/upload/c_limit%2Cq_75%2Cw_1200/v1/crm/albuquerque/Stone-Age-1010_be0d0114-5056-a36a-0970bfcde2a5858b.jpg'},
 'Übergrippen':{logo:'https://ugclimbing.com/denver/wp-content/uploads/sites/2/2021/03/Ubergrippen-logo-x1-denver.png'}
};
export function BrandLogo({name,small=false}:{name:string;small?:boolean}){const key=Object.keys(brands).find(k=>name.includes(k));const [failed,setFailed]=useState(false);if(!key||failed)return null;const b=brands[key];return <span className={'source-logo '+(b.dark?'dark-logo ':'')+(small?'mini-logo':'')}><img src={b.logo} alt={key+' logo'} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/></span>}
type Gym={name:string;displayName?:string;address:string;city:string;url:string;minutes:number;drive:string;brand?:string;disciplines?:string;note?:string;pending?:boolean};
const spot='https://www.thespotgym.com/events/competitions/';
const tracked:Gym[]=[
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
 <div className="chain-guide"><h3>Commercial Gyms and Memberships</h3><p>A gym chain is a group of climbing gyms owned or operated under the same name, often in different cities. Depending on your membership, you may be able to access all locations without purchasing a separate membership. Competition registration fees are usually separate. Check each gym’s membership policy before visiting.</p><div className="chain-links">{[{name:'Movement',text:'32 open nationwide · 6 in Colorado · 1 planned',url:'https://movementgyms.com/locations/'},{name:'The Spot',text:'5 locations in Colorado',url:'https://www.thespotgym.com/locations/'},{name:'Climbing Collective',text:'3 locations in Colorado',url:'https://climbingcollective.co/first-visit'},{name:'Übergrippen',text:'2 locations in Colorado',url:'https://ugclimbing.com/'},{name:'Stone Age',text:'2 locations in New Mexico',url:'https://climbstoneage.com/locations/'},{name:'CityROCK',text:'1 open · 1 planned for summer 2027',url:'https://climbcityrock.com/'}].map(b=><a key={b.name} href={b.url} target="_blank" rel="noreferrer"><BrandLogo name={b.name}/><span><strong>{b.name}</strong><small>{b.text}</small></span><ExternalLink size={14}/></a>)}</div></div>
 <div className="gym-origin-line"><MapPin size={16}/><span>{origin?'Distance from '+origin.label:'Travel estimates from Downtown Colorado Springs'}</span><a href="#travel-location">Change Location</a>{origin&&<button onClick={()=>onOrigin(null)}>Reset</button>}</div>
 <div className="gym-controls"><label className="search-field"><Search size={17}/><input aria-label="Search gyms" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search gyms or cities"/></label><label>Region<select value={region} onChange={e=>setRegion(e.target.value)}><option value="all">All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label>{origin?<label>Distance radius<select value={radius} onChange={e=>setRadius(e.target.value)}><option value="all">Any distance</option>{[10,25,50,100,150,300,600].map(n=><option key={n} value={n}>Within {n} mi</option>)}</select></label>:<label>Approx. drive<select value={max} onChange={e=>setMax(e.target.value)}><option value="all">Any drive</option><option value="30">Up to 30 min</option><option value="60">Up to 1 hr</option><option value="120">Up to 2 hr</option><option value="180">Up to 3 hr</option></select></label>}<label className="gym-check"><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> With upcoming competitions</label></div>
 <p className="gym-results">{matching.length} {matching.length===1?'location':'locations'} · {origin?'Approx. straight-line distance between areas':'Drive time from Downtown Colorado Springs'}</p>
 <div className="gym-grid">{matching.slice(0,limit).map(g=>{const count=events.filter(e=>e.venue===g.name).length;return <article key={g.name} className={'gym-card region-'+regionColor(g.city)}><div className="gym-card-top"><BrandLogo name={g.name}/><span className={'region-chip '+regionColor(g.city)}>{regionFor(g.city)}</span></div><h3>{gymDisplayName(g.name)}</h3><ChainInfo name={g.name}/>{g.pending&&<span className="tag qualifying">Coming soon · summer 2027</span>}<p>{g.address}</p>{g.note&&<p className="gym-note">{g.note}</p>}{/School|Academy/i.test(g.name)&&<p className="gym-note">School venue. Confirm competition access with the organizer; it may not be open to the public.</p>}<p className="gym-drive"><MapPin size={13}/> {origin?distanceLabel(origin,g.address,g.city):g.drive+' drive'}{g.disciplines?' · '+g.disciplines:''}</p><div className="gym-card-links">{count?<button onClick={()=>onGym(g.name)} className="outline"><CalendarDays size={15}/> {count} upcoming {count===1?'comp':'comps'}</button>:<span className="no-posted">{g.pending?'Not open yet':'No upcoming competition confirmed'}</span>}<a href={directions(g.address,origin)} target="_blank" rel="noreferrer">Directions <ExternalLink size={13}/></a></div><GymWebLinks name={g.name} eventUrl={g.url} pending={g.pending} events={allEvents.filter(e=>e.venue===g.name)}/></article>})}</div>
 {matching.length>limit&&<button className="outline load-more" onClick={()=>setLimit(n=>n+12)}>Show more gyms ({matching.length-limit})</button>}
 {matching.length===0&&<p className="no-events">No locations match. Try widening your filters.</p>}
 </div></section>
}
