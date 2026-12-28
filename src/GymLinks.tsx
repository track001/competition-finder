import {Globe,Instagram,Facebook,Link2,CalendarDays,ExternalLink} from 'lucide-react';

import {venueType,venueLabel} from './VenueTypes';
import type {Event} from './events';
type Site={website:string;calendar?:string;calendarLabel?:string;instagram?:string;facebook?:string;social?:string;shared?:boolean};
const ig=(handle:string)=>'https://www.instagram.com/'+handle+'/';
const fb=(handle:string)=>'https://www.facebook.com/'+handle+'/';
const locations:Record<string,Site>={
 "Rifle Climbing Center":{"website": "https://www.rifleclimbingcenter.com/", "calendar": "https://www.rifleclimbingcenter.com/calendar", "instagram": "https://www.instagram.com/rifleclimbingcenter/", "facebook": "https://www.facebook.com/profile.php?id=61567043066095", "social": "https://linktr.ee/rifleclimbingcenter"},
 "Ouray Adventure Center":{"website": "https://www.ourayadventurecenter.com/", "instagram": "https://www.instagram.com/ourayadventurecenter/"},
 "Fort Lewis College Student Life Center":{"website": "https://www.fortlewis.edu/life-at-flc/sports-recreation/outdoor-pursuits/gear-facilities/climbing-wall", "instagram": "https://www.instagram.com/fortlewiscollege/", "facebook": "https://www.facebook.com/FortLewis"},
 "Glenwood Springs Community Center":{"website": "https://www.glenwoodrec.com/176/Bouldering-Wall"},
 "Cortez Recreation Center":{"website": "https://www.cortezco.gov/987/Facilities-and-Reservations"},
 "Red Brick Recreation Center":{"website": "https://www.aspenrecreation.com/red-brick-recreation-center/climbing-wall", "facebook": "https://www.facebook.com/AspenParksandRec/"},
 "Aspen Recreation Center":{"website": "https://www.aspenrecreation.com/aspen-recreation-center/climbing-tower", "facebook": "https://www.facebook.com/AspenParksandRec/"},
 "Snowmass Village Recreation Center":{"website": "https://www.snowmassrecreation.com/facilities/facility/details/Climbing-Wall-9"},
 "The Campus":{"website": "https://www.thecampusclimbingandtraining.com/", "instagram": "https://www.instagram.com/the_campus_boulder/"},
 "Ritt Kellogg Climbing Gym":{website:"https://www.coloradocollege.edu/offices/outdooreducation/facilities/ritt-kellogg-climbing-gym/"},
 "UCCS SOLE Climbing Wall":{"website": "https://campusrec.uccs.edu/sole/climbing-wall"},
 "Colorado School of Mines Student Recreation Center":{"website": "https://minesathletics.com/sports/2016/7/10/outdoor-recreation-climbing-wall", "instagram": "https://www.instagram.com/minesrecsports/"},

 'The Lab':{website:'https://www.thelabclimbing.com/',instagram:'https://www.instagram.com/climbthelab/'},
 'Durango Recreation Center':{website:'https://www.durangoco.gov/523/Climbing-Wall',social:'https://www.durangoco.gov/79/Social-Media'},
 'Carbondale Recreation and Community Center':{website:'https://www.carbondalerec.com/recreation-center/climbing-wall/'},

 'Estes Park Rock Climbing':{website:'https://estesparkrockclimbing.com/',instagram:'https://instagram.com/estesparkrock',facebook:'https://facebook.com/estesparkrockclimbing'},
 'Montrose Recreation District':{website:'https://www.montroserec.com/climbing-wall',instagram:'https://www.instagram.com/montroserec/',facebook:'https://www.facebook.com/montrose.recreationdistrict'},
 'Salida Boulders':{website:'https://www.salidaboulders.com/',instagram:'https://www.instagram.com/salidaboulders'},
 'Springs Climbing Center':{website:'https://springsclimbingcenter.com/',calendar:'https://springsclimbingcenter.com/battleofbrawn',calendarLabel:'Battle of Brawn',instagram:ig('springsclimbingcenter'),facebook:fb('springsclimbingcenter'),social:'https://linktr.ee/SpringsClimbingCenter'},
 'Grand Valley Climbing Gym':{website:'https://www.grandvalleyclimbing.com/',instagram:'https://www.instagram.com/grandvalleyclimbinggym/'},
 'Gravity Lab':{website:'https://www.gravitylabclimbing.com/',instagram:'https://www.instagram.com/gravitylabclimbing/',facebook:'https://www.facebook.com/Gravity-Lab-111316811353647'},
 'Estes Park Mountain Shop':{website:'https://www.estesparkmountainshop.com/indoor-climbing-gym',instagram:'https://www.instagram.com/estesparkmountainshop/',facebook:'https://www.facebook.com/EstesParkMountainShop'},
 'Grip Bouldering':{website:'https://www.gripbouldering.com/',calendar:'https://www.gripbouldering.com/triple-crown-1',calendarLabel:'Triple Crown',instagram:'https://www.instagram.com/gripbouldering/',facebook:'https://www.facebook.com/gripbouldering/'},
 'Steamboat Climbing Collective':{website:'https://steamboatclimbingcollective.com/',instagram:'https://www.instagram.com/steamboatclimbingcollective/',facebook:'https://www.facebook.com/steamboatclimbingcollective'},
 'Boulder Rock Club':{website:'https://boulderrockclub.com/',calendar:'https://boulderrockclub.com/brc-competitions/',social:'https://linktr.ee/boulderrockclub'},
 'Montrose High School':{website:'https://mhs.mcsd.org/'},
 'Ridgway Secondary School':{website:'https://www.ridgway.k12.co.us/',instagram:'https://www.instagram.com/ridgwayschooldistrictr2/',facebook:'https://www.facebook.com/RidgwaySchoolDistrict'},
 'Western Colorado University':{website:'https://western.edu/campus-life/campus-recreation/mountaineer-field-house/',instagram:'https://www.instagram.com/westerncoloradouniversity/',facebook:'https://www.facebook.com/WesternColoradoUniversity'},
 'Gripstone':{website:'https://gripstonecs.com/',instagram:ig('gripstonecs')},
 'CityROCK':{website:'https://climbcityrock.com/',calendar:'https://climbcityrock.com/events',instagram:ig('climbcityrock'),facebook:fb('climbcityrock'),shared:true},
 'Fountain Valley School':{website:'https://www.fvs.edu/',instagram:ig('fountainvalleyschool'),facebook:fb('fountainvalleyschool')},
 'Colorado Academy':{website:'https://www.coloradoacademy.org/',instagram:ig('coloradoacademy'),facebook:fb('colorado.academy'),social:'https://www.coloradoacademy.org/media-publications'},
 'The Spot':{website:'https://www.thespotgym.com/',calendar:'https://www.thespotgym.com/events/competitions/',instagram:ig('thespotgym'),social:'https://linktr.ee/thespotgym',shared:true},
 'Climbing Collective':{website:'https://climbingcollective.co/',instagram:ig('climbingcollective'),social:'https://linktr.biz/climbingcollective',shared:true},
 'Movement':{website:'https://movementgyms.com/colorado/',instagram:ig('movementgymscolorado'),social:'https://linktr.ee/movementgymscolorado',shared:true},
 'Übergrippen Castle Rock':{website:'https://ugclimbing.com/castle-rock/hours-location/',calendar:'https://portal.ugclimbing.com/castle-rock',calendarLabel:'Gym Programs & Events',instagram:ig('ubergrippen.cr'),social:'https://linktr.ee/ugclimbing.cr'},
 'Übergrippen Denver':{website:'https://ugclimbing.com/denver/',calendar:'https://ugclimbing.com/denver/youth-climbing-league/',calendarLabel:'Youth League',instagram:ig('ubergrippen')},
 'ABC Kids Climbing':{website:'https://www.abckidsboulder.com/',calendar:'https://www.abckidsboulder.com/boulder-events',instagram:ig('abckidsclimbing')},
 'Eagle Climbing':{website:'https://eagleclimbing.com/',calendar:'https://eagleclimbing.com/competitions/',instagram:ig('eagleclimbing'),facebook:fb('eagleclimbing')},
 'Threshold':{website:'https://www.thresholdclimbing.com/',instagram:ig('thresholdclimbinggym'),facebook:fb('ThresholdClimbing'),social:'https://linktr.ee/thresholdclimbing'},
 'Climb Tulsa':{website:'https://climbtulsa.com/',instagram:ig('climbtulsa'),social:'https://linktr.ee/climbtulsa'},
 'Whetstone':{website:'https://whetstoneclimbing.com/',instagram:ig('climbwhetstone')},
 'Ascent Studio':{website:'https://ascentstudio.com/',calendar:'https://portal.ascentstudio.com/fortcollins/n/club-calendar',instagram:ig('ascentstudio')},
 'G1 Climbing':{website:'https://g1climbing.com/',calendar:'https://g1climbing.com/events/',instagram:ig('g1climbing')},
 'Stone Age':{website:'https://climbstoneage.com/locations/',instagram:ig('stoneagegym'),shared:true}
};
const movement=['Baker','Boulder','Centennial','Englewood','Golden','RiNo'];
const chains=[
 {brand:'Übergrippen',branches:['Castle Rock','Denver'],scope:'',url:'https://ugclimbing.com/'},
 {brand:'The Spot',branches:['Boulder','Denver','Golden','Louisville','Thornton'],scope:'',url:'https://www.thespotgym.com/'},
 {brand:'Climbing Collective',branches:['Greeley','Longmont','Loveland'],scope:'',url:'https://climbingcollective.co/'},
 {brand:'Movement',branches:movement,scope:'Colorado',url:'https://movementgyms.com/locations/'},
 {brand:'Stone Age Climbing Gym',branches:['North','Midtown'],scope:'',url:'https://climbstoneage.com/locations/'},
 {brand:'CityROCK',branches:['Downtown','North'],scope:'',url:'https://climbcityrock.com/'}
];
function branchName(name:string){
 if(name==='CityROCK')return 'Downtown';
 const c=chains.find(c=>name.includes(c.brand)&&!(c.brand==='Climbing Collective'&&name.startsWith('Steamboat')));if(!c)return '';
 return c.branches.find(b=>name===c.brand+' '+b||name===b+' '+c.brand)||'';
}
export function gymDisplayName(name:string){const c=chains.find(c=>name.includes(c.brand)&&!(c.brand==='Climbing Collective'&&name.startsWith('Steamboat')));const branch=branchName(name);return c&&branch?c.brand+' - '+branch:name}
export function ChainInfo({name}:{name:string}){
 const c=chains.find(c=>name.includes(c.brand)&&!(c.brand==='Climbing Collective'&&name.startsWith('Steamboat')));const branch=branchName(name);
 if(!c)return <p className="chain-info">{venueType(name)==='commercial'?'Independent gym':venueLabel[venueType(name)]}</p>;
 if(!branch)return <p className="chain-info">Chain · {c.branches.length} locations{c.scope?' in '+c.scope:''} · <a href={c.url} target="_blank" rel="noreferrer">View all locations</a></p>;
 const others=c.branches.filter(b=>b!==branch);
 const isCity=c.brand==='CityROCK';
 const count=others.length;
 const label=isCity&&branch==='Downtown'?'1 planned additional location':count+' other '+(c.scope?c.scope+' ':'')+'location'+(count===1?'':'s');
 return <div className="chain-info"><strong>{isCity?'1 open · 1 planned':c.brand==='Movement'?'Chain · 32 open nationwide':'Chain · '+c.branches.length+' locations'} · {label}</strong>{c.brand==='Movement'&&<small className="chain-count-note">6 Colorado locations; 1 more planned in Oregon for 2027.</small>}<ul>{others.map(b=><li key={b}>{c.brand+' - '+b+(isCity&&b==='North'?' (planned summer 2027)':'')}</li>)}</ul><a href={c.url} target="_blank" rel="noreferrer">{c.brand==='Movement'?'All Movement locations':c.scope?'All '+c.scope+' locations':'Location information'}</a></div>
}
// Host-owned calendars are deliberately independent of competition organizer sources.
function organizerLink(url:string){
 if(url.includes('climbtheleague.org/'))return {label:'ASCL · '+(url.includes('denver-southeast')?'Denver Southeast':url.includes('denver-northwest')?'Denver Northwest':url.includes('northern-colorado')?'Northern Colorado':url.includes('southern-colorado')?'Southern Colorado':url.includes('western-slope')?'Western Slope':'League Schedule'),type:'ascl'};
 if(url.includes('usaclimbing.org/')||url.includes('8a.nu/competitions/'))return {label:url.includes('region-41')?'USA Climbing · Region 41':url.includes('region-42')?'USA Climbing · Region 42':url.includes('8a.nu')?'USA Climbing · Event Listing':'USA Climbing · Schedule',type:'usac'};
 if(url.includes('usaiceclimbing.org/'))return {label:'USA Ice Climbing · Event Listing',type:'ice'};
 return null;
}
function resolveSite(name:string){
 const key=Object.keys(locations).find(k=>name.includes(k));
 const site:Site=key?locations[key]:{website:''};
 const branch=branchName(name);
 const website=key==='Movement'&&branch?'https://movementgyms.com/'+branch.toLowerCase()+'/':key==='Climbing Collective'&&branch?'https://climbingcollective.co/'+branch.toLowerCase():site.website;
 const calendar=key==='Movement'&&branch?website+'calendar/events/':key==='Climbing Collective'&&branch?'https://climbingcollective.co/'+branch.toLowerCase()+'-events':site.calendar;
 return {site,website,calendar};
}
export function VenueQuickLinks({name,eventUrl}:{name:string;eventUrl:string}){
 const {site,website}=resolveSite(name);
 return <div className="venue-quick-links" aria-label={'Links for '+gymDisplayName(name)}>
 {website&&<a className="typed-link website-link" href={website} target="_blank" rel="noreferrer"><Globe size={15}/> { /School|Academy/i.test(name)?'School Website':'Gym Website'}</a>}
 {site.instagram&&<a className="typed-link instagram-link" href={site.instagram} target="_blank" rel="noreferrer" title={site.shared?'Chain Instagram':'Instagram'}><Instagram size={15}/> Instagram</a>}
 {site.facebook&&<a className="typed-link facebook-link" href={site.facebook} target="_blank" rel="noreferrer"><Facebook size={15}/> Facebook</a>}
 {site.social&&<a className="typed-link social-link" href={site.social} target="_blank" rel="noreferrer"><Link2 size={15}/> Social Links</a>}
 <a className="typed-link schedule-link" href={eventUrl} target="_blank" rel="noreferrer"><CalendarDays size={15}/> Event Details</a>
 </div>;
}
export function GymWebLinks({name,eventUrl,pending=false,events=[]}:{name:string;eventUrl:string;pending?:boolean;events?:Event[]}){
 const {site,website,calendar:hostCalendar}=resolveSite(name);
 const calendar=pending?undefined:hostCalendar;
 const external=[...new Set([eventUrl,...events.flatMap(e=>[e.source,e.extraSource||''])])].map(url=>({url,organizer:organizerLink(url)})).filter(x=>x.organizer);
 // Keep separate listings when a venue hosts events for more than one organizer.
 const refs=external.filter((x,i,a)=>a.findIndex(y=>y.url===x.url)===i);
 return <div className="gym-link-area"><div className="gym-web-links">
 {website&&<a className="website-link" href={website} target="_blank" rel="noreferrer"><Globe size={16}/> Website</a>}
 {calendar&&<a className="schedule-link" href={calendar} target="_blank" rel="noreferrer"><CalendarDays size={16}/> {site.calendarLabel||'Gym Calendar'}</a>}
 {site.instagram&&<a href={site.instagram} className="instagram-link" target="_blank" rel="noreferrer" title={site.shared?'Chain Instagram':'Instagram'}><Instagram size={16}/> Instagram</a>}
 {site.facebook&&<a href={site.facebook} className="facebook-link" target="_blank" rel="noreferrer"><Facebook size={16}/> Facebook</a>}
 {site.social&&<a className="social-link" href={site.social} target="_blank" rel="noreferrer"><Link2 size={16}/> Social Links</a>}
 {pending&&<a className="info-link" href={eventUrl} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Opening Report</a>}
 </div>
 {!calendar&&!pending&&<p className="gym-calendar-note">No separate gym calendar verified. Check the gym website or social pages.</p>}
 {refs.length>0&&<details className="organizer-sources"><summary>Competition Organizer Schedules <span>{refs.length}</span></summary><p>External listings from competition organizers, not the gym's calendar.</p>{refs.map(({url,organizer})=><a key={url} className={'organizer-link '+organizer!.type} href={url} target="_blank" rel="noreferrer"><CalendarDays size={15}/> {organizer!.label}<ExternalLink size={13}/></a>)}</details>}
 </div>
}

// Map cards share the same verified host/social information as venue cards.
export function GymMapLinks({name,sourceUrl,kind,compact=false}:{name:string;sourceUrl:string;kind:'calendar'|'website'|'competition'|'planned';compact?:boolean}){
 const {site,website,calendar}=resolveSite(name);
 const home=website||(kind==='website'||kind==='planned'?sourceUrl:undefined);
 const event=kind==='calendar'||kind==='competition'?(calendar||sourceUrl):undefined;
 return <div className={'map-gym-links '+(compact?'compact':'')} aria-label={'Official links for '+gymDisplayName(name)}>
 {home&&<a className="website-link" href={home} target="_blank" rel="noreferrer"><Globe size={15}/> Website</a>}
 {event&&event!==home&&<a className="schedule-link" href={event} target="_blank" rel="noreferrer"><CalendarDays size={15}/> {kind==='competition'?'Competition Page':'Event Calendar'}</a>}
 {site.instagram&&<a className="instagram-link" href={site.instagram} target="_blank" rel="noreferrer" title={site.shared?'Shared chain Instagram':'Instagram'}><Instagram size={15}/> Instagram</a>}
 {site.facebook&&<a className="facebook-link" href={site.facebook} target="_blank" rel="noreferrer" title={site.shared?'Shared chain Facebook':'Facebook'}><Facebook size={15}/> Facebook</a>}
 {site.social&&<a className="social-link" href={site.social} target="_blank" rel="noreferrer"><Link2 size={15}/> Social Links</a>}
 {!compact&&!site.instagram&&!site.facebook&&!site.social&&<small>No official social page verified.</small>}
 </div>
}
