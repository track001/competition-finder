import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,CheckCircle2,XCircle,Play,Pause,RotateCcw,ExternalLink} from 'lucide-react';

const rulebook='https://usaclimbing.org/wp-content/uploads/2026/09/USA_Climbing_Rulebook_2026-2027.20260901.pdf';
const policies='https://usaclimbing.org/about/resources/policies/';
const ascl='https://climbtheleague.org/rules/';
const setting='https://usaclimbing.org/wp-content/uploads/2023/02/Bouldering-QE-Setting-Guidelines-working.docx.pdf';
type Point=[number,number];
type Contact={limb:'LH'|'RH'|'LF'|'RF';at:Point;note?:string;free?:boolean};
type Frame={title:string;description:string;contacts:Contact[];focus?:Point;motion?:'fall'|'reach'};
type Scene={id:string;label:string;question:string;answer:boolean;explanation:string;source:'usac'|'ascl'|'setting';section:string;frames:Frame[];start?:'four'|'two'|'match';boundary?:'black'|'red';volume?:'open'|'matching'|'excluded'|'offcolor';scoring?:boolean};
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
 {title:'Starting positions',intro:'Read the markings before you pull on. A controlled start comes before the first move.',rule:'USA Climbing: four marks define two hand and two foot contacts, even if several marks share one hold. ASCL and some citizen events may designate only hand starts. At ASCL, unmarked feet must be off the mat on the permitted wall or on-route holds. Ask if the event has a different start convention.',scenes:[
 {id:'four',label:'Four-point start',start:'four',question:'Would this start be accepted?',answer:true,explanation:'Each marked start contact is established before the climber initiates the first move. The number of distinct holds does not define the number of points.',source:'usac',section:'Rules 1.12 & 7.5',frames:[ready,frame('First move','Right hand leaves the starting hold only after the stable starting position.',moving,p.f)]},
 {id:'match',label:'Matched hand start',start:'match',question:'Can four start marks be spread across just three holds?',answer:true,explanation:'Yes. Two hand markings can designate one shared hold. Both hands and both feet must satisfy all four designated contacts before progressing.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('Set both hands','Two hands share the large start hold; each foot is on a separate marked foothold.',[c('LH',[219,205]),c('RH',[259,205]),c('LF',p.c),c('RF',p.d)],[238,205]),frame('Move after control','The climber moves the right hand after establishing the matched start.',[c('LH',[219,205]),c('RH',p.f),c('LF',p.c),c('RF',p.d)],p.f)]},
 {id:'early',label:'False start',start:'four',question:'Does the start count if the climber reaches up before placing the last foot?',answer:false,explanation:'No. Under USA Climbing rules, progressing before establishing the whole designated start invalidates the attempt. Settle first, then make a separate movement.',source:'usac',section:'Rule 7.5',frames:[frame('Missing contact','The right foot is still on the mat; the other three start contacts are established.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.ground,'On mat')],p.ground),frame('Moves early','The right hand reaches the next hold as the last foot has not yet established.',[c('LH',p.a),c('RH',p.f),c('LF',p.c),c('RF',p.ground,'On mat')],p.f)]},
 {id:'two',label:'Two-point start',start:'two',question:'At an ASCL event with only two marked hand starts, is this starting position allowed?',answer:true,explanation:'ASCL permits feet on the permitted wall or on-route holds when no foot starts are marked, provided both feet are off the mat and the marked holds are controlled. Do not substitute this convention for the USA Climbing four-mark rule.',source:'ascl',section:'Section C.9',frames:[frame('Hands first','Both marked handholds are gripped, but the right foot is still on the mat.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.ground,'On mat')]),frame('Settle off the mat','One foot smears on the allowed wall, the other uses a blue foothold; then progress can begin.',[c('LH',p.a),c('RH',p.b),c('LF',[130,320],'Smear'),c('RF',p.d)],[130,320])]},
 {id:'twoWrong',label:'Two-point: off-route foot',start:'two',question:'If only handholds are marked, may a climber stand on a different-colored hold?',answer:false,explanation:'No. Unmarked feet are not a license to use off-route holds. Confirm the designated route and permitted wall features before starting.',source:'ascl',section:'Sections C.9 & C.11',frames:[frame('Hands on start','Both marked handholds are controlled.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.d)]),frame('Off-route foothold','The right foot uses an orange hold outside the blue problem.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.other,'Weight')],p.other)]}
 ]},
 {title:'Hold colors',intro:'A blue boulder stays blue, even when holds from other climbs are within reach.',rule:'Follow the route identifier announced at the briefing: usually hold color, but sometimes tape, a numbered set, or a dedicated lane. A zone marking labels a scoring hold; it does not create a second allowed hold color. Plain wall smears may be available when not restricted.',scenes:[
 {id:'color',label:'On-color movement',question:'The climber skips a blue hold and reaches another blue hold. Is that allowed?',answer:true,explanation:'In a monochromatic problem, legal holds may be used in any viable sequence unless the event specifies another restriction. You do not have to follow the intended beta.',source:'usac',section:'Rule 1.9',frames:[ready,frame('Choose your own beta','The right hand reaches a blue hold while the feet stay on blue.',moving,p.f)]},
 {id:'offcolor',label:'Off-color hold',question:'Can the climber stand on an orange hold simply because it is easier to reach?',answer:false,explanation:'No. Intentionally weighting a hold belonging to another color-defined route is out of bounds. A harmless accidental brush is assessed differently from using a hold.',source:'usac',section:'Rules 1.9, 1.14 & 8.1',frames:later('Support off route','The climber transfers weight to the orange foothold.',[...high.slice(0,3),c('RF',p.other,'Weight')],p.other)},
 {id:'smear',label:'Plain-wall smear',question:'Is pressing a shoe against unrestricted plain wall permitted?',answer:true,explanation:'A smear uses friction against the permitted climbing surface rather than another route’s hold. Always observe boundary markings and any event-specific restrictions.',source:'setting',section:'Other considerations',frames:later('Use the surface','Right foot smears against unmarked wall, not the orange hold.',[...high.slice(0,3),c('RF',p.wall,'Smear')],p.wall)}
 ]},
 {title:'Volumes & features',intro:'Volumes are larger shapes attached to the wall. They can become part of the allowed climbing surface, depending on the event.',rule:'Ask whether all volumes are on, only those bearing an on-route hold are on, or another restriction applies. A permitted volume may be pressed, smeared, or gripped, but its attached off-color holds remain off-route. Do not assume an arête, open outer wall edge, or taped-off volume is allowed.',scenes:[
 {id:'volOpen',label:'Untaped volume: all on',volume:'open',question:'The briefing states all unmarked volumes are on. May the athlete stand on this bare volume?',answer:true,explanation:'Yes, when the event explicitly includes the volume and no other boundary excludes it. Use the allowed volume itself; attached, unrelated holds are a separate question.',source:'setting',section:'Structures/volumes',frames:later('Use the volume','The foot weights the top face of the permitted gray volume.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)},
 {id:'volMatching',label:'Matching-color volume',volume:'matching',question:'If only volumes with an on-route hold are on, is this volume available?',answer:true,explanation:'Yes, in this example the volume has a blue hold, so the announced matching-hold convention allows the bare volume surface. The rule is not universal; verify it before competing.',source:'setting',section:'Structures/volumes',frames:later('Volume with blue hold','The foot uses the bare volume surface; a blue hold identifies the volume as permitted.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)},
 {id:'volOff',label:'Volume without matching hold',volume:'offcolor',question:'Under a matching-hold-only rule, can the athlete use this volume?',answer:false,explanation:'Not in this scenario. It carries an orange hold only, so under the announced matching-hold convention the volume is not available for the blue route.',source:'setting',section:'Structures/volumes',frames:later('No matching color','The foot presses the volume even though only an orange hold is attached.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)},
 {id:'volTape',label:'Taped-off volume',volume:'excluded',question:'A volume is specifically marked out of bounds. May the climber use it for balance?',answer:false,explanation:'No. A specific boundary overrides an otherwise permissive volume rule. Intentionally using the excluded volume for balance is an infraction.',source:'usac',section:'Rules 1.14 & 8.1',frames:later('Weight the excluded feature','The shoe presses the volume outlined with black tape.',[...high.slice(0,3),c('RF',p.vol,'Weight')],p.vol)}
 ]},
 {title:'Red & black tape',intro:'A boundary tells you what is unavailable, not which way your body is allowed to face.',rule:'Under USA Climbing conventions, black excludes both wall surface and holds beyond it; red excludes holds and marked features, but may leave plain wall usable. An air flag is not using a surface. Red is not used at national events. Boundary tape itself can be contacted; judges consider advantage, intent, and safety, including incidental brushes.',scenes:[
 {id:'blackFlag',label:'Black tape: air flag',boundary:'black',question:'Can a leg extend in the air beyond a black boundary without contact?',answer:true,explanation:'Yes, in this example. The leg crosses the line in space without using the excluded surface or holds. Avoid contact and obey any safety instructions.',source:'usac',section:'Rule 1.14, note 8',frames:later('Air flag','Right foot extends beyond the boundary in open air, with no wall contact.',[...high.slice(0,3),c('RF',p.air,'In air',true)],p.air)},
 {id:'blackWall',label:'Black tape: wall smear',boundary:'black',question:'Can the climber press a foot into the wall beyond black tape?',answer:false,explanation:'No. Black tape excludes the wall itself and holds beyond it. The intentional smear provides support in the prohibited area.',source:'usac',section:'Rule 1.14, note 8',frames:later('Wall contact','The right shoe presses against the restricted wall.',[...high.slice(0,3),c('RF',p.wall,'Weight')],p.wall)},
 {id:'redWall',label:'Red tape: plain wall',boundary:'red',question:'Where red tape is used under this convention, can the athlete smear on plain wall beyond it?',answer:true,explanation:'Yes, where red tape is allowed and no other restriction applies. Red excludes holds and marked features, rather than the plain wall. Red boundaries are not allowed at USA Climbing national events.',source:'usac',section:'Rule 1.14, note 8',frames:later('Smear past red','The right foot uses the bare wall and avoids the excluded hold.',[...high.slice(0,3),c('RF',p.wall,'Smear')],p.wall)},
 {id:'redHold',label:'Red tape: hold beyond',boundary:'red',question:'Can the climber use even an otherwise on-color hold beyond this red boundary?',answer:false,explanation:'No. The boundary excludes the hold regardless of its color. The same restriction applies to marked-off volumes and structures.',source:'usac',section:'Rules 1.14 & 8.1',frames:later('Weight a restricted hold','The right shoe stands on a blue hold beyond the red line.',[...high.slice(0,3),c('RF',[535,300],'Weight')],[535,300])},
 {id:'onTape',label:'Contact on the tape',boundary:'black',question:'May the athlete place a shoe directly on the boundary marking without using the excluded surface?',answer:true,explanation:'The USA Climbing rule permits using the marking itself. The judge assesses whether the climber uses the restricted surface, gains advantage, or violates safety constraints.',source:'usac',section:'Rule 1.14, note 8',frames:later('Contact the marking','The shoe rests on the tape itself, not the restricted side of the wall.',[...high.slice(0,3),c('RF',p.tape,'On tape')],p.tape)}
 ]},
 {title:'Hardware & safety',intro:'Climb the route, not the wall hardware.',rule:'An empty T-nut is a threaded mounting point in the wall. Do not hook fingers into it for leverage. Bolt hangers, quickdraws, score placards, exposed wall edges and other safety equipment are not climbing holds. Ask about intended wall features before using them.',scenes:[
 {id:'tnut',label:'Finger in a T-nut',question:'Can the athlete pull on a finger inserted into an empty wall mounting hole?',answer:false,explanation:'No. USA Climbing Rule 8.1(E) prohibits gaining advantage with hands in unused T-nut holes; ASCL separately prohibits fingers in T-nut holes and bolt hangers. A shoe smearing across the wall is not the same as deliberately using hardware with your hand.',source:'usac',section:'Rule 8.1(E); ASCL B.7',frames:later('Pull on wall hardware','Right hand hooks an empty threaded hole for leverage.',[c('LH',p.e),c('RH',p.tnut,'T-nut'),c('LF',p.a),c('RF',p.b)],p.tnut)},
 {id:'edge',label:'Grabbing an open wall edge',question:'Is the outer, unfinished edge of the wall an automatic hold?',answer:false,explanation:'No. Using an open climbing-surface edge for advantage is prohibited in USA Climbing competition. A designated top-out or permitted built-in arête is different from grabbing an exposed edge.',source:'usac',section:'Rule 8.1(E)',frames:later('Grip outside edge','Right hand grips the exposed outer edge of the wall.',[c('LH',p.e),c('RH',[578,110],'Open edge'),c('LF',p.a),c('RF',p.b)],[578,110])}
 ]},
 {title:'Zones & tops',intro:'A partial score rewards meaningful progress. A top requires the event’s defined finish.',rule:'USA Climbing: demonstrate meaningful control for zone credit and a controlled two-hand match on a marked finish (or a designated top-out). ASCL requires a three-second controlled boulder finish or a designated top-out. Read the scoring and finish convention for the event.',scenes:[
 {id:'zone',label:'Controlled zone',scoring:true,question:'Does this movement earn zone credit in a zone-scored round?',answer:true,explanation:'The athlete establishes on the designated zone using a hand. A successful advancing movement from a zone can also qualify under USA Climbing rules when a stable position is reached farther along the boulder.',source:'usac',section:'Rule 9.7',frames:later('Establish the zone','Right hand contacts the blue zone, arrests movement and settles.',[c('LH',p.e),c('RH',p.z,'Control'),c('LF',p.a),c('RF',p.b)],p.z)},
 {id:'zoneSlap',label:'Fleeting zone touch',scoring:true,question:'Does slapping the zone while falling away earn credit?',answer:false,explanation:'A fleeting touch without an establishing movement or a successful onward movement does not satisfy the zone requirement.',source:'usac',section:'Rule 9.7',frames:later('Contact, then peel','The hand briefly touches the zone while the feet lose contact and the body falls.',[c('LH',[225,160],'In air',true),c('RH',p.z,'Touch'),c('LF',[205,325],'In air',true),c('RF',[390,350],'In air',true)],p.z,'fall')},
 {id:'top',label:'Controlled top',scoring:true,question:'Does this marked finish earn a top in USA Climbing?',answer:true,explanation:'Both hands independently touch the marked finish and the climber has clear control before time expires. USA Climbing does not impose a universal three-second count. ASCL uses a three-second controlled finish.',source:'usac',section:'Rule 8.5; ASCL C.16',frames:later('Match and control','Both hands are independently on the blue finish, with stable feet.',[c('LH',[290,55]),c('RH',[340,55]),c('LF',p.e),c('RF',p.f)],p.t)},
 {id:'topSlap',label:'One-hand finish touch',scoring:true,question:'Is a single hand on the finish while slipping enough for a marked match finish?',answer:false,explanation:'No. Both hands must contact the finish together and demonstrate control for this finish type. Earlier zone credit can remain if it was properly earned.',source:'usac',section:'Rule 8.5',frames:later('Touch and lose control','The left hand misses the finish and the climber is carried away.',[c('LH',[235,85],'In air',true),c('RH',[340,55],'Touch'),c('LF',[200,240],'In air',true),c('RF',[390,260],'In air',true)],p.t,'fall')}
 ]}
];

const palette={blue:'#2276a7',orange:'#c27632',navy:'#20394c',skin:'#bc845d',gray:'#607787'};
function hold(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,angle=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.shadowColor='#253a4838';ctx.shadowBlur=4;ctx.shadowOffsetY=4;
 const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,color);g.addColorStop(1,color==palette.blue?'#164d77':'#81502c');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-w*.49,h*.14);ctx.bezierCurveTo(-w*.55,-h*.32,-w*.24,-h*.58,w*.08,-h*.42);ctx.bezierCurveTo(w*.37,-h*.44,w*.51,-h*.15,w*.48,h*.12);ctx.bezierCurveTo(w*.33,h*.48,-w*.35,h*.53,-w*.49,h*.14);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.strokeStyle='#ffffff42';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-w*.32,-h*.2);ctx.quadraticCurveTo(0,-h*.4,w*.28,-h*.15);ctx.stroke();
 ctx.fillStyle='#193345';ctx.beginPath();ctx.arc(0,0,2.8,0,Math.PI*2);ctx.fill();ctx.restore();
}
function draw(ctx:CanvasRenderingContext2D,s:Scene,f:Frame){
 const W=600,H=410;ctx.clearRect(0,0,W,H);
 const wall=ctx.createLinearGradient(0,0,W,H);wall.addColorStop(0,'#eef0ee');wall.addColorStop(.55,'#dce4e7');wall.addColorStop(1,'#cbd5d9');ctx.fillStyle=wall;ctx.fillRect(0,0,580,378);
 ctx.fillStyle='#a8b8c1';ctx.fillRect(580,0,20,378);
 ctx.strokeStyle='#b9c6cc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,100);ctx.lineTo(580,72);ctx.moveTo(105,0);ctx.lineTo(66,378);ctx.moveTo(395,0);ctx.lineTo(415,378);ctx.stroke();
 for(let x=35;x<580;x+=38)for(let y=25;y<378;y+=38){ctx.fillStyle='#8699a344';ctx.beginPath();ctx.arc(x,y,1.35,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#a4b3bf';ctx.fillRect(0,378,W,32);ctx.strokeStyle='#758c9d';ctx.beginPath();ctx.moveTo(0,378);ctx.lineTo(W,378);ctx.stroke();
 if(s.boundary){ctx.fillStyle=s.boundary==='black'?'#17243525':'#bf37401c';ctx.fillRect(487,0,93,378);ctx.fillStyle=s.boundary==='black'?'#202a35':'#bc343c';ctx.fillRect(483,0,8,378)}
 if(s.volume){
  ctx.fillStyle='#6f8490';ctx.beginPath();ctx.moveTo(400,276);ctx.lineTo(444,207);ctx.lineTo(486,276);ctx.closePath();ctx.fill();ctx.fillStyle='#a4b7bf';ctx.beginPath();ctx.moveTo(400,276);ctx.lineTo(444,207);ctx.lineTo(451,249);ctx.closePath();ctx.fill();ctx.fillStyle='#8a9ea9';ctx.beginPath();ctx.moveTo(444,207);ctx.lineTo(486,276);ctx.lineTo(451,249);ctx.closePath();ctx.fill();
  if(s.volume==='matching'||s.volume==='offcolor')hold(ctx,468,264,25,15,s.volume==='matching'?palette.blue:palette.orange,.2);
  if(s.volume==='excluded'){ctx.strokeStyle='#151e24';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(395,279);ctx.lineTo(444,201);ctx.lineTo(492,279);ctx.closePath();ctx.stroke()}
 }
 // Route color remains consistent, even on zone and top.
 const shapes:[Point,number,number,number][]=[[p.c,49,24,-.08],[p.d,52,23,.12],[p.e,55,30,-.35],[p.f,64,31,.2],[p.z,63,38,-.25],[p.t,88,32,-.08]];
 if(s.start==='match')shapes.push([[239,205],103,34,.02]);else shapes.push([p.a,60,30,.13],[p.b,61,30,-.12]);
 for(const [at,w,h,ang] of shapes)hold(ctx,...at,w,h,palette.blue,ang);
 hold(ctx,...p.other,50,30,palette.orange,-.18);hold(ctx,85,240,56,32,palette.orange,.3);hold(ctx,520,67,49,26,palette.orange,.12);
 if(s.boundary)hold(ctx,535,300,47,24,palette.blue,.1);
 function tape(x:number,y:number,color:string){ctx.fillStyle=color;ctx.fillRect(x-4,y-9,8,18);ctx.strokeStyle='#75829055';ctx.strokeRect(x-4,y-9,8,18)}
 const marks=s.start==='match'?[[186,205],[290,205],[142,333],[343,329]]:s.start==='two'?[[141,208],[338,205]]:[[141,208],[338,205],[142,333],[343,329]];
 if(s.start||!s.scoring){for(const a of marks)tape(a[0],a[1],'#f8fafa')}
 tape(255,55,'#f8fafa');tape(393,175,'#f2bf45');
 // T-nut and wall edge examples are deliberately distinct from handholds.
 if(s.id==='tnut'){ctx.fillStyle='#506572';ctx.beginPath();ctx.arc(...p.tnut,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17232e';ctx.beginPath();ctx.arc(...p.tnut,4,0,Math.PI*2);ctx.fill()}
 const label=(txt:string,x:number,y:number,align:CanvasTextAlign='left')=>{ctx.font='700 12px system-ui, sans-serif';ctx.textAlign=align;ctx.fillStyle='#344a5a';ctx.fillText(txt,x,y)};
 label('TOP',315,24,'center');label('ZONE',435,144,'center');label('MAT',24,398);if(s.boundary)label(s.boundary==='black'?'BLACK':'RED',531,22,'center');
 if(s.start)label(s.start==='two'?'2 HAND MARKS':'4 START MARKS',20,26);
 if(s.volume)label('VOLUME',445,295,'center');
 // Contact-based pose, no artificial sliding between joints. Every frame is a fixed teaching diagram.
 const lh=f.contacts[0].at,rh=f.contacts[1].at,lf=f.contacts[2].at,rf=f.contacts[3].at;
 const avg=(a:Point,b:Point):Point=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const hand=avg(lh,rh),foot=avg(lf,rf);
 const hip:Point=[hand[0]*.52+foot[0]*.48,Math.min(342,hand[1]+Math.max(61,Math.min(104,(foot[1]-hand[1])*.58)))];
 const shoulder:Point=[hip[0]-5,hip[1]-53];
 const head:Point=[shoulder[0]-1,shoulder[1]-22];
 const ls:Point=[shoulder[0]-19,shoulder[1]+5],rs:Point=[shoulder[0]+19,shoulder[1]+5],lp:Point=[hip[0]-12,hip[1]],rp:Point=[hip[0]+12,hip[1]];
 const elbow=(a:Point,b:Point,side:number):Point=>[(a[0]+b[0])/2+side*15,(a[1]+b[1])/2+15];
 const knee=(a:Point,b:Point,side:number):Point=>[(a[0]+b[0])/2+side*20,(a[1]+b[1])/2-12];
 function limb(points:Point[],ink:string,w:number){ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke()}
 ctx.save();ctx.globalAlpha=.92;
 limb([lp,knee(lp,lf,-1),lf],'#354957',15);limb([rp,knee(rp,rf,1),rf],'#354957',15);
 limb([ls,elbow(ls,lh,-1),lh],palette.skin,11);limb([rs,elbow(rs,rh,1),rh],palette.skin,11);
 ctx.fillStyle=palette.navy;ctx.beginPath();ctx.moveTo(ls[0]-8,ls[1]-10);ctx.quadraticCurveTo(shoulder[0],shoulder[1]-14,rs[0]+8,rs[1]-10);ctx.lineTo(rp[0]+7,rp[1]+3);ctx.quadraticCurveTo(hip[0],hip[1]+10,lp[0]-7,lp[1]+3);ctx.closePath();ctx.fill();
 ctx.fillStyle=palette.skin;ctx.beginPath();ctx.ellipse(...head,12,16,.1,0,Math.PI*2);ctx.fill();ctx.fillStyle='#293846';ctx.beginPath();ctx.ellipse(head[0],head[1]-6,12,10,.1,Math.PI,Math.PI*2);ctx.fill();
 for(const q of [lf,rf])limb([[q[0]-6,q[1]+4],[q[0]+6,q[1]+4]],'#172b39',9);
 ctx.restore();
 // Each contact is labelled independently of the color of the hold.
 for(const item of f.contacts){const [x,y]=item.at;ctx.strokeStyle=item.free?'#506b86':'#fff';ctx.lineWidth=2;ctx.setLineDash(item.free?[4,3]:[]);ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#183447';ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='700 8px system-ui';ctx.textAlign='center';ctx.fillText(item.limb,x,y+3);
  if(item.note){ctx.font='700 11px system-ui';const width=ctx.measureText(item.note).width+12;const tx=Math.min(590-width/2,Math.max(width/2+4,x));ctx.fillStyle='#f8fafbee';ctx.fillRect(tx-width/2,y+16,width,19);ctx.fillStyle='#234253';ctx.textAlign='center';ctx.fillText(item.note,tx,y+29)}
 }
 if(f.focus){ctx.strokeStyle='#1b4263';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(...f.focus,17,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}
 if(f.motion==='fall'){label('↓ Losing contact',22,368)}
}

const linkFor=(s:Scene)=>s.source==='ascl'?ascl:s.source==='setting'?setting:rulebook;
const sourceName=(s:Scene)=>s.source==='ascl'?'ASCL official rules':s.source==='setting'?'USAC setting guidance (2023)':'USA Climbing 2026–27';
export function RulesLab(){
 const [topic,setTopic]=useState(0);const [scene,setScene]=useState(0);const [step,setStep]=useState(0);const [playing,setPlaying]=useState(false);const [guess,setGuess]=useState<boolean|null>(null);const [completed,setCompleted]=useState<string[]>([]);
 const t=topics[topic],s=t.scenes[scene],f=s.frames[step];const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;ctx.setTransform(2,0,0,2,0,0);draw(ctx,s,f)},[s,f]);
 useEffect(()=>{if(!playing)return;const timer=window.setTimeout(()=>{if(step<s.frames.length-1)setStep(step+1);else setPlaying(false)},1250);return()=>window.clearTimeout(timer)},[playing,step,s]);
 function choose(i:number,j=0){setTopic(i);setScene(j);setStep(0);setPlaying(false);setGuess(null)}
 function answer(a:boolean){setGuess(a);if(a===s.answer)setCompleted(old=>old.includes(s.id)?old:[...old,s.id])}
 const total=topics.reduce((n,x)=>n+x.scenes.length,0);
 return <div className="rules-lab">
  <div className="rules-intro"><div><h3>Read the wall like a judge</h3><p>Learn the rule, compare contact positions, and make the call. These are illustrated teaching frames, not real footage.</p></div><span className="rules-progress">{completed.length} / {total} correct</span></div>
  <div className="rule-topics" role="group" aria-label="Choose a lesson">{topics.map((x,i)=><button key={x.title} aria-pressed={topic===i} className={topic===i?'selected':''} onClick={()=>choose(i)}>{x.title}</button>)}</div>
  <div className="rule-explainer"><h4>{t.title}</h4><p>{t.intro}</p><p>{t.rule}</p></div>
  <div className="rule-layout">
   <div className="rule-scenes" aria-label="Practice examples">{t.scenes.map((x,i)=><button key={x.id} className={scene===i?'selected':''} aria-pressed={scene===i} onClick={()=>choose(topic,i)}><span>{x.label}</span>{completed.includes(x.id)?<CheckCircle2 size={16}/>:<ChevronRight size={16}/>}</button>)}</div>
   <div className="rule-activity">
    <div className="rule-diagram-head"><strong>{s.label}</strong><span>{step+1} of {s.frames.length} frames</span></div>
    <div className="rule-diagram"><canvas ref={canvas} width={1200} height={820} role="img" aria-label={f.description}/></div>
    <div className="rule-key"><span><i className="hold-key blue"/>On-route hold</span><span><i className="hold-key orange"/>Other route</span><span><i className="contact-key"/>Hand / foot contact</span></div>
    <div className="frame-controls"><button className="outline" disabled={step===0} onClick={()=>{setPlaying(false);setStep(step-1)}} aria-label="Previous frame"><ChevronLeft size={17}/></button><button className="outline" onClick={()=>{if(step===s.frames.length-1)setStep(0);setPlaying(!playing)}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play frames'}</button><button className="outline" disabled={step===s.frames.length-1} onClick={()=>{setPlaying(false);setStep(step+1)}} aria-label="Next frame"><ChevronRight size={17}/></button><button className="outline reset-frame" onClick={()=>{setStep(0);setPlaying(false);setGuess(null)}} aria-label="Reset example"><RotateCcw size={16}/></button></div>
    <div className="frame-dots">{s.frames.map((x,i)=><button key={x.title} className={i===step?'current':''} onClick={()=>{setPlaying(false);setStep(i)}} aria-pressed={i===step}>{i+1}. {x.title}</button>)}</div>
    <p className="frame-caption">{f.description}</p>
    <div className="rule-question"><h4>{s.question}</h4><div className="judge-buttons"><button disabled={step!==s.frames.length-1} onClick={()=>answer(true)} className={guess===true?'chosen':''}><CheckCircle2 size={17}/> Yes</button><button disabled={step!==s.frames.length-1} onClick={()=>answer(false)} className={guess===false?'chosen':''}><XCircle size={17}/> No</button></div>{step!==s.frames.length-1&&<p className="frame-hint">View the final frame to make your decision.</p>}
    {guess!==null&&<div className={'verdict '+(guess===s.answer?'correct':'tryagain')} role="status"><strong>{guess===s.answer?'Correct.':'Not quite.'} {s.answer?'This is permitted in the stated example.':'This is not permitted in the stated example.'}</strong><p>{s.explanation}</p><a href={linkFor(s)} target="_blank" rel="noreferrer">{sourceName(s)} · {s.section} <ExternalLink size={13}/></a></div>}</div>
   </div>
  </div>
  <p className="smallprint">LH/RH = left/right hand; LF/RF = left/right foot. Illustrations are simplified study aids; they are not a substitute for the official rules, technical meeting, or judge training. USA Climbing cautions against relying on AI summaries for official decisions. <a href={policies} target="_blank" rel="noreferrer">Current rules and amendments</a> · <a href={ascl} target="_blank" rel="noreferrer">ASCL rules</a>.</p>
 </div>
}
