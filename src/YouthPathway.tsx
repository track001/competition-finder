import {useState} from 'react';
import {ChevronLeft,ChevronRight,ExternalLink,MapPin,CalendarDays,Medal,Mountain,Trophy,Timer,CheckCircle2} from 'lucide-react';

export const regionHome='https://usaclimbing.org/compete/regions/';
const rulebook='https://usaclimbing.org/wp-content/uploads/2026/09/USA_Climbing_Rulebook_2026-2027.20260901.pdf';
const policy='https://usaclimbing.org/wp-content/uploads/2026/03/USA_Climbing_Event_Registration_Policy.20260228.pdf';
const guide='https://docs.google.com/document/d/e/2PACX-1vQFEFR932pYcE6EusjoHUjlMKCxerAKICOnmK-Eh8uWMGUbgOhfYpMdlbcD4jBwmjUKlgE2B6OoXYnt/pub';
const uploads='https://usaclimbing.org/wp-content/uploads/';
const maps=[
 '2023/01/Youth-Regions-and-Divisions.png',
 '2022/01/Youth-Division-1-1.png','2022/01/Youth-Division-2-1.png','2022/01/Youth-Division-3-1.png','2023/01/Youth-Division-4.png','2023/01/Youth-Division-5.png','2022/01/Youth-Division-6-1.png','2022/01/Youth-Division-7-1.png','2022/01/Youth-Division-8-1.png','2022/01/Youth-Division-9-1.png'
];
const divisions=[
 ['Washington and northwestern Idaho','Oregon, southern Washington, and Alaska'],
 ['Northern California and northern Nevada','Most of Idaho, Montana, northern Utah, and Wyoming'],
 ['Parts of Southern California, southern Nevada, southern Utah, and Hawaii','Other parts of Southern California and Arizona'],
 ['Southern Colorado, most of Kansas, New Mexico, Oklahoma, and the Texas Panhandle','Northern Colorado'],
 ['Most of Texas and Louisiana','Arkansas, southern Illinois and Indiana, Kentucky, northern Louisiana, Missouri, and Tennessee'],
 ['Northern Illinois, Iowa, Minnesota, Nebraska, the Dakotas, and Wisconsin','Northern Indiana, Michigan, Ohio, western Pennsylvania, and West Virginia'],
 ['Alabama, Florida, Georgia, and southern Mississippi','North and South Carolina'],
 ['Maryland and Virginia','Delaware, New Jersey, eastern Pennsylvania, and western New York'],
 ['Connecticut, western Massachusetts, Rhode Island, and eastern New York','Maine, eastern Massachusetts, Vermont, and New Hampshire']
];
export function RegionMap(){
 const [division,setDivision]=useState(4);const [region,setRegion]=useState<number|null>(41);const [mapError,setMapError]=useState(false);
 function choose(d:number){setDivision(d);setRegion(d===4?41:null);setMapError(false)}
 return <div className="region-explorer">
  <div className="home-region"><MapPin size={25}/><div><strong>Team SCC · Region 41</strong><span>Division 4 · Southern Colorado</span></div><button onClick={()=>choose(4)}>Show Team SCC</button></div>
  <div className="region-map-controls"><button className="map-arrow" onClick={()=>choose((division+9)%10)} aria-label="Previous division"><ChevronLeft size={21}/></button><label><span>Explore USA Climbing Divisions</span><select value={division} onChange={e=>choose(Number(e.target.value))}><option value={0}>All 9 Divisions</option>{divisions.map((_,i)=><option key={i} value={i+1}>Division {i+1}{i===3?' (Team SCC)':''}</option>)}</select></label><button className="map-arrow" onClick={()=>choose((division+1)%10)} aria-label="Next division"><ChevronRight size={21}/></button></div>
  <div className="division-tabs" role="group" aria-label="Select a division">{Array.from({length:10},(_,i)=><button key={i} onClick={()=>choose(i)} aria-pressed={i===division} className={(i===division?'selected ':'')+(i===4?'home-division':'')}>{i===0?'All':i===4?'4 · SCC':i}</button>)}</div>
  <div className="official-map"><a href={uploads+maps[division]} target="_blank" rel="noreferrer" aria-label="Open full-size official map">{!mapError?<img key={division} src={uploads+maps[division]} alt={division===0?'Official USA Climbing map of all youth regions and divisions':`Official USA Climbing map highlighting Division ${division}, Regions ${division*10+1} and ${division*10+2}`} onError={()=>setMapError(true)} loading="lazy"/>:<div className="map-unavailable">Map image unavailable. Open the official map below.</div>}</a></div>
  <div className="map-caption"><span>Map: USA Climbing · Select a division or open the full-size map.</span><a href={regionHome} target="_blank" rel="noreferrer">Official Region Map <ExternalLink size={13}/></a></div>
  {division>0&&<div className="region-pair">{divisions[division-1].map((area,i)=>{const r=division*10+i+1;return <div key={r} className={'region-select '+(r===region?'selected ':'')+(r===41?'team-region':'')}><button onClick={()=>setRegion(r)} aria-pressed={r===region}><strong>Region {r}{r===41?' · Team SCC':''}</strong><small>{area}</small></button><a href={'https://usaclimbing.org/compete/region-'+r+'/'} target="_blank" rel="noreferrer">Official Event Schedule <ExternalLink size={13}/></a></div>})}</div>}
  {division===0&&<p className="map-help">Choose a numbered division to see its two regions and official event calendars.</p>}
  {region!==null&&division===4&&<p className="map-help">{region===41?'Region 41 is SCC’s home region. Athletes assigned to Region 41 attend their own Regional Championship here.':'Region 42 is SCC’s neighboring region in Division 4. Eligible Region 41 athletes may participate in its boulder and lead/top-rope qualification events.'}</p>}
  <p className="map-help">Your membership region may differ from the gym’s region. Check your individual membership before registration. See the official region pages for current boundaries, especially if you live on a regional border.</p>
 </div>
}

const steps=[
 {title:'Qualification Events (QEs)',icon:CalendarDays,desc:'Local competitions within your membership division. Finish in your age category’s top 80 to earn ranking points. In each discipline, your best two results count; you can be ranked with just one event.'},
 {title:'Regional Championship',icon:Medal,desc:'Your membership region’s championship. Earn an invitation through the regional season ranking in that discipline, or qualify through an applicable exception. Register during the invitation window.'},
 {title:'Divisional Championship',icon:Mountain,desc:'Athletes who advance from both regions in the same division compete together. A qualification round narrows the field for finals; final-round results determine national advancement.'},
 {title:'National Championship',icon:Trophy,desc:'Eligible advancing athletes from all nine divisions compete for the national title. Boulder and lead/top rope have qualification, semifinal, and final quotas in eligible youth categories.'}
];
export function YouthPathway(){
 const [age,setAge]=useState('u15');
 const quota=age==='u11'?['20','Not offered','Not offered','Not offered']:age==='u13'?['26','13 per region (26 total)','13','Not offered']:['32','16 per region (32 total)','16','7 per division (63 total)'];
 return <div className="youth-pathway"><h3>Why Regions and Divisions Exist</h3><p>USA Climbing groups the youth circuit into 18 regions across 9 divisions so athletes have a local starting point, a consistent ranking group, and a manageable pathway to championships. A region is where your seasonal ranking and Regional Championship belong; your division pairs two regions so you can access more QEs without changing that home region.</p><div className="region-scenario"><CheckCircle2 size={20}/><p><strong>Example: A Team SCC athlete registered in Region 41</strong> can enter eligible boulder or lead/top-rope QEs in either 41 or 42. Those results contribute to their Region 41 ranking. They compete at Region 41 Regionals, then Division 4 Divisionals if invited. They cannot enter a different division’s boulder/rope QE or choose another region's championship simply because it is closer.</p></div>
 <h3>How to Advance: Boulder and Lead / Top Rope</h3><div className="pathway-steps">{steps.map((s,i)=><article key={s.title}><div className="pathway-icon"><s.icon size={23}/><span>{i+1}</span></div><h4>{s.title}</h4><p>{s.desc}</p></article>)}</div>
 <div className="quota-box"><h4>2026–27 Advancement Places</h4><p>Select your age category. These are the standard quotas per gender category (U11 is mixed), not guaranteed invitations or the total number of athletes who may advance.</p><div className="quota-options" role="group" aria-label="Select age category">{[['u11','U11'],['u13','U13'],['u15','U15 / U17 / U19+']].map(([value,label])=><button key={value} aria-pressed={age===value} className={age===value?'selected':''} onClick={()=>setAge(value)}>{label}</button>)}</div><dl className="quota-grid">{['Regionals from QE ranking','Divisionals qualification','Divisionals finals','Nationals qualification'].map((label,i)=><div key={label}><dt>{label}</dt><dd>{quota[i]}</dd></div>)}</dl>{age==='u15'?<p><strong>At Nationals:</strong> 24 semifinal places, then 8 final places. The oldest U19+ birth year (2008) is Extra Advancement: they advance when they tie or outperform an advancing athlete from the younger two birth years.</p>:<p>{age==='u11'?'U11 ends at the Regional Championship.':'U13 ends at the Divisional Championship.'}</p>}<p>Quota applies to eligible athletes who are not already pre-qualified; pre-qualification, Extra Advancement and ties can affect the final invitation list. Check the published ranking and qualification list before registering.</p><a href={rulebook+'#page=56'} target="_blank" rel="noreferrer">Rulebook §16.5, Table 16-3 <ExternalLink size={13}/></a></div>
 <div className="speed-path"><Timer size={25}/><div><h4>Speed Has a Different Path</h4><p>Speed does not use the same Regional/Divisional advancement ladder. Eligible U17 and U19+ athletes meet the published speed benchmark at an approved trial or event. All U15 athletes are eligible for Youth Speed Nationals; U13 does not compete there. Eligible speed trials may be entered in any region or collegiate division. Check the speed-specific guide and current eligibility list.</p></div></div>
 <div className="pathway-links"><a href={guide} target="_blank" rel="noreferrer">Youth Series Guide <ExternalLink size={13}/></a><a href="https://usac.results.info/" target="_blank" rel="noreferrer">Rankings & Registration <ExternalLink size={13}/></a><a href={regionHome} target="_blank" rel="noreferrer">2026–27 Season Resources <ExternalLink size={13}/></a><a href={policy} target="_blank" rel="noreferrer">Event Registration Policy §7.2 <ExternalLink size={13}/></a></div>
 <p className="region-reference">This is the USA Climbing youth circuit. Citizens competitions, ASCL, and independent leagues follow their own rules. Confirm changes and invitations in the official 2026–27 rulebook, regulations 15–16, and season resources. Youth Nationals is scheduled for July 24–31, 2027 in Salt Lake City, UT.</p></div>
}
