import {Globe,Instagram,Facebook,Link2,CalendarDays} from 'lucide-react';

type Site={website:string;instagram?:string;facebook?:string;social?:string;shared?:boolean};
const ig=(handle:string)=>'https://www.instagram.com/'+handle+'/';
const fb=(handle:string)=>'https://www.facebook.com/'+handle+'/';
const locations:Record<string,Site>={
 'Springs Climbing Center':{website:'https://springsclimbingcenter.com/',instagram:ig('springsclimbingcenter'),facebook:fb('springsclimbingcenter'),social:'https://linktr.ee/SpringsClimbingCenter'},
 'Gripstone':{website:'https://gripstonecs.com/',instagram:ig('gripstonecs')},
 'CityROCK':{website:'https://climbcityrock.com/',instagram:ig('climbcityrock'),shared:true},
 'Fountain Valley School':{website:'https://www.fvs.edu/',instagram:ig('fountainvalleyschool'),facebook:fb('fountainvalleyschool')},
 'Colorado Academy':{website:'https://www.coloradoacademy.org/',social:'https://www.coloradoacademy.org/media-publications'},
 'The Spot':{website:'https://www.thespotgym.com/',instagram:ig('thespotgym'),social:'https://linktr.ee/thespotgym',shared:true},
 'Climbing Collective':{website:'https://climbingcollective.co/',instagram:ig('climbingcollective'),social:'https://linktr.biz/climbingcollective',shared:true},
 'Movement':{website:'https://movementgyms.com/colorado/',instagram:ig('movementgymscolorado'),social:'https://linktr.ee/movementgymscolorado',shared:true},
 'Übergrippen Castle Rock':{website:'https://ugclimbing.com/castle-rock/hours-location/',instagram:ig('ubergrippen.cr'),social:'https://linktr.ee/ugclimbing.cr'},
 'Übergrippen Denver':{website:'https://ugclimbing.com/denver/',instagram:ig('ubergrippen')},
 'ABC Kids Climbing':{website:'https://www.abckidsboulder.com/',instagram:ig('abckidsclimbing')},
 'Eagle Climbing':{website:'https://eagleclimbing.com/',instagram:ig('eagleclimbing'),facebook:fb('eagleclimbing')},
 'Threshold':{website:'https://www.thresholdclimbing.com/',instagram:ig('thresholdclimbinggym'),facebook:fb('ThresholdClimbing'),social:'https://linktr.ee/thresholdclimbing'},
 'Climb Tulsa':{website:'https://climbtulsa.com/',instagram:ig('climbtulsa'),social:'https://linktr.ee/climbtulsa'},
 'Whetstone':{website:'https://whetstoneclimbing.com/',instagram:ig('climbwhetstone')},
 'Ascent Studio':{website:'https://ascentstudio.com/',instagram:ig('ascentstudio')},
 'G1 Climbing':{website:'https://g1climbing.com/',instagram:ig('g1climbing')},
 'Stone Age':{website:'https://climbstoneage.com/locations/',instagram:ig('stoneagegym'),shared:true}
};
const movement=['Baker','Boulder','Centennial','Englewood','Golden','RiNo'];
const chains=[
 {brand:'Übergrippen',branches:['Castle Rock','Denver'],scope:'',url:'https://ugclimbing.com/'},
 {brand:'The Spot',branches:['Boulder','Denver','Golden','Louisville','Thornton'],scope:'',url:'https://www.thespotgym.com/'},
 {brand:'Climbing Collective',branches:['Greeley','Longmont','Loveland'],scope:'',url:'https://climbingcollective.co/'},
 {brand:'Movement',branches:movement,scope:'Colorado',url:'https://movementgyms.com/colorado/'},
 {brand:'Stone Age Climbing Gym',branches:['North','Midtown'],scope:'',url:'https://climbstoneage.com/locations/'},
 {brand:'CityROCK',branches:['Downtown','North'],scope:'',url:'https://climbcityrock.com/'}
];
function branchName(name:string){
 if(name==='CityROCK')return 'Downtown';
 const c=chains.find(c=>name.includes(c.brand));if(!c)return '';
 return c.branches.find(b=>name===c.brand+' '+b||name===b+' '+c.brand)||'';
}
export function gymDisplayName(name:string){const c=chains.find(c=>name.includes(c.brand));const branch=branchName(name);return c&&branch?c.brand+' - '+branch:name}
export function ChainInfo({name}:{name:string}){
 const c=chains.find(c=>name.includes(c.brand));const branch=branchName(name);
 if(!c)return <p className="chain-info">{/School|Academy/i.test(name)?'School venue':'Independent gym'}</p>;
 if(!branch)return <p className="chain-info">Chain · <a href={c.url} target="_blank" rel="noreferrer">View all locations</a></p>;
 const others=c.branches.filter(b=>b!==branch);
 const isCity=c.brand==='CityROCK';
 const count=others.length;
 const label=isCity&&branch==='Downtown'?'1 planned additional location':count+' other '+(c.scope?c.scope+' ':'')+'location'+(count===1?'':'s');
 return <div className="chain-info"><strong>{isCity?'Planned two-location chain':'Chain'} · {label}</strong><ul>{others.map(b=><li key={b}>{c.brand+' - '+b+(isCity&&b==='North'?' (planned summer 2027)':'')}</li>)}</ul><a href={c.url} target="_blank" rel="noreferrer">{c.scope?'All '+c.scope+' locations':'Location information'}</a></div>
}
export function GymWebLinks({name,eventUrl,pending=false}:{name:string;eventUrl:string;pending?:boolean}){
 const key=Object.keys(locations).find(k=>name.includes(k));
 const site:Site=key?locations[key]:{website:eventUrl};
 const branch=branchName(name);
 const website=key==='Movement'&&branch?'https://movementgyms.com/'+branch.toLowerCase()+'/':site.website;
 return <div className="gym-web-links"><a className="website-link" href={website} target="_blank" rel="noreferrer"><Globe size={16}/> Website</a>
 {site.instagram&&<a href={site.instagram} className="instagram-link" target="_blank" rel="noreferrer" title={site.shared?'Chain Instagram':'Instagram'}><Instagram size={16}/> Instagram</a>}
 {site.facebook&&<a href={site.facebook} className="facebook-link" target="_blank" rel="noreferrer"><Facebook size={16}/> Facebook</a>}
 {site.social&&<a className="social-link" href={site.social} target="_blank" rel="noreferrer"><Link2 size={16}/> Social Links</a>}
 {website!==eventUrl&&<a className="schedule-link" href={eventUrl} target="_blank" rel="noreferrer"><CalendarDays size={16}/> {pending?'Opening Plans':'Events / Schedule'}</a>}
 </div>
}
