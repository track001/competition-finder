import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,CheckCircle2,XCircle,Play,Pause,RotateCcw,ExternalLink} from 'lucide-react';

const rulebook='https://usaclimbing.org/wp-content/uploads/2026/09/USA_Climbing_Rulebook_2026-2027.20260901.pdf';
const policies='https://usaclimbing.org/about/resources/policies/';
const ascl='https://climbtheleague.org/rules/';
const setting='https://usaclimbing.org/wp-content/uploads/2023/02/Bouldering-QE-Setting-Guidelines-working.docx.pdf';
type Point=[number,number];
type Contact={limb:'LH'|'RH'|'LF'|'RF';at:Point;note?:string;free?:boolean};
type Frame={title:string;description:string;contacts:Contact[];focus?:Point;motion?:'fall'|'reach'};
type Scene={id:string;label:string;question:string;answer:boolean;explanation:string;source:'usac'|'ascl'|'setting'|'host';section:string;frames:Frame[];start?:'four'|'two'|'match'|'single'|'sharedfeet'|'volumeall'|'holdonvolume';noZone?:boolean;boundary?:'black'|'red';volume?:'open'|'matching'|'excluded'|'offcolor';scoring?:boolean};
type Topic={title:string;intro:string;rule:string;scenes:Scene[]};
const p={a:[180,208] as Point,b:[300,205] as Point,c:[175,333] as Point,d:[310,329] as Point,e:[150,115] as Point,f:[350,125] as Point,z:[435,175] as Point,t:[315,55] as Point,other:[465,300] as Point,wall:[520,238] as Point,vol:[451,249] as Point,tnut:[492,120] as Point,air:[526,208] as Point,ground:[310,388] as Point,tape:[487,250] as Point};
const c=(limb:Contact['limb'],at:Point,note?:string,free=false):Contact=>({limb,at,note,free});
const four=[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.d)];
const moving=[c('LH',p.a),c('RH',p.f),c('LF',p.c),c('RF',p.d)];
const high=[c('LH',p.e),c('RH',p.f),c('LF',p.a),c('RF',p.b)];
const frame=(title:string,description:string,contacts:Contact[],focus?:Point,motion?:Frame['motion']):Frame=>({title,description,contacts,focus,motion});
const ready=frame('Establish','All four contacts are settled on the marked starting position.',four);
const fromHigh=frame('Climb','The athlete has established a legal start and is moving up the blue problem.',high);
const later=(title:string,description:string,contacts:Contact[],focus?:Point,motion?:Frame['motion'])=>[fromHigh,frame(title,description,contacts,focus,motion)];
const topics:Topic[]=[
 {title:'Starting Positions',intro:'Read the markings before you pull on. A controlled start comes before the first move.',rule:'Count the flashes of tape, not the number of holds. USA Climbing marks four points, even when all four are on one volume or two marks share a hold. The marks identify the starting objects, not exact finger or toe locations. At ASCL and some citizens events, only the hand start is designated; one large hold can be used by both hands and feet may be free according to the announced rules. Establish both hands and both feet off the mat before moving. Start and top tape share a color in USAC, while zone tape is different. Colors vary by organizer.',scenes:[
 {id:'four',label:'Four-point start',start:'four',question:'Would this start be accepted?',answer:true,explanation:'Each marked start contact is established before the climber initiates the first move. The number of distinct holds does not define the number of points.',source:'usac',section:'Rules 1.12 & 7.5',frames:[ready,frame('First move','Right hand leaves the starting hold only after the stable starting position.',moving,p.f)]},
 {id:'match',label:'Matched hand start',start:'match',question:'Can four start marks be spread across just three holds?',answer:true,explanation:'Yes. Two hand markings can designate one shared hold. Both hands and both feet must satisfy all four designated contacts before progressing.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('Set both hands','Two hands share the large start hold; each foot is on a separate marked foothold.',[c('LH',[219,205]),c('RH',[259,205]),c('LF',p.c),c('RF',p.d)],[238,205]),frame('Move after control','The climber moves the right hand after establishing the matched start.',[c('LH',[219,205]),c('RH',p.f),c('LF',p.c),c('RF',p.d)],p.f)]},
 {id:'sharedfeet',label:'Two marks on one foothold',start:'sharedfeet',question:'Can you establish both feet on one large marked foothold and then move?',answer:true,explanation:'Yes. The two tape flashes identify a shared starting foothold. Place and settle both feet (one at a time is fine) before making a distinct first move. A brief foot tap without a stable position does not validate the start.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('First foot','The left foot is placed on the shared foothold; the right foot is still on the mat.',[c('LH',p.a),c('RH',p.b),c('LF',[220,329]),c('RF',p.ground,'On mat')]),frame('Bring both feet on','Both shoes are on the same large two-mark foothold. The body is stable off the mat.',[c('LH',p.a),c('RH',p.b),c('LF',[220,329]),c('RF',[270,329])],[245,329]),frame('First move','Only after controlling the four-point position, the right hand reaches the next hold.',[c('LH',p.a),c('RH',p.f),c('LF',[220,329]),c('RF',[270,329])],p.f)]},
 {id:'onevolume',label:'Four marks on a single volume',start:'volumeall',question:'Is a four-point start valid on one marked volume?',answer:true,explanation:'Yes, when all four start flashes clearly mark the volume itself. Both hands and feet establish a stable position on the designated object. Tape is an identifier, not a requirement to touch the tape or put your fingers at a particular mark.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('Set all four contacts','The four flashes surround the base volume itself. Hands and feet settle on its usable faces.',[c('LH',[204,210]),c('RH',[289,210]),c('LF',[191,314]),c('RF',[299,314])]),frame('Leave from control','The athlete moves to the next blue hold after the stable start.',[c('LH',[204,210]),c('RH',p.f),c('LF',[191,314]),c('RF',[299,314])],p.f)]},
 {id:'holdvolume',label:'Tape on hold, not volume',start:'holdonvolume',question:'Can a climber use the unmarked volume just because the marked handhold is attached to it?',answer:false,explanation:'A tape flash identifying a hold attached to a volume does not automatically designate the base volume as a starting object. Under USAC setting guidance, do not use the unmarked volume to establish the start. After establishing, the volume may be allowed according to the event’s volume rule.',source:'setting',section:'Starts and tape flash guidelines',frames:[frame('Read the tape','The handhold is marked with two flashes on its sides. The underlying volume is not marked. The right foot is still on the mat.',[c('LH',[220,205]),c('RH',[260,205]),c('LF',p.c),c('RF',p.ground,'On mat')]),frame('Uses the base volume','The right hand controls the unmarked volume instead of the marked hold before establishing the start.',[c('LH',[220,205]),c('RH',[300,260],'Volume'),c('LF',p.c),c('RF',p.ground,'On mat')],[300,260])]},
 {id:'single',label:'One designated hand hold',start:'single',question:'In a host event that specifies a single matched hand start and free feet, can the climber start this way?',answer:true,explanation:'Yes under the stated host convention: both hands control the single designated starting hold and feet are off the mat on allowed surfaces. A single marked hold does not mean climb with only one hand, and does not supersede a four-point USAC start. Ask the organizer when unclear.',source:'host',section:'Illustrative host convention',frames:[frame('Match the one hold','Both hands are on the one large marked start hold. Both feet use legal, unmarked footholds.',[c('LH',[219,205]),c('RH',[259,205]),c('LF',p.c),c('RF',p.d)]),frame('Start controlled','The climber leaves the shared handhold after achieving the starting position.',[c('LH',[219,205]),c('RH',p.f),c('LF',p.c),c('RF',p.d)],p.f)]},
 {id:'early',label:'False start',start:'four',question:'Does the start count if the climber reaches up before placing the last foot?',answer:false,explanation:'No. Under USA Climbing rules, progressing before establishing the whole designated start invalidates the attempt. Settle first, then make a separate movement.',source:'usac',section:'Rule 7.5',frames:[frame('Missing contact','The right foot is still on the mat; the other three start contacts are established.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.ground,'On mat')],p.ground),frame('Moves early','The right hand reaches the next hold as the last foot has not yet established.',[c('LH',p.a),c('RH',p.f),c('LF',p.c),c('RF',p.ground,'On mat')],p.f)]},
 {id:'two',label:'Two-point start',start:'two',question:'At an ASCL event with only two marked hand starts, is this starting position allowed?',answer:true,explanation:'ASCL permits feet on the permitted wall or on-route holds when no foot starts are marked, provided both feet are off the mat and the marked holds are controlled. Do not substitute this convention for the USA Climbing four-mark rule.',source:'ascl',section:'Section C.9',frames:[frame('Hands first','Both marked handholds are gripped, but the right foot is still on the mat.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.ground,'On mat')]),frame('Settle off the mat','One foot smears on the allowed wall, the other uses a blue foothold; then progress can begin.',[c('LH',p.a),c('RH',p.b),c('LF',[130,320],'Smear'),c('RF',p.d)],[130,320])]},
 {id:'twoWrong',label:'Two-point: off-route foot',start:'two',question:'If only handholds are marked, may a climber stand on a different-colored hold?',answer:false,explanation:'No. Unmarked feet are not a license to use off-route holds. Confirm the designated route and permitted wall features before starting.',source:'ascl',section:'Sections C.9 & C.11',frames:[frame('Hands on start','Both marked handholds are controlled.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.d)]),frame('Off-route foothold','The right foot uses an orange hold outside the blue problem.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.other,'Weight')],p.other)]}
 ]},
 {title:'Hold Colors',intro:'A blue boulder stays blue, even when holds from other climbs are within reach.',rule:'Follow the route identifier announced at the briefing: usually hold color, but sometimes tape, a numbered set, or a dedicated lane. A zone marking labels a scoring hold; it does not create a second allowed hold color. Plain wall smears may be available when not restricted.',scenes:[
 {id:'color',label:'On-color movement',question:'The climber skips a blue hold and reaches another blue hold. Is that allowed?',answer:true,explanation:'In a monochromatic problem, legal holds may be used in any viable sequence unless the event specifies another restriction. You do not have to follow the intended beta.',source:'usac',section:'Rule 1.9',frames:[ready,frame('Choose your own beta','The right hand reaches a blue hold while the feet stay on blue.',moving,p.f)]},
 {id:'offcolor',label:'Off-color hold',question:'Can the climber stand on an orange hold simply because it is easier to reach?',answer:false,explanation:'No. Intentionally weighting a hold belonging to another color-defined route is out of bounds. A harmless accidental brush is assessed differently from using a hold.',source:'usac',section:'Rules 1.9, 1.14 & 8.1',frames:later('Support off route','The climber transfers weight to the orange foothold.',[...high.slice(0,3),c('RF',p.other,'Weight')],p.other)},
 {id:'smear',label:'Plain-wall smear',question:'Is pressing a shoe against unrestricted plain wall permitted?',answer:true,explanation:'A smear uses friction against the permitted climbing surface rather than another route’s hold. Always observe boundary markings and any event-specific restrictions.',source:'setting',section:'Other considerations',frames:later('Use the surface','Right foot smears against unmarked wall, not the orange hold.',[...high.slice(0,3),c('RF',p.wall,'Smear')],p.wall)}
 ]},
 {title:'Volumes & Features',intro:'Volumes are larger shapes attached to the wall. They can become part of the allowed climbing surface, depending on the event.',rule:'Ask whether all volumes are on, only those bearing an on-route hold are on, or another restriction applies. A permitted volume may be pressed, smeared, or gripped, but its attached off-color holds remain off-route. Do not assume an arête, open outer wall edge, or taped-off volume is allowed.',scenes:[
 {id:'volOpen',label:'Untaped volume: all on',volume:'open',question:'The briefing states all unmarked volumes are on. May the athlete stand on this bare volume?',answer:true,explanation:'Yes, when the event explicitly includes the volume and no other boundary excludes it. Use the allowed volume itself; attached, unrelated holds are a separate question.',source:'setting',section:'Structures/volumes',frames:later('Use the volume','The foot weights the top face of the permitted gray volume.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)},
 {id:'volMatching',label:'Matching-color volume',volume:'matching',question:'If only volumes with an on-route hold are on, is this volume available?',answer:true,explanation:'Yes, in this example the volume has a blue hold, so the announced matching-hold convention allows the bare volume surface. The rule is not universal; verify it before competing.',source:'setting',section:'Structures/volumes',frames:later('Volume with blue hold','The foot uses the bare volume surface; a blue hold identifies the volume as permitted.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)},
 {id:'volOff',label:'Volume without matching hold',volume:'offcolor',question:'Under a matching-hold-only rule, can the athlete use this volume?',answer:false,explanation:'Not in this scenario. It carries an orange hold only, so under the announced matching-hold convention the volume is not available for the blue route.',source:'setting',section:'Structures/volumes',frames:later('No matching color','The foot presses the volume even though only an orange hold is attached.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)},
 {id:'volTape',label:'Taped-off volume',volume:'excluded',question:'A volume is specifically marked out of bounds. May the climber use it for balance?',answer:false,explanation:'No. A specific boundary overrides an otherwise permissive volume rule. Intentionally using the excluded volume for balance is an infraction.',source:'usac',section:'Rules 1.14 & 8.1',frames:later('Weight the excluded feature','The shoe presses the volume outlined with black tape.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)}
 ]},
 {title:'Red & Black Tape',intro:'A boundary tells you what is unavailable, not which way your body is allowed to face.',rule:'Under USA Climbing conventions, black excludes both wall surface and holds beyond it; red excludes holds and marked features, but may leave plain wall usable. An air flag is not using a surface. Red is not used at national events. Boundary tape itself can be contacted; judges consider advantage, intent, and safety, including incidental brushes.',scenes:[
 {id:'blackFlag',label:'Black tape: air flag',boundary:'black',question:'Can a leg extend in the air beyond a black boundary without contact?',answer:true,explanation:'Yes, in this example. The leg crosses the line in space without using the excluded surface or holds. Avoid contact and obey any safety instructions.',source:'usac',section:'Rule 1.14, note 8',frames:later('Air flag','Right foot extends beyond the boundary in open air, with no wall contact.',[...high.slice(0,3),c('RF',p.air,'In air',true)],p.air)},
 {id:'blackWall',label:'Black tape: wall smear',boundary:'black',question:'Can the climber press a foot into the wall beyond black tape?',answer:false,explanation:'No. Black tape excludes the wall itself and holds beyond it. The intentional smear provides support in the prohibited area.',source:'usac',section:'Rule 1.14, note 8',frames:later('Wall contact','The right shoe presses against the restricted wall.',[...high.slice(0,3),c('RF',p.wall,'Weight')],p.wall)},
 {id:'redWall',label:'Red tape: plain wall',boundary:'red',question:'Where red tape is used under this convention, can the athlete smear on plain wall beyond it?',answer:true,explanation:'Yes, where red tape is allowed and no other restriction applies. Red excludes holds and marked features, rather than the plain wall. Red boundaries are not allowed at USA Climbing national events.',source:'usac',section:'Rule 1.14, note 8',frames:later('Smear past red','The right foot uses the bare wall and avoids the excluded hold.',[...high.slice(0,3),c('RF',p.wall,'Smear')],p.wall)},
 {id:'redHold',label:'Red tape: hold beyond',boundary:'red',question:'Can the climber use even an otherwise on-color hold beyond this red boundary?',answer:false,explanation:'No. The boundary excludes the hold regardless of its color. The same restriction applies to marked-off volumes and structures.',source:'usac',section:'Rules 1.14 & 8.1',frames:later('Weight a restricted hold','The right shoe stands on a blue hold beyond the red line.',[...high.slice(0,3),c('RF',[535,300],'Weight')],[535,300])},
 {id:'onTape',label:'Contact on the tape',boundary:'black',question:'May the athlete place a shoe directly on the boundary marking without using the excluded surface?',answer:true,explanation:'The USA Climbing rule permits using the marking itself. The judge assesses whether the climber uses the restricted surface, gains advantage, or violates safety constraints.',source:'usac',section:'Rule 1.14, note 8',frames:later('Contact the marking','The shoe rests on the tape itself, not the restricted side of the wall.',[...high.slice(0,3),c('RF',p.tape,'On tape')],p.tape)}
 ]},
 {title:'Hardware & Safety',intro:'Climb the route, not the wall hardware.',rule:'An empty T-nut is a threaded mounting point in the wall. Do not hook fingers into it for leverage. Bolt hangers, quickdraws, score placards, exposed wall edges and other safety equipment are not climbing holds. Ask about intended wall features before using them.',scenes:[
 {id:'tnut',label:'Finger in a T-nut',question:'Can the athlete pull on a finger inserted into an empty wall mounting hole?',answer:false,explanation:'No. USA Climbing Rule 8.1(E) prohibits gaining advantage with hands in unused T-nut holes; ASCL separately prohibits fingers in T-nut holes and bolt hangers. A shoe smearing across the wall is not the same as deliberately using hardware with your hand.',source:'usac',section:'Rule 8.1(E); ASCL B.7',frames:later('Pull on wall hardware','Right hand hooks an empty threaded hole for leverage.',[c('LH',p.e),c('RH',p.tnut,'T-nut'),c('LF',p.a),c('RF',p.b)],p.tnut)},
 {id:'edge',label:'Grabbing an open wall edge',question:'Is the outer, unfinished edge of the wall an automatic hold?',answer:false,explanation:'No. Using an open climbing-surface edge for advantage is prohibited in USA Climbing competition. A designated top-out or permitted built-in arête is different from grabbing an exposed edge.',source:'usac',section:'Rule 8.1(E)',frames:later('Grip outside edge','Right hand grips the exposed outer edge of the wall.',[c('LH',p.e),c('RH',[578,110],'Open edge'),c('LF',p.a),c('RF',p.b)],[578,110])}
 ]},
 {title:'Zones & Tops',intro:'Some competitions have zones and tops; others count completed climbs only. Read the scorecard before you start.',rule:'USA Climbing: demonstrate meaningful control for zone credit and a controlled two-hand match on a marked finish (or a designated top-out). ASCL requires a three-second controlled boulder finish or a designated top-out. Some citizens or league rounds do not use a zone at all. A completed climb may earn points based on grade or assigned value, and attempts may break ties or affect scoring. A partial ascent without a designated zone does not earn zone credit. Read the scoring and finish convention for the event.',scenes:[
 {id:'zone',label:'Controlled zone',scoring:true,question:'Does this movement earn zone credit in a zone-scored round?',answer:true,explanation:'The athlete establishes on the designated zone using a hand. A successful advancing movement from a zone can also qualify under USA Climbing rules when a stable position is reached farther along the boulder.',source:'usac',section:'Rule 9.7',frames:later('Establish the zone','Right hand contacts the blue zone, arrests movement and settles.',[c('LH',p.e),c('RH',p.z,'Control'),c('LF',p.a),c('RF',p.b)],p.z)},
 {id:'zoneSlap',label:'Fleeting zone touch',scoring:true,question:'Does slapping the zone while falling away earn credit?',answer:false,explanation:'A fleeting touch without an establishing movement or a successful onward movement does not satisfy the zone requirement.',source:'usac',section:'Rule 9.7',frames:later('Contact, then peel','The hand briefly touches the zone while the feet lose contact and the body falls.',[c('LH',[225,160],'In air',true),c('RH',p.z,'Touch'),c('LF',[205,325],'In air',true),c('RF',[390,350],'In air',true)],p.z,'fall')},
 {id:'top',label:'Controlled top',scoring:true,question:'Does this marked finish earn a top in USA Climbing?',answer:true,explanation:'Both hands independently touch the marked finish and the climber has clear control before time expires. USA Climbing does not impose a universal three-second count. ASCL uses a three-second controlled finish.',source:'usac',section:'Rule 8.5; ASCL C.16',frames:later('Match and control','Both hands are independently on the blue finish, with stable feet.',[c('LH',[290,55]),c('RH',[340,55]),c('LF',p.e),c('RF',p.f)],p.t)},
 {id:'nozone',label:'Top-only scoring (no zone)',scoring:true,noZone:true,question:'In a round with no zone scoring, does controlling an intermediate hold earn zone points?',answer:false,explanation:'No. This example has no zone placard or zone tape. The scorecard only awards credit when the climb is completed, and attempts may affect the score depending on host rules. Get attainable tops first in free-choice rounds rather than spending the entire session projecting one problem.',source:'host',section:'Illustrative top-only scorecard',frames:later('Intermediate progress','The climber controls a high blue hold. There is no zone marker and the top has not yet been reached.',[c('LH',p.e),c('RH',p.z,'No zone'),c('LF',p.a),c('RF',p.b)],p.z)},
 {id:'topSlap',label:'One-hand finish touch',scoring:true,question:'Is a single hand on the finish while slipping enough for a marked match finish?',answer:false,explanation:'No. Both hands must contact the finish together and demonstrate control for this finish type. Earlier zone credit can remain if it was properly earned.',source:'usac',section:'Rule 8.5',frames:later('Touch and lose control','The left hand misses the finish and the climber is carried away.',[c('LH',[235,85],'In air',true),c('RH',[340,55],'Touch'),c('LF',[200,240],'In air',true),c('RF',[390,260],'In air',true)],p.t,'fall')}
 ]}
];

const palette={blue:'#2276a7',orange:'#c27632',navy:'#20394c',skin:'#bc845d',gray:'#607787'};
type HoldKind='jug'|'pinch'|'crimp'|'sloper'|'pocket'|'rail'|'foot'|'macro';
function hold(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,angle=0,kind:HoldKind='pinch'){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w/100,h/100);
 const blue=color===palette.blue,base=blue?'#194c78':'#8b491c',light=blue?'#6db2dd':'#edb278',dark=blue?'#103955':'#673515';
 const g=ctx.createLinearGradient(-45,-45,45,52);g.addColorStop(0,light);g.addColorStop(.37,color);g.addColorStop(1,base);
 const mask=new Path2D();
 const paths:Record<HoldKind,string>={
  jug:'M-45 34 C-57 6 -42-41 -22-45 C-5-50 27-36 38-21 C52-3 48 28 25 40 C4 48 -27 37 -45 34Z',
  pinch:'M-45 21 C-45-9 -31-43 -8-44 L14-35 C32-42 49-16 46 3 L31 28 Q20 45 -5 42 L-29 35 Q-44 35 -45 21Z',
  crimp:'M-47 12 L-38-27 Q-7-45 25-30 L48-12 L34 21 Q7 37 -27 30Z',
  sloper:'M-48 23 C-61-7 -31-50 -3-45 C23-49 47-29 48-5 C54 21 22 47 -8 43 C-31 47 -45 37 -48 23Z',
  pocket:'M-46 27 C-58-4 -30-40 -7-45 C23-56 52-28 45 1 L33 23 Q22 47 -10 42Z',
  rail:'M-49 18 Q-54-9 -32-30 L22-43 Q44-43 48-18 L42 13 Q12 30 -19 40 L-45 32Z',
  foot:'M-46 25 L-38-14 L-8-39 Q28-31 46-4 L39 21 L10 38 L-25 33Z',
  macro:'M-50 14 Q-51-31 -26-43 Q4-54 19-40 L43-28 Q57-7 40 9 L15 27 Q1 48 -26 40 Q-43 35 -50 14Z'
 };
 const silhouette=new Path2D(paths[kind]);ctx.shadowColor='#14253565';ctx.shadowBlur=7;ctx.shadowOffsetY=7;ctx.fillStyle=g;ctx.fill(silhouette);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.save();ctx.clip(silhouette);
 // Distinct grip geometry: recessed jug and pocket, a flat crimp edge, pinching
 // faces, a rounded friction sloper, and a large dual-texture macro.
 if(kind==='jug'){
  ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(-36,-4);ctx.bezierCurveTo(-29,-33,22,-30,34,-3);ctx.bezierCurveTo(20,12,-22,17,-36,-4);ctx.fill();
  ctx.strokeStyle=light;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-35,6);ctx.bezierCurveTo(-10,28,20,12,35,3);ctx.stroke();
 }else if(kind==='pocket'){
  const cavity=ctx.createRadialGradient(-12,-9,1,-12,-9,20);cavity.addColorStop(0,'#132738');cavity.addColorStop(1,base);ctx.fillStyle=cavity;ctx.beginPath();ctx.ellipse(-12,-9,22,17,-.25,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.lineWidth=2.8;ctx.stroke();
 }else if(kind==='crimp'||kind==='rail'){
  ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(-43,-11);ctx.lineTo(-28,-26);ctx.lineTo(35,-26);ctx.lineTo(43,-11);ctx.lineTo(-37,0);ctx.closePath();ctx.fill();
  ctx.fillStyle=base;ctx.beginPath();ctx.moveTo(-42,4);ctx.lineTo(39,-7);ctx.lineTo(28,18);ctx.lineTo(-32,25);ctx.closePath();ctx.fill();
 }else if(kind==='pinch'){
  ctx.fillStyle=base;ctx.beginPath();ctx.moveTo(23,-38);ctx.quadraticCurveTo(43,-25,48,0);ctx.lineTo(30,30);ctx.lineTo(7,41);ctx.lineTo(18,8);ctx.closePath();ctx.fill();ctx.strokeStyle=light;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-26,-33);ctx.quadraticCurveTo(-41,0,-29,30);ctx.stroke();
 }else if(kind==='macro'){
  ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(-51,5);ctx.bezierCurveTo(-20,-7,5,3,51,-23);ctx.lineTo(55,47);ctx.lineTo(-55,47);ctx.closePath();ctx.fill();ctx.strokeStyle=light;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-47,6);ctx.bezierCurveTo(-20,-7,5,3,45,-24);ctx.stroke();
 }else if(kind==='sloper'){
  const shine=ctx.createRadialGradient(-17,-25,3,-8,-13,65);shine.addColorStop(0,'#ffffff45');shine.addColorStop(1,'#ffffff00');ctx.fillStyle=shine;ctx.fillRect(-50,-50,100,100);
 }else{
  ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(-34,-14);ctx.lineTo(-8,-30);ctx.lineTo(32,-7);ctx.lineTo(-9,5);ctx.closePath();ctx.fill()
 }
 ctx.fillStyle='#ffffff47';for(let i=0;i<72;i++){const dx=Math.sin(i*12.537+x)*47,dy=Math.cos(i*9.21+y)*42;ctx.fillRect(dx,dy,1.1,1.1)}
 ctx.restore();ctx.strokeStyle=base;ctx.lineWidth=2;ctx.stroke(silhouette);
 // Recessed bolt in the middle, not a hole available to climb.
 ctx.fillStyle='#203247';ctx.beginPath();ctx.ellipse(5,21,3.3,5.8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e6eff466';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
}
function drawWall(ctx:CanvasRenderingContext2D,s:Scene){
 const W=600,H=410;ctx.clearRect(0,0,W,H);
 const wall=ctx.createLinearGradient(0,0,W,H);wall.addColorStop(0,'#eef0ee');wall.addColorStop(.55,'#dce4e7');wall.addColorStop(1,'#cbd5d9');ctx.fillStyle=wall;ctx.fillRect(0,0,580,378);
 ctx.fillStyle='#a8b8c1';ctx.fillRect(580,0,20,378);
 ctx.strokeStyle='#b9c6cc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,100);ctx.lineTo(580,72);ctx.moveTo(105,0);ctx.lineTo(66,378);ctx.moveTo(395,0);ctx.lineTo(415,378);ctx.stroke();
 for(let x=35;x<580;x+=38)for(let y=25;y<378;y+=38){ctx.fillStyle='#8699a344';ctx.beginPath();ctx.arc(x,y,1.35,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#a4b3bf';ctx.fillRect(0,378,W,32);ctx.strokeStyle='#758c9d';ctx.beginPath();ctx.moveTo(0,378);ctx.lineTo(W,378);ctx.stroke();
 if(s.boundary){ctx.fillStyle=s.boundary==='black'?'#17243525':'#bf37401c';ctx.fillRect(487,0,93,378);ctx.fillStyle=s.boundary==='black'?'#202a35':'#bc343c';ctx.fillRect(482,0,10,378)}
 if(s.volume){
  ctx.fillStyle='#6f8490';ctx.beginPath();ctx.moveTo(400,276);ctx.lineTo(444,207);ctx.lineTo(486,276);ctx.closePath();ctx.fill();ctx.fillStyle='#a4b7bf';ctx.beginPath();ctx.moveTo(400,276);ctx.lineTo(444,207);ctx.lineTo(451,249);ctx.closePath();ctx.fill();ctx.fillStyle='#8a9ea9';ctx.beginPath();ctx.moveTo(444,207);ctx.lineTo(486,276);ctx.lineTo(451,249);ctx.closePath();ctx.fill();
  if(s.volume==='matching'||s.volume==='offcolor')hold(ctx,468,264,25,15,s.volume==='matching'?palette.blue:palette.orange,.2,'crimp');
  if(s.volume==='excluded'){ctx.strokeStyle='#151e24';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(395,279);ctx.lineTo(444,201);ctx.lineTo(492,279);ctx.closePath();ctx.stroke()}
 }
 // Tape starts under objects, with equal-length visible, parallel flashes. Example green start/top, magenta zone.
 const startInk='#8cd638',zoneInk='#d348b9';
 function tape(x:number,y:number,color:string,angle=0,length=57){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;ctx.fillRect(-5,-6,10,length);ctx.strokeStyle='#263f4c88';ctx.lineWidth=.7;ctx.strokeRect(-5,-6,10,length);ctx.restore()}
 const sharedHands=s.start==='match'||s.start==='single'||s.start==='holdonvolume';
 if(s.start==='volumeall') {
  // Mark the outer edges of the volume itself, not an attached hold.
  tape(178,203,startInk,Math.PI/2);tape(312,203,startInk,-Math.PI/2);
  tape(191,310,startInk,0,62);tape(299,310,startInk,0,62);
  ctx.fillStyle='#32678b';ctx.beginPath();ctx.moveTo(173,188);ctx.lineTo(315,188);ctx.lineTo(335,328);ctx.lineTo(158,328);ctx.closePath();ctx.fill();
  ctx.fillStyle='#5289a6';ctx.beginPath();ctx.moveTo(173,188);ctx.lineTo(315,188);ctx.lineTo(246,259);ctx.closePath();ctx.fill();
  ctx.fillStyle='#28546c';ctx.beginPath();ctx.moveTo(315,188);ctx.lineTo(335,328);ctx.lineTo(246,259);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6d9cb2';ctx.beginPath();ctx.moveTo(158,328);ctx.lineTo(246,259);ctx.lineTo(335,328);ctx.closePath();ctx.fill();
 } else {
  if(s.start==='holdonvolume'){
   ctx.fillStyle='#768b98';ctx.beginPath();ctx.moveTo(163,175);ctx.lineTo(314,179);ctx.lineTo(320,278);ctx.lineTo(170,267);ctx.closePath();ctx.fill();
   ctx.fillStyle='#a4b7bf';ctx.beginPath();ctx.moveTo(163,175);ctx.lineTo(314,179);ctx.lineTo(246,220);ctx.closePath();ctx.fill();
   tape(220,205,startInk);tape(260,205,startInk);
  } else if(sharedHands){
   if(s.start==='single')tape(239,205,startInk);else {tape(221,205,startInk);tape(259,205,startInk);}
  } else {tape(p.a[0],p.a[1],startInk);tape(p.b[0],p.b[1],startInk);}
  if(s.start!=='single'&&s.start!=='two'){
   if(s.start==='sharedfeet'){tape(220,329,startInk);tape(270,329,startInk);}
   else {tape(p.c[0],p.c[1],startInk);tape(p.d[0],p.d[1],startInk);}
  }
 }
 tape(p.t[0]-16,p.t[1],startInk,Math.PI/2,68);if(!s.noZone)tape(p.z[0]-8,p.z[1],zoneInk,Math.PI/2,64);
 const shapes:[Point,number,number,number,HoldKind][]=[[p.e,53,25,-.35,'crimp'],[p.f,75,45,.45,'sloper'],[p.z,70,42,-.22,'pocket'],[p.t,90,39,-.08,'rail']];
 if(s.start!=='volumeall'){
  if(s.start==='sharedfeet')shapes.push([[245,329],108,29,0,'rail']);else shapes.push([p.c,34,20,-.08,'foot'],[p.d,35,17,.12,'foot']);
  if(sharedHands)shapes.push([[239,205],106,38,.02,'jug']);else shapes.push([p.a,58,44,.32,'pinch'],[p.b,64,38,-.24,'jug']);
 }
 for(const [at,w,h,ang,kind] of shapes)hold(ctx,...at,w,h,palette.blue,ang,kind);
 hold(ctx,...p.other,39,19,palette.orange,-.18,'foot');hold(ctx,85,240,75,47,palette.orange,.3,'macro');hold(ctx,520,67,44,31,palette.orange,.12,'pinch');
 if(s.boundary)hold(ctx,535,300,46,22,palette.blue,.1,'crimp');
 // T-nut and wall edge examples are deliberately distinct from handholds.
 if(s.id==='tnut'){ctx.fillStyle='#506572';ctx.beginPath();ctx.arc(...p.tnut,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17232e';ctx.beginPath();ctx.arc(...p.tnut,4,0,Math.PI*2);ctx.fill()}
 const label=(txt:string,x:number,y:number,align:CanvasTextAlign='left')=>{ctx.font='700 11px system-ui, sans-serif';ctx.textAlign=align;ctx.fillStyle='#344a5a';ctx.fillText(txt,x,y)};
 // Tags sit at the exposed end of the tape. Leader lines touch the actual
 // feature, never an unrelated jug or the middle of a climber's body.
 const tag=(txt:string,anchor:Point,tx:number,ty:number,ink:string)=>{
  ctx.font='800 11px system-ui';const width=ctx.measureText(txt).width+13;
  ctx.strokeStyle=ink;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(...anchor);ctx.lineTo(tx+width/2,ty+9);ctx.stroke();
  ctx.fillStyle='#f9fcfd';ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(tx,ty,width,20,3);ctx.fill();ctx.stroke();ctx.textAlign='left';ctx.fillStyle='#1c3447';ctx.fillText(txt,tx+6,ty+14)
 };
 tag('TOP',[237,55],181,45,'#639f21');
 if(!s.noZone)tag('ZONE',[366,175],307,165,'#b92a92');else label('NO ZONE MARKED',430,144,'center');
 label('MAT',24,398);
 if(s.boundary){tag(s.boundary==='black'?'BLACK TAPE':'RED TAPE',[487,28],497,14,s.boundary==='black'?'#202a35':'#bc343c');label(s.boundary==='black'?'WALL + HOLDS OFF':'HOLDS OFF',529,52,'center');if(s.boundary==='red')label('Bare wall allowed',533,65,'center')}
 if(s.start)label(s.start==='two'?'2 HAND MARKS':s.start==='single'?'ONE MATCHED START':'4 START MARKS',20,26);
 if(s.volume)tag(s.volume==='excluded'?'VOLUME OFF':'VOLUME',[470,277],491,286,s.volume==='excluded'?'#181f25':'#617b89');
 if(s.start==='volumeall')tag('START VOLUME',[326,273],360,269,'#639f21');
 if(s.start==='holdonvolume')tag('BASE VOLUME',[310,254],344,263,'#617b89');

}
function drawClimber(ctx:CanvasRenderingContext2D,f:Frame,stable=true){
 const get=(n:Contact['limb'])=>f.contacts.find(c=>c.limb===n)!.at;
 const lh=get('LH'),rh=get('RH'),lf=get('LF'),rf=get('RF');
 const avg=(a:Point,b:Point):Point=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const hand=avg(lh,rh),foot=avg(lf,rf);
 const hip:Point=[hand[0]*.48+foot[0]*.52,Math.min(344,hand[1]+Math.max(70,Math.min(115,(foot[1]-hand[1])*.65)))];
 const slope=Math.max(-.32,Math.min(.32,(foot[0]-hand[0])/230));
 const shoulder:Point=[hip[0]-slope*58,hip[1]-58];
 const normal:Point=[Math.cos(slope),Math.sin(slope)];
 const head:Point=[shoulder[0]-slope*20,shoulder[1]-23];
 const add=(p:Point,n:number):Point=>[p[0]+normal[0]*n,p[1]+normal[1]*n];
 const ls=add(shoulder,-20),rs=add(shoulder,20),lp=add(hip,-12),rp=add(hip,12);
 const bend=(a:Point,b:Point,side:number,length:number):Point=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy));const len=Math.max(d/2+1,length);const h=Math.min(37,Math.sqrt(Math.max(0,len*len-d*d/4)));
   return [(a[0]+b[0])/2+side*dy/d*h,(a[1]+b[1])/2-side*dx/d*h]
 };
 const le=bend(ls,lh,-1,39),re=bend(rs,rh,1,39),lk=bend(lp,lf,1,43),rk=bend(rp,rf,-1,43);
 const stroke=(points:Point[],ink:string,w:number)=>{ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke()};
 const tapered=(a:Point,b:Point,wa:number,wb:number,fill:string)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy)),nx=dy/d,ny=-dx/d;
  ctx.beginPath();ctx.moveTo(a[0]+nx*wa,a[1]+ny*wa);ctx.lineTo(b[0]+nx*wb,b[1]+ny*wb);ctx.quadraticCurveTo(b[0]+dx/d*wb,b[1]+dy/d*wb,b[0]-nx*wb,b[1]-ny*wb);ctx.lineTo(a[0]-nx*wa,a[1]-ny*wa);ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
 const leg=(h:Point,k:Point,f:Point)=>{stroke([h,k,f],'#293747',17);tapered(h,k,9,7,'#3f4e60');tapered(k,f,7,4.8,'#354458');const dx=f[0]-k[0],dy=f[1]-k[1],d=Math.max(1,Math.hypot(dx,dy));ctx.save();ctx.translate(f[0],f[1]);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);ctx.fillStyle='#172b3b';ctx.beginPath();ctx.ellipse(0,1,6,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a4b7c5';ctx.fillRect(-4,-3,8,3);ctx.restore()};
 const arm=(s:Point,e:Point,h:Point)=>{stroke([s,e,h],'#7e5038',13);tapered(s,e,7,5.8,'#c18b67');tapered(e,h,5.7,3.8,'#d3a27e');ctx.fillStyle='#d7ab89';ctx.beginPath();ctx.ellipse(h[0],h[1],6.5,5.5,0,0,Math.PI*2);ctx.fill();};
 ctx.save();
 leg(lp,lk,lf);leg(rp,rk,rf);arm(ls,le,lh);arm(rs,re,rh);
 const shirt=ctx.createLinearGradient(ls[0],ls[1],rp[0],rp[1]);shirt.addColorStop(0,'#ba4545');shirt.addColorStop(.5,'#8a2935');shirt.addColorStop(1,'#5e2331');
 ctx.fillStyle=shirt;ctx.beginPath();ctx.moveTo(ls[0]-5,ls[1]-5);ctx.quadraticCurveTo(shoulder[0],shoulder[1]-12,rs[0]+5,rs[1]-5);ctx.quadraticCurveTo(rs[0]+7,rs[1]+13,rp[0]+6,rp[1]-3);ctx.quadraticCurveTo(hip[0],hip[1]+8,lp[0]-6,lp[1]-3);ctx.quadraticCurveTo(ls[0]-7,ls[1]+13,ls[0]-5,ls[1]-5);ctx.closePath();ctx.fill();
 stroke([[shoulder[0],shoulder[1]+10],[hip[0],hip[1]-5]],'#ffffff32',1.5);
 stroke([[shoulder[0],shoulder[1]-5],[head[0],head[1]+10]],'#b9805d',12);
 ctx.fillStyle='#c18e6b';ctx.beginPath();ctx.ellipse(head[0],head[1],11,14,slope,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#2a2b33';ctx.beginPath();ctx.ellipse(head[0],head[1]-4,11,10,slope,Math.PI,Math.PI*2);ctx.lineTo(head[0]+10,head[1]+9);ctx.quadraticCurveTo(head[0]-3,head[1]+15,head[0]-10,head[1]+2);ctx.closePath();ctx.fill();
 ctx.restore();
 if(!stable)return;
 // Compact labels sit outside the grip rather than covering hold and hand contact.
 for(const item of f.contacts){const [x,y]=item.at,side=item.limb.startsWith('L')?-1:1,tx=Math.max(16,Math.min(584,x+side*22)),ty=Math.max(15,Math.min(395,y-14));
  ctx.strokeStyle=item.free?'#516e86':'#142f55';ctx.lineWidth=1.5;ctx.setLineDash(item.free?[3,3]:[]);ctx.beginPath();ctx.arc(x,y,8.5,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(x+side*8,y-4);ctx.lineTo(tx,ty);ctx.stroke();
  ctx.fillStyle='#183752';ctx.beginPath();ctx.roundRect(tx-10,ty-8,20,16,4);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 9px system-ui';ctx.textAlign='center';ctx.fillText(item.limb,tx,ty+3);
  if(item.note){ctx.font='700 11px system-ui';const width=ctx.measureText(item.note).width+10;const sx=Math.min(590-width/2,Math.max(width/2+4,x));ctx.fillStyle='#f8fafbee';ctx.fillRect(sx-width/2,Math.min(398,y+17),width,17);ctx.fillStyle='#234253';ctx.fillText(item.note,sx,Math.min(407,y+29))}
 }
 if(f.focus){ctx.strokeStyle='#1b4263';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(...f.focus,17,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}
 if(f.motion==='fall'){ctx.font='700 12px system-ui';ctx.fillStyle='#344a5a';ctx.textAlign='left';ctx.fillText('Losing contact',22,368)}
}

const linkFor=(s:Scene)=>s.source==='ascl'?ascl:s.source==='setting'?setting:s.source==='host'?'https://climbcityrock.com/events':rulebook;
const sourceName=(s:Scene)=>s.source==='ascl'?'ASCL official rules':s.source==='setting'?'USAC setting guidance (2023)':s.source==='host'?'Example event listing (confirm host rules)':'USA Climbing 2026–27';
export function RulesLab(){
 const [zoom,setZoom]=useState(false);const [topic,setTopic]=useState(0);const [scene,setScene]=useState(0);const [step,setStep]=useState(0);const [playing,setPlaying]=useState(false);const [guess,setGuess]=useState<boolean|null>(null);const [completed,setCompleted]=useState<string[]>([]);
 const t=topics[topic],s=t.scenes[scene],f=s.frames[step];const canvas=useRef<HTMLCanvasElement>(null);
 const cache=useRef<{scene:string;wall:HTMLCanvasElement}|null>(null),previous=useRef<{scene:string;frame:Frame}|null>(null);
 useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;
  if(cache.current?.scene!==s.id){const wall=document.createElement('canvas');wall.width=1200;wall.height=820;const bg=wall.getContext('2d');if(!bg)return;bg.setTransform(2,0,0,2,0,0);drawWall(bg,s);cache.current={scene:s.id,wall}}
  const wall=cache.current.wall;const paint=(frame:Frame,stable=true)=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,1200,820);ctx.drawImage(wall,0,0);ctx.setTransform(2,0,0,2,0,0);drawClimber(ctx,frame,stable)};
  const prior=previous.current;previous.current={scene:s.id,frame:f};let id=0;
  if(!playing||!prior||prior.scene!==s.id||prior.frame===f||window.matchMedia('(prefers-reduced-motion: reduce)').matches){paint(f);return}
  let start=0;const tick=(now:number)=>{if(!start)start=now;const t=Math.min(1,(now-start)/380),v=t*t*(3-2*t);
   if(t>=1){paint(f);return}
   const contacts=f.contacts.map((end)=>{const from=prior.frame.contacts.find(x=>x.limb===end.limb)!.at;const delta=Math.hypot(end.at[0]-from[0],end.at[1]-from[1]);return {...end,at:[from[0]+(end.at[0]-from[0])*v,from[1]+(end.at[1]-from[1])*v-Math.sin(Math.PI*v)*Math.min(15,delta*.13)] as Point}});
   paint({...f,contacts},false);id=requestAnimationFrame(tick)};
  id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)
 },[s,f,playing]);
 useEffect(()=>{if(!playing)return;const timer=window.setTimeout(()=>{if(step<s.frames.length-1)setStep(step+1);else setPlaying(false)},1250);return()=>window.clearTimeout(timer)},[playing,step,s]);
 function choose(i:number,j=0){setTopic(i);setScene(j);setStep(0);setPlaying(false);setGuess(null)}
 function answer(a:boolean){setGuess(a);if(a===s.answer)setCompleted(old=>old.includes(s.id)?old:[...old,s.id])}
 const total=topics.reduce((n,x)=>n+x.scenes.length,0);
 return <div className="rules-lab">
  <div className="rules-intro"><div><h3>Bouldering Rules and Judging</h3><p>Review the marked holds and contact points, then decide whether the attempt is valid. Use the tape and the route color to identify permitted features.</p></div><span className="rules-progress">{completed.length} / {total} correct</span></div>
  <div className="rule-topics" role="group" aria-label="Choose a lesson">{topics.map((x,i)=><button key={x.title} aria-pressed={topic===i} className={topic===i?'selected':''} onClick={()=>choose(i)}>{x.title}</button>)}</div>
  <div className="rule-explainer"><h4>{t.title}</h4><p>{t.intro}</p><p>{t.rule}</p>{topic===0&&<p><strong>Before you pull on:</strong> locate all start flashes; determine whether the tape marks a hold or the underlying volume; plan the feet and body position from the mat. If in doubt, ask a judge. Establish a steady position, then make the first move. Tapping a foot is not enough if control has not been established.</p>}</div>
  <div className="rule-layout">
   <div className="rule-scenes" aria-label="Practice examples">{t.scenes.map((x,i)=><button key={x.id} className={scene===i?'selected':''} aria-pressed={scene===i} onClick={()=>choose(topic,i)}><span>{x.label}</span>{completed.includes(x.id)?<CheckCircle2 size={16}/>:<ChevronRight size={16}/>}</button>)}</div>
   <div className="rule-activity">
    <div className="rule-diagram-head"><strong>{s.label}</strong><span>{step+1} of {s.frames.length} frames</span></div>
    <div className="diagram-tools"><button className="outline" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?"Fit diagram":"Enlarge diagram"}</button>{zoom&&<span>Scroll across the diagram to see the details.</span>}</div><div className={"rule-diagram "+(zoom?"zoomed":"")}><canvas ref={canvas} width={1200} height={820} role="img" aria-label={f.description}/></div>
    <div className="rule-key"><span><i className="hold-key blue"/>On-route hold</span><span><i className="hold-key orange"/>Other route</span><span><i className="tape-key start-tape"/>Example start / top tape</span>{!s.noZone&&<span><i className="tape-key zone-tape"/>Example zone tape</span>}<span><i className="contact-key"/>Hand / foot contact</span>{s.boundary&&<span><i className="tape-key" style={{background:s.boundary==='black'?'#202a35':'#bc343c'}}/>{s.boundary==='black'?'Black: wall and holds excluded':'Red: holds and marked features excluded'}</span>}</div>
    <div className="frame-controls"><button className="outline" disabled={step===0} onClick={()=>{setPlaying(false);setStep(step-1)}} aria-label="Previous frame"><ChevronLeft size={17}/></button><button className="outline" onClick={()=>{if(step===s.frames.length-1)setStep(0);setPlaying(!playing)}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play frames'}</button><button className="outline" disabled={step===s.frames.length-1} onClick={()=>{setPlaying(false);setStep(step+1)}} aria-label="Next frame"><ChevronRight size={17}/></button><button className="outline reset-frame" onClick={()=>{setStep(0);setPlaying(false);setGuess(null)}} aria-label="Reset example"><RotateCcw size={16}/></button></div>
    <div className="frame-dots">{s.frames.map((x,i)=><button key={x.title} className={i===step?'current':''} onClick={()=>{setPlaying(false);setStep(i)}} aria-pressed={i===step}>{i+1}. {x.title}</button>)}</div>
    <p className="frame-caption">{f.description}</p>
    <div className="rule-question"><h4>{s.question}</h4><div className="judge-buttons"><button disabled={step!==s.frames.length-1} onClick={()=>answer(true)} className={guess===true?'chosen':''}><CheckCircle2 size={17}/> Yes</button><button disabled={step!==s.frames.length-1} onClick={()=>answer(false)} className={guess===false?'chosen':''}><XCircle size={17}/> No</button></div>{step!==s.frames.length-1&&<p className="frame-hint">View the final frame to make your decision.</p>}
    {guess!==null&&<div className={'verdict '+(guess===s.answer?'correct':'tryagain')} role="status"><strong>{guess===s.answer?'Correct.':'Not quite.'} {s.answer?'This is permitted in the stated example.':'This is not permitted in the stated example.'}</strong><p>{s.explanation}</p><a href={linkFor(s)} target="_blank" rel="noreferrer">{sourceName(s)} · {s.section} <ExternalLink size={13}/></a></div>}</div>
   </div>
  </div>
  <p className="smallprint">LH/RH = left/right hand; LF/RF = left/right foot. Use these examples to prepare for a competition. Always listen to the judge and review the event briefing, as rules may differ by organizer. <a href={policies} target="_blank" rel="noreferrer">Current rules and amendments</a> · <a href={ascl} target="_blank" rel="noreferrer">ASCL rules</a>.</p>
 </div>
}
