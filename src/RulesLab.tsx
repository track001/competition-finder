import {useEffect,useMemo,useRef,useState} from 'react';
import {hold} from './HoldRender';
import type {HoldKind} from './HoldRender';
import {wallTerrain, volume, blueVolume, grayVolume, tealVolume, orangeVolume, pinkVolume, flash, flashEnd, pairFlash, wallDisk, FLASH_AXIS, ZONE_INK} from './CompetitionWall';
import type {Flash} from './CompetitionWall';
import {competitionProblems,drawProblem,type Problem,type Frame,type Point,type Contact} from './CompetitionProblems';
import {useLearningProgress,LessonMeter} from './LessonProgress';
import {solveBody,interpolateClimb} from './ClimbingMotion';
import {routeDecisions,limbNames,readingReferences,type ReadingDecision,type ProblemId} from './RouteReading';
import {ChevronLeft,ChevronRight,CheckCircle2,XCircle,Play,Pause,RotateCcw,ExternalLink,ArrowRight,Lightbulb,BookOpen,ScanEye} from 'lucide-react';

const rulebook='https://usaclimbing.org/wp-content/uploads/2026/09/USA_Climbing_Rulebook_2026-2027.20260901.pdf';
const policies='https://usaclimbing.org/about/resources/policies/';
const ascl='https://climbtheleague.org/rules/';
const setting='https://usaclimbing.org/wp-content/uploads/2023/02/Bouldering-QE-Setting-Guidelines-working.docx.pdf';
type Scene={id:string;label:string;question:string;answer:boolean;explanation:string;source:'usac'|'ascl'|'setting'|'host';section:string;frames:Frame[];start?:'four'|'two'|'match'|'single'|'sharedfeet'|'volumeall'|'holdonvolume';noZone?:boolean;boundary?:'black'|'red';volume?:'open'|'matching'|'excluded'|'offcolor';scoring?:boolean;mixed?:'holds'|'volumes';full?:boolean;problem?:Problem};
type Topic={title:string;intro:string;rule:string;scenes:Scene[]};
const startMarkCount=(s:Scene)=>s.start==='single'?1:s.start==='two'?2:4;
const startMarkDescription=(s:Scene)=>s.start==='single'?'1 hand-start mark (matched hands)':s.start==='two'?'2 hand-start marks (unmarked feet)':'4 start marks (2 hands, 2 feet)';
const p={a:[180,208] as Point,b:[300,205] as Point,c:[175,333] as Point,d:[310,329] as Point,e:[150,115] as Point,f:[350,125] as Point,z:[435,175] as Point,g:[386,277] as Point,h:[490,280] as Point,t:[315,55] as Point,other:[465,300] as Point,wall:[520,238] as Point,vol:[451,249] as Point,tnut:[492,120] as Point,air:[526,208] as Point,ground:[310,388] as Point,tape:[487,250] as Point};
const c=(limb:Contact['limb'],at:Point,note?:string,free=false):Contact=>({limb,at,note,free});
const four=[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.d)];
const moving=[c('LH',p.a),c('RH',p.f),c('LF',p.c),c('RF',p.d)];
const high=[c('LH',p.e),c('RH',p.f),c('LF',p.a),c('RF',p.b)];
const frame=(title:string,description:string,contacts:Contact[],focus?:Point,motion?:Frame['motion']):Frame=>({title,description,contacts,focus,motion});
const ready=frame('Establish','Both hands and feet are steady on the marked start.',four);
const zoneContacts=[c('LH',p.f),c('RH',p.z,'Control'),c('LF',p.b),c('RF',p.g)];
const boundaryContacts=[c('LH',p.f),c('RH',p.z),c('LF',p.b)];
const controlledZone=frame('Secure the zone','She shifts her weight right and controls the marked zone with her right hand before trying the next move.',zoneContacts,p.z);
const fromHigh=frame('Climb','The climber started correctly and is moving up the blue climb.',high);
const later=(title:string,description:string,contacts:Contact[],focus?:Point,motion?:Frame['motion'])=>[fromHigh,frame(title,description,contacts,focus,motion)];
const topics:Topic[]=[
 {title:'Starting Positions',intro:'Read the markings before you pull on. Get steady on the marked starting holds before your first move.',rule:'Count the strips of tape, not the number of holds. USA Climbing marks four starting points (two hands and two feet). Multiple strips may mark one hold or one volume (a large shape attached to the wall). Two parallel strips next to each other on a low hold typically mark a shared foothold for both feet; the same paired markings on a handhold can indicate a matched hand start. The tape identifies what to use, not exactly where your fingers or toes go. At ASCL and some citizens events, only the hand placement is marked. Both hands may start on one large hold, and feet may use any permitted surface if the rules allow. Get both hands and both feet steady off the mat before moving. In USA Climbing events, start and finish tape use the same color, and zone tape uses a different color. Colors can vary at other events.',scenes:[
 {id:'four',label:'Four-point start',start:'four',question:'Would this start be accepted?',answer:true,explanation:'Both hands and feet are steady on the marked starting points before the climber moves. There may be fewer than four separate holds.',source:'usac',section:'Rules 1.12 & 7.5',frames:[ready,frame('First move','Right hand leaves the starting hold only after the stable starting position.',moving,p.f)]},
 {id:'match',label:'Matched hand start',start:'match',question:'Can four start marks be spread across just three holds?',answer:true,explanation:'Yes. Two hand markings can designate one shared hold. Both hands and both feet must use the four marked starting points before moving.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('Set both hands','Two hands share the large start hold; each foot is on a separate marked foothold.',[c('LH',[219,205]),c('RH',[259,205]),c('LF',p.c),c('RF',p.d)],[238,205]),frame('Move after control','The climber moves the right hand after establishing the matched start.',[c('LH',[219,205]),c('RH',p.f),c('LF',p.c),c('RF',p.d)],p.f)]},
 {id:'sharedfeet',label:'Two marks on one foothold',start:'sharedfeet',question:'Can you establish both feet on one large marked foothold and then move?',answer:true,explanation:'Yes. Two parallel tape strips sit side by side on the same starting foothold. They mark two limb contacts, normally both feet when placed low on the wall. Place both feet (one at a time is fine) and get steady before moving. Simply tapping a foot without getting steady does not count.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('First foot','The left foot is placed on the shared foothold; the right foot is still on the mat.',[c('LH',p.a),c('RH',p.b),c('LF',[220,329]),c('RF',p.ground,'On mat')]),frame('Bring both feet on','Both shoes are on the same large two-mark foothold. The body is stable off the mat.',[c('LH',p.a),c('RH',p.b),c('LF',[220,329]),c('RF',[270,329])],[245,329]),frame('First move','Only after controlling the four-point position, the right hand reaches the next hold.',[c('LH',p.a),c('RH',p.f),c('LF',[220,329]),c('RF',[270,329])],p.f)]},
 {id:'onevolume',label:'Four marks on a single volume',start:'volumeall',question:'Is a four-point start valid on one marked volume?',answer:true,explanation:'Yes, when all four start tape strips clearly mark the volume itself. Both hands and feet get steady on the volume. You do not need to touch the tape or place your fingers at the exact marks.',source:'usac',section:'Rules 1.12 & 7.5',frames:[frame('Set all four contacts','The four flashes mark the base volume itself. Hands and feet settle on its usable faces.',[c('LH',[204,210]),c('RH',[289,210]),c('LF',[191,314]),c('RF',[299,314])]),frame('Leave from control','The athlete moves to the next blue hold after the stable start.',[c('LH',[204,210]),c('RH',p.f),c('LF',[191,314]),c('RF',[299,314])],p.f)]},
 {id:'holdvolume',label:'Tape on hold, not volume',start:'holdonvolume',question:'Can a climber use the unmarked volume just because the marked handhold is attached to it?',answer:false,explanation:'Tape on a hold attached to a volume marks the hold, not the big shape underneath. Under USA Climbing’s routesetting guidance, do not use the unmarked volume to get into your starting position. After a valid start, the volume may be allowed depending on the event rules.',source:'setting',section:'Starts and tape flash guidelines',frames:[frame('Read the tape','The handhold has two parallel flashes together. The underlying volume is not marked. The right foot is still on the mat.',[c('LH',[220,205]),c('RH',[260,205]),c('LF',p.c),c('RF',p.ground,'On mat')]),frame('Uses the base volume','The right hand controls the unmarked volume instead of the marked hold before establishing the start.',[c('LH',[220,205]),c('RH',[300,260],'Volume'),c('LF',p.c),c('RF',p.ground,'On mat')],[300,260])]},
 {id:'single',label:'One designated hand hold',start:'single',question:'In a host event that specifies a single matched hand start and free feet, can the climber start this way?',answer:true,explanation:'Yes, if the host uses this rule. Both hands must be steady on the single marked starting hold, and both feet must be off the mat on allowed surfaces. This does not replace USA Climbing’s four-point start. Ask the organizer if you are unsure.',source:'host',section:'Illustrative host convention',frames:[frame('Match the one hold','Both hands are on the one large marked start hold. Both feet use legal, unmarked footholds.',[c('LH',[219,205]),c('RH',[259,205]),c('LF',p.c),c('RF',p.d)]),frame('Steady start','The climber leaves the shared handhold after achieving the starting position.',[c('LH',[219,205]),c('RH',p.f),c('LF',p.c),c('RF',p.d)],p.f)]},
 {id:'early',label:'False start',start:'four',question:'Does the start count if the climber reaches up before placing the last foot?',answer:false,explanation:'No. Under USA Climbing rules, moving before you are steady on all marked start points makes the attempt invalid. Get steady first, then move.',source:'usac',section:'Rule 7.5',frames:[frame('Missing contact','The right foot is still on the mat; the other three start contacts are established.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.ground,'On mat')],p.ground),frame('Moves early','The right hand reaches the next hold as the last foot has not yet established.',[c('LH',p.a),c('RH',p.f),c('LF',p.c),c('RF',p.ground,'On mat')],p.f)]},
 {id:'two',label:'Two-point start',start:'two',question:'At an ASCL event with only two marked hand starts, is this starting position allowed?',answer:true,explanation:'If ASCL has no marked foot starts, your feet can use the allowed wall or holds of your climb. Both feet must be off the mat and your hands steady on the marked start. This rule does not replace USA Climbing’s four-point start.',source:'ascl',section:'Section C.9',frames:[frame('Hands first','Both marked handholds are gripped, but the right foot is still on the mat.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.ground,'On mat')]),frame('Settle off the mat','One foot smears on the allowed wall, the other uses a blue foothold; then progress can begin.',[c('LH',p.a),c('RH',p.b),c('LF',[130,320],'Smear'),c('RF',p.d)],[130,320])]},
 {id:'twoWrong',label:'Two-point: off-route foot',start:'two',question:'If only handholds are marked, may a climber stand on a different-colored hold?',answer:false,explanation:'No. Having no marked footholds does not mean you can use holds from another climb. Check which holds and wall features are allowed.',source:'ascl',section:'Sections C.9 & C.11',frames:[frame('Hands on start','Both marked handholds are controlled.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.d)]),frame('Off-route foothold','The right foot uses an orange hold outside the blue problem.',[c('LH',p.a),c('RH',p.b),c('LF',p.c),c('RF',p.other,'Weight')],p.other)]}
 ]},
 {title:'Hold Colors',intro:'Read the allowed colors, even when holds from other climbs are within reach.',rule:'Most climbs use one color of hold, but some events use tape, numbers, or a separate wall section. Follow what the judge explains at the rules meeting. Zone tape marks a scoring hold, not another allowed color. You may be able to press your shoes against the bare wall (called smearing) if the rules allow it.',scenes:[
 {id:'color',label:'On-color movement',question:'The climber skips a blue hold and reaches another blue hold. Is that allowed?',answer:true,explanation:'On a single-color climb, you can use the allowed holds in any order unless the rules say otherwise. You do not have to climb it the way the routesetter planned.',source:'usac',section:'Rule 1.9',frames:[ready,frame('Choose your own beta','The right hand reaches a blue hold while the feet stay on blue.',moving,p.f)]},
 {id:'offcolor',label:'Off-color hold',question:'Can the climber stand on an orange hold simply because it is easier to reach?',answer:false,explanation:'No. Using a hold from another color climb to support your weight is not allowed. Judges consider an accidental brush differently from using the hold for support.',source:'usac',section:'Rules 1.9, 1.14 & 8.1',frames:later('Support off route','The climber transfers weight to the orange foothold.',[...boundaryContacts,c('RF',p.other,'Weight')],p.other)},
 {id:'smear',label:'Plain-wall smear',question:'Is pressing a shoe against unrestricted plain wall permitted?',answer:true,explanation:'A smear uses friction against the permitted climbing surface rather than another route’s hold. Always observe boundary markings and any event-specific restrictions.',source:'setting',section:'Other considerations',frames:later('Use the surface','Right foot smears against unmarked wall, not the orange hold.',[...boundaryContacts,c('RF',p.wall,'Smear')],p.wall)}
,
 {id:'mixedHolds',label:'Two permitted hold colors',mixed:'holds',question:'The briefing says blue and yellow holds are on. Can the climber reach a yellow hold?',answer:true,explanation:'Yes. The event specifically includes both colors in this example. The orange and pink holds are still off route. Do not assume every competition uses this convention.',source:'host',section:'Illustrative mixed-color rule',frames:[ready,frame('Use both colors','The right hand reaches a yellow hold, while the other contacts stay on permitted blue and yellow holds.',moving,p.f)]},
 {id:'mixedVolumes',label:'Yellow holds and cyan volumes',mixed:'volumes',volume:'open',question:'The briefing allows yellow holds and cyan volumes. May the athlete stand on a cyan volume?',answer:true,explanation:'Yes. The color of the allowed volumes can differ from the holds. Here the organizer explicitly permits both. Other events can restrict volumes, so listen to the briefing.',source:'host',section:'Illustrative mixed-color rule',frames:[frame('Establish','The hands use yellow starts and the feet use the marked cyan volumes.',four),frame('Gain height','She uses the scoring hold and the permitted cyan feature.',[...boundaryContacts,c('RF',p.vol,'Weight')],p.vol)]}
 ]},
 {title:'Volumes & Features',intro:'Volumes are larger shapes attached to the wall. They can become part of the allowed climbing surface, depending on the event.',rule:'Ask whether you can use every volume, only volumes with a hold from your climb, or some other rule. You can grip or stand on an allowed volume, but holds of another color attached to it are still not allowed. Do not assume corners (arêtes), exposed wall edges, or taped-off volumes are available.',scenes:[
 {id:'volOpen',label:'Untaped volume: all on',volume:'open',question:'The briefing states all unmarked volumes are on. May the athlete stand on this bare volume?',answer:true,explanation:'Yes, when the event explicitly includes the volume and no other boundary excludes it. Use the allowed volume itself; attached, unrelated holds are a separate question.',source:'setting',section:'Structures/volumes',frames:later('Use the volume','The foot weights the top face of the permitted gray volume.',[...boundaryContacts,c('RF',p.vol,'Weight')],p.vol)},
 {id:'volMatching',label:'Matching-color volume',volume:'matching',question:'If only volumes with an on-route hold are on, is this volume available?',answer:true,explanation:'Yes, in this example the volume has a blue hold, so the announced matching-hold convention allows the bare volume surface. The rule is not universal; verify it before competing.',source:'setting',section:'Structures/volumes',frames:later('Volume with blue hold','The foot uses the bare volume surface; a blue hold identifies the volume as permitted.',[...boundaryContacts,c('RF',p.vol,'Weight')],p.vol)},
 {id:'volOff',label:'Volume without matching hold',volume:'offcolor',question:'Under a matching-hold-only rule, can the athlete use this volume?',answer:false,explanation:'Not in this scenario. It carries an orange hold only, so under the announced matching-hold convention the volume is not available for the blue route.',source:'setting',section:'Structures/volumes',frames:later('No matching color','The foot presses the volume even though only an orange hold is attached.',[...boundaryContacts,c('RF',p.vol,'Weight')],p.vol)},
 {id:'volTape',label:'Taped-off volume',volume:'excluded',question:'A volume is specifically marked out of bounds. May the climber use it for balance?',answer:false,explanation:'No. A specific boundary overrides an otherwise permissive volume rule. Using the marked-off volume for balance breaks the rule.',source:'usac',section:'Rules 1.14 & 8.1',frames:later('Weight the excluded feature','The shoe presses the volume outlined with black tape.',[...boundaryContacts,c('RF',p.vol,'Weight')],p.vol)}
 ]},
 {title:'Red & Black Tape',intro:'A boundary tells you what is unavailable, not which way your body is allowed to face.',rule:'Under USA Climbing rules, black tape means you cannot use either the wall or holds past the line. Red tape means you cannot use holds or marked features past it, but you may be able to use bare wall. An air flag means extending a leg in the air for balance without touching the wall. Red is not used at national events. You can touch the tape itself. The judge considers whether you gained an advantage, meant to use the surface, or affected safety.',scenes:[
 {id:'blackFlag',label:'Black tape: air flag',boundary:'black',question:'Can a leg extend in the air beyond a black boundary without contact?',answer:true,explanation:'Yes, in this example. The leg crosses the line in space without using the excluded surface or holds. Avoid contact and obey any safety instructions.',source:'usac',section:'Rule 1.14, note 8',frames:later('Air flag','Right foot extends beyond the boundary in open air, with no wall contact.',[...boundaryContacts,c('RF',p.air,'In air',true)],p.air)},
 {id:'blackWall',label:'Black tape: wall smear',boundary:'black',question:'Can the climber press a foot into the wall beyond black tape?',answer:false,explanation:'No. Black tape excludes the wall itself and holds beyond it. The intentional smear provides support in the prohibited area.',source:'usac',section:'Rule 1.14, note 8',frames:later('Wall contact','The right shoe presses against the restricted wall.',[...boundaryContacts,c('RF',p.wall,'Weight')],p.wall)},
 {id:'redWall',label:'Red tape: plain wall',boundary:'red',question:'Where red tape is used under this convention, can the athlete smear on plain wall beyond it?',answer:true,explanation:'Yes, where red tape is allowed and no other restriction applies. Red excludes holds and marked features, rather than the plain wall. Red boundaries are not allowed at USA Climbing national events.',source:'usac',section:'Rule 1.14, note 8',frames:later('Smear past red','The right foot uses the bare wall and avoids the excluded hold.',[...boundaryContacts,c('RF',p.wall,'Smear')],p.wall)},
 {id:'redHold',label:'Red tape: hold beyond',boundary:'red',question:'Can the climber use even an otherwise on-color hold beyond this red boundary?',answer:false,explanation:'No. The boundary excludes the hold regardless of its color. The same restriction applies to marked-off volumes and structures.',source:'usac',section:'Rules 1.14 & 8.1',frames:later('Weight a restricted hold','The right shoe stands on a blue hold beyond the red line.',[...boundaryContacts,c('RF',[535,300],'Weight')],[535,300])},
 {id:'onTape',label:'Contact on the tape',boundary:'black',question:'May the athlete place a shoe directly on the boundary marking without using the excluded surface?',answer:true,explanation:'The USA Climbing rule permits using the marking itself. The judge assesses whether the climber uses the restricted surface, gains advantage, or violates safety constraints.',source:'usac',section:'Rule 1.14, note 8',frames:later('Contact the marking','The shoe rests on the tape itself, not the restricted side of the wall.',[...boundaryContacts,c('RF',p.tape,'On tape')],p.tape)}
 ]},
 {title:'Hardware & Safety',intro:'Climb the route, not the wall hardware.',rule:'An empty T-nut is a small threaded hole in the wall where a hold can be attached. Do not put your fingers into it to help you climb. Bolt hangers, quickdraws (rope safety equipment), score signs, and exposed wall edges are not climbing holds. Ask about intended wall features before using them.',scenes:[
 {id:'tnut',label:'Finger in a T-nut',question:'Can the athlete pull on a finger inserted into an empty wall mounting hole?',answer:false,explanation:'No. USA Climbing Rule 8.1(E) prohibits gaining advantage with hands in unused T-nut holes; ASCL separately prohibits fingers in T-nut holes and bolt hangers. A shoe smearing across the wall is not the same as deliberately using hardware with your hand.',source:'usac',section:'Rule 8.1(E); ASCL B.7',frames:later('Pull on wall hardware','Right hand hooks an empty threaded hole for leverage.',[c('LH',p.z),c('RH',p.tnut,'T-nut'),c('LF',p.b),c('RF',p.g)],p.tnut)},
 {id:'edge',label:'Grabbing an open wall edge',question:'Is the outer, unfinished edge of the wall an automatic hold?',answer:false,explanation:'No. Using an open climbing-surface edge for advantage is prohibited in USA Climbing competition. A marked top-out (climbing over the top of the wall) or an allowed built-in corner is different from grabbing an exposed edge.',source:'usac',section:'Rule 8.1(E)',frames:later('Grip outside edge','Right hand grips the exposed outer edge of the wall.',[c('LH',p.z),c('RH',[578,110],'Open edge'),c('LF',p.g),c('RF',p.h)],[578,110])}
 ]},
 {title:'Zones & Tops',intro:'Some competitions have zones and tops; others count completed climbs only. Read the scorecard before you start.',rule:'A zone is a marked scoring hold along the intended sequence, often around a transition between challenges. It does not have to be at the exact halfway height. A top means you finished. Try to earn the zone before moving toward the top. Skipping a zone may be legal, but if you fall without a top or any previously earned scoring hold, you may receive no credit for that attempt. Under USA Climbing rules, show control of the zone and hold the marked finish with both hands in control (or complete a marked top-out). ASCL requires a three-second controlled boulder finish or marked top-out. Some citizens and league rounds have no zone, so you only get credit for finishing. Points may depend on difficulty, assigned point value, or attempts. Check the rules for your event.',scenes:[
 {id:'zone',label:'Controlled zone',scoring:true,question:'Does this movement earn zone credit in a zone-scored round?',answer:true,explanation:'The athlete holds the marked zone with control using a hand. Under USA Climbing rules, successfully moving from that hold to a stable position farther up the climb can also count.',source:'usac',section:'Rule 9.7',frames:later('Establish the zone','The right hand grips the blue zone and the climber gets steady.',zoneContacts,p.z)},
 {id:'zoneSlap',label:'Fleeting zone touch',scoring:true,question:'Does slapping the zone while falling away earn credit?',answer:false,explanation:'Briefly touching the zone without controlling it or successfully moving farther does not count.',source:'usac',section:'Rule 9.7',frames:later('Touch, then fall','The hand briefly touches the zone while the feet lose contact and the body falls.',[c('LH',[225,160],'In air',true),c('RH',p.z,'Touch'),c('LF',[205,325],'In air',true),c('RF',[390,350],'In air',true)],p.z,'fall')},
 {id:'top',label:'Slow to fast: balance and timing',scoring:true,question:'Does this marked finish earn a top in USA Climbing?',answer:true,explanation:'Both hands independently touch the marked finish and the climber has clear control before time expires. USA Climbing does not impose a universal three-second count. ASCL uses a three-second controlled finish.',source:'usac',section:'Rule 8.5; ASCL C.16',frames:competitionProblems.top.frames,problem:competitionProblems.top},
 {id:'nozone',label:'Top-only scoring (no zone)',scoring:true,noZone:true,question:'In a round with no zone scoring, does controlling an intermediate hold earn zone points?',answer:false,explanation:'No. This example has no zone placard or zone tape. The scorecard only awards credit when the climb is completed, and attempts may affect the score depending on host rules. If you can choose your climbs, finish ones you feel confident on before spending the whole session trying one hard climb.',source:'host',section:'Illustrative top-only scorecard',frames:later('Intermediate progress','The climber controls a high blue hold. There is no zone marker and the top has not yet been reached.',[c('LH',p.f),c('RH',p.z,'No zone'),c('LF',p.b),c('RF',p.g)],p.z)},
 {id:'topMixedHolds',label:'Fast to slow: coordination and accuracy',full:true,mixed:'holds',scoring:true,question:'If blue and yellow holds are both on, does this full ascent earn the top?',answer:true,explanation:'Yes. The example permits both hold colors. The athlete establishes all four points, controls the zone, then matches and controls the top without using the orange or pink features.',source:'host',section:'Example mixed-color briefing; USA Climbing Rule 8.5 for a matched finish',frames:competitionProblems.topMixedHolds.frames,problem:competitionProblems.topMixedHolds},
 {id:'topMixedVolumes',label:'Press to compression: yellow and cyan',full:true,mixed:'volumes',volume:'open',scoring:true,question:'Under this mixed-feature briefing, does the athlete earn both zone and top credit?',answer:true,explanation:'Yes. The yellow holds and cyan volumes are expressly permitted. Notice the separate start tape on each marked volume and the controlled zone before the matched finish.',source:'host',section:'Example mixed-feature briefing',frames:competitionProblems.topMixedVolumes.frames,problem:competitionProblems.topMixedVolumes},
 {id:'topMatched',label:'Tension to precision: shared hands',full:true,start:'match',scoring:true,question:'Is this finish valid after establishing a shared hand start?',answer:true,explanation:'Yes. The two adjacent start strips mark one handhold for both hands. The foot marks are separate. The athlete gets steady on all four marked points, earns the zone, and matches the finish.',source:'usac',section:'Rules 7.5, 8.5 and 9.7',frames:competitionProblems.topMatched.frames,problem:competitionProblems.topMatched},
 {id:'topSharedFeet',label:'Footwork to lock-off: shared feet',full:true,start:'sharedfeet',scoring:true,question:'Do two adjacent tapes on the same foothold still count as two starting points?',answer:true,explanation:'Yes. Both feet establish on the shared foothold before leaving the start. The athlete then controls the zone and finishes with both hands.',source:'usac',section:'Rules 7.5, 8.5 and 9.7',frames:competitionProblems.topSharedFeet.frames,problem:competitionProblems.topSharedFeet},
 {id:'topStartVolume',label:'Volume transfer to press: shared volume',full:true,start:'volumeall',scoring:true,question:'Can the athlete earn the top when all four starting points mark the same volume?',answer:true,explanation:'Yes. All four start markings identify the one designated volume. The athlete establishes on it, moves only after a steady start, controls the zone, and matches the top.',source:'usac',section:'Rules 7.5, 8.5 and 9.7',frames:competitionProblems.topStartVolume.frames,problem:competitionProblems.topStartVolume},
 {id:'topSlap',label:'One-hand finish touch',scoring:true,question:'Is a single hand on the finish while slipping enough for a marked match finish?',answer:false,explanation:'No. Both hands must contact the finish together and demonstrate control for this finish type. Earlier zone credit can remain if it was properly earned.',source:'usac',section:'Rule 8.5',frames:[fromHigh,controlledZone,frame('Touch and lose control','She loses control at the top, but has already earned the zone.',[c('LH',[235,85],'In air',true),c('RH',[340,55],'Touch'),c('LF',[200,240],'In air',true),c('RF',[390,260],'In air',true)],p.t,'fall')]}
 ]}
];

const palette={blue:'#1688ba',yellow:'#e9b72a',orange:'#d67a31',navy:'#20394c'};
const upper=FLASH_AXIS+Math.PI,lower=FLASH_AXIS;
function startFlashes(s:Scene):Flash[]{
 if(s.problem)return s.problem.starts;
 // Keep the markings anchored to the wall and clear of the moving limbs.
 if(s.id==='zoneSlap')return [{x:180,y:208,angle:upper,length:76},{x:329,y:201,angle:lower,length:88},{x:170,y:328,angle:upper,length:60},{x:310,y:329,angle:lower,length:48}];
 if(s.full && s.start==='volumeall')return [...pairFlash(181,223,upper,77),...pairFlash(284,327,lower,46)];
 if(s.full && s.start==='match')return [...pairFlash(208,205,upper,68),{x:175,y:333,angle:lower,length:46},{x:310,y:329,angle:lower,length:48}];
 if(s.full && s.mixed!=='volumes')return [{x:180,y:208,angle:upper,length:76},{x:275,y:198,angle:upper,length:95},...(s.start==='sharedfeet'?pairFlash(245,329,lower,46):[{x:175,y:333,angle:lower,length:46},{x:310,y:329,angle:lower,length:48}])];
 if(s.mixed==='volumes')return [{x:180,y:208,angle:upper,length:76},{x:275,y:198,angle:upper,length:95},{x:175,y:333,angle:lower,length:46},{x:310,y:329,angle:lower,length:48}];
 if(s.start==='match')return [...pairFlash(249,205,upper,94),{x:175,y:333,angle:lower,length:46},{x:310,y:329,angle:lower,length:48}];
 if(s.start==='volumeall')return [...pairFlash(212,191,upper,65),...pairFlash(284,327,lower,46)];
 const shared=s.start==='single'||s.start==='holdonvolume';
 const handFlashes=shared?(s.start==='single'?[{x:239,y:205,angle:upper,length:84}]:pairFlash(239,205,upper,84)):([{x:180,y:208,angle:upper,length:76},{x:320,y:211,angle:lower,length:75}]);
 if(s.start==='single'||s.start==='two')return handFlashes;
 return [...handFlashes,...(s.start==='sharedfeet'?pairFlash(245,329,lower,46):[{x:175,y:333,angle:lower,length:46},{x:310,y:329,angle:lower,length:48}])];
}
function drawWall(ctx:CanvasRenderingContext2D,s:Scene){
 if(s.problem){drawProblem(ctx,s.problem);return;}
 ctx.clearRect(0,0,600,410);wallTerrain(ctx,s.mixed?1:s.volume?2:s.boundary?3:0);
 const blue=s.mixed==='volumes'?palette.yellow:palette.blue;
 if(s.boundary){ctx.fillStyle=s.boundary==='black'?'#17243525':'#bf37401c';ctx.fillRect(487,0,93,378);ctx.fillStyle=s.boundary==='black'?'#202a35':'#bc343c';ctx.fillRect(482,0,10,378)}
 // Contrasting neighboring boulders use realistic plywood fixtures, without
 // suggesting those features are on-route. Keep rules about boundaries clear.
 if(!s.boundary){
  volume(ctx,[[24,222],[57,181],[107,194],[134,244],[64,275],[22,256]],[79,232],orangeVolume,'ridge');
  volume(ctx,[[488,24],[559,39],[550,100],[485,113],[474,71]],[522,63],pinkVolume,'truncated');
 }
 if(s.full){
  // Beveled competition volume supporting the zone hold. For mixed-color
  // examples the allowed cyan volume is separate; otherwise zone tape
  // attaches to the on-route hold and not the underlying neutral volume.
  if(s.mixed!=='volumes')volume(ctx,[[413,140],[478,123],[490,162],[450,213],[405,191]],[443,168],grayVolume,'truncated');
 }

 if(s.volume){
  volume(ctx,[[400,276],[422,224],[448,206],[486,276],[451,299]],[451,249],s.mixed==='volumes'?tealVolume:grayVolume,'ridge');
  if(s.volume==='matching'||s.volume==='offcolor')hold(ctx,468,264,25,15,s.volume==='matching'?blue:palette.orange,.2,'crimp');
  if(s.volume==='excluded'){ctx.strokeStyle='#151e24';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(395,279);ctx.lineTo(444,201);ctx.lineTo(492,279);ctx.closePath();ctx.stroke()}
 }
 if(s.start==='holdonvolume')volume(ctx,[[163,132],[314,136],[320,278],[170,267]],[246,220],grayVolume,'truncated');
 const marks=startFlashes(s);
 for(const mark of marks)flash(ctx,mark);
 if(s.mixed==='volumes'){
  volume(ctx,[[143,343],[167,314],[197,310],[207,346]],[179,333],tealVolume,'ridge');
  volume(ctx,[[278,340],[322,308],[337,345]],[309,336],tealVolume,'pyramid');
 }
 const top:Flash={x:282,y:53,angle:upper,length:39},zone:Flash={x:452,y:155,angle:upper,length:51};
 flash(ctx,top);if(!s.noZone)flash(ctx,zone,ZONE_INK);
 const sharedHands=s.start==='match'||s.start==='single'||s.start==='holdonvolume';
 if(s.start==='volumeall')volume(ctx,[[173,188],[315,188],[335,328],[158,328]],[246,259],blueVolume,'truncated');
 const shapes:[Point,number,number,number,HoldKind][]=[
  [p.e,59,27,-.35,s.full?'comma':'blade'],[p.f,87,48,.45,s.full?'leaf':'dual'],[p.z,76,52,-.22,s.full?'saucer':'scoop'],
  [p.t,103,49,-.09,s.full?'pinchRail':'rail']];
 if(s.id!=='zoneSlap')shapes.push([p.g,38,23,.15,'wedge']);
 if(s.id==='edge')shapes.push([p.h,39,23,-.12,'wedge']);
 if(s.start!=='volumeall'){
  if(s.start==='sharedfeet')shapes.push([[245,329],108,29,0,'pinchRail']);
  else if(s.mixed!=='volumes')shapes.push([p.c,36,20,-.08,'wedge'],[p.d,37,19,.12,'foot']);
  if(sharedHands)shapes.push([[239,205],109,45,.02,s.full?'wave':'scoop']);
  else shapes.push([p.a,65,47,.32,s.full?'wave':'dual'],[p.b,72,43,-.24,s.full?'leaf':'scoop']);
 }
 for(const [at,w,h,ang,kind] of shapes)hold(ctx,...at,w,h,s.mixed==='holds'&&(at===p.f||at===p.b||at===p.d||at===p.t)?palette.yellow:blue,ang,kind);
 hold(ctx,...p.other,39,19,palette.orange,-.18,'jib');
 hold(ctx,79,238,76,51,palette.orange,.3,'wave');hold(ctx,520,67,45,31,'#dc4481',.12,'pinchRail');hold(ctx,52,112,38,24,'#dc4481',-.5,'comma');
 if(s.boundary)hold(ctx,535,300,46,22,blue,.1,'crimp');
 if(s.id==='tnut'){ctx.fillStyle='#506572';ctx.beginPath();ctx.arc(...p.tnut,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17232e';ctx.beginPath();ctx.arc(...p.tnut,4,0,Math.PI*2);ctx.fill()}
 const label=(txt:string,x:number,y:number,align:CanvasTextAlign='left')=>{ctx.font='800 11px system-ui, sans-serif';ctx.textAlign=align;ctx.fillStyle='#263c45';ctx.fillText(txt,x,y)};
 const tag=(txt:string,anchor:Point,tx:number,ty:number,ink:string)=>{
  ctx.font='800 11px system-ui';const width=ctx.measureText(txt).width+13;
  ctx.strokeStyle=ink;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(...anchor);ctx.lineTo(tx+width/2,ty+9);ctx.stroke();
  ctx.fillStyle='#f9fcfd';ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(tx,ty,width,20,3);ctx.fill();ctx.stroke();ctx.textAlign='left';ctx.fillStyle='#1c3447';ctx.fillText(txt,tx+6,ty+14)
 };
 wallDisk(ctx,'TOP',flashEnd(top),14);
 if(!s.noZone)wallDisk(ctx,'ZONE',flashEnd(zone),15);else label('NO ZONE MARKED',435,115,'center');
 // A round placard is attached at the ends of the paired start flashes.
 if(sharedHands){const first=marks[0],end=flashEnd(first);const second=marks.length>1&&s.start!=='single'?flashEnd(marks[1]):end;wallDisk(ctx,'START',[(end[0]+second[0])/2-6,(end[1]+second[1])/2-8],16)}
 label('MAT',22,398);
 if(s.boundary){tag(s.boundary==='black'?'BLACK TAPE':'RED TAPE',[487,28],497,14,s.boundary==='black'?'#202a35':'#bc343c');label(s.boundary==='black'?'WALL + HOLDS OFF':'HOLDS OFF',529,52,'center');if(s.boundary==='red')label('Bare wall allowed',533,65,'center')}
 label(s.start==='two'?'2 HAND START MARKS':s.start==='single'?'ONE MATCHED START':'4 START MARKS',20,26);
 if(s.mixed) label(s.mixed==='holds'?'BLUE + YELLOW ON':'YELLOW + CYAN VOLUMES ON',20,42);
 if(s.volume)tag(s.volume==='excluded'?'VOLUME OFF':'VOLUME',[470,277],491,286,s.volume==='excluded'?'#181f25':'#617b89');
 if(s.start==='volumeall')tag('START VOLUME',[158,302],26,296,'#639f21');
 if(s.start==='holdonvolume')tag('BASE VOLUME',[310,254],344,263,'#617b89');
}
export function drawClimber(ctx:CanvasRenderingContext2D,f:Frame,stable=true,showMechanics=false){
 const get=(n:Contact['limb'])=>f.contacts.find(c=>c.limb===n)!.at;
 const lh=get('LH'),rh=get('RH'),lf=get('LF'),rf=get('RF'),rig=solveBody(f);
 const avg=(a:Point,b:Point):Point=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const hand=avg(lh,rh),foot=avg(lf,rf);
 const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
 // Solve a consistent body with fixed shoulder width, torso length and limb proportions.
 // The wall contact coordinates never change. Reposition hips and shoulders instead of
 // stretching the neck or torso to match a reach.
 const pref:Point=f.weight??[hand[0]*.48+foot[0]*.52,clamp(hand[1]+78,112,342)];
 const preferredAngle=clamp((hand[0]-(f.weight?.[0]??foot[0]))/180,-.58,.58);
 function pose(x:number,y:number,a:number){
  const up:Point=[Math.sin(a),-Math.cos(a)],side:Point=[Math.cos(a),Math.sin(a)],hip:Point=[x,y];
  const off=(q:Point,along:number,across:number):Point=>[q[0]+up[0]*along+side[0]*across,q[1]+up[1]*along+side[1]*across];
  const shoulder=off(hip,51,0),head=off(shoulder,24,0);
  return {hip,shoulder,head,up,side,ls:off(shoulder,0,-19),rs:off(shoulder,0,19),lp:off(hip,0,-13),rp:off(hip,0,13),off};
 }
 const dist=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function cost(x:number,y:number,a:number){
  const q=pose(x,y,a),reach=(a:Point,b:Point,m:number)=>Math.max(0,dist(a,b)-m)**2;
  const flex=(a:Point,b:Point,m:number)=>Math.max(0,m-dist(a,b))**2;
  return ((x-pref[0])**2+(y-pref[1])**2)*.55+(a-preferredAngle)**2*180+
   12*(reach(q.ls,lh,89)+reach(q.rs,rh,89)+reach(q.lp,lf,98)+reach(q.rp,rf,98))+
   .8*(flex(q.ls,lh,30)+flex(q.rs,rh,30)+flex(q.lp,lf,29)+flex(q.rp,rf,29))+
   15*Math.max(0,23-q.head[1])**2+2*Math.max(0,q.hip[1]-357)**2;
 }
 let x=pref[0],y=pref[1],a=preferredAngle,best=cost(x,y,a);
 if(!rig)for(const step of [28,14,7,3.5,1.75]){
  for(let pass=0;pass<2;pass++){
   let bx=x,by=y,ba=a;
   for(const dx of [-step,0,step])for(const dy of [-step,0,step])for(const da of [-step/95,0,step/95]){
    const aa=clamp(a+da,-.72,.72),v=cost(x+dx,y+dy,aa);
    if(v<best){best=v;bx=x+dx;by=y+dy;ba=aa;}
   }
   x=bx;y=by;a=ba;
  }
 }
 if(rig)a=rig.lean;
 const q=pose(x,y,a),hip=rig?.hip??q.hip,shoulder=rig?.shoulder??q.shoulder,head=rig?.head??q.head,ls=rig?.ls??q.ls,rs=rig?.rs??q.rs,lp=rig?.lp??q.lp,rp=rig?.rp??q.rp;
 const off=(v:Point,along:number,across:number):Point=>[v[0]+q.up[0]*along+q.side[0]*across*(rig?Math.cos(rig.turn):1),v[1]+q.up[1]*along+q.side[1]*across*(rig?Math.cos(rig.turn):1)];
 // Two-segment joints: both knees flex outward in the shared-foot start.
 // Prefer a natural outward/downward elbow and avoid crossed, reversed legs.
 function joint(first:Point,last:Point,l1:number,l2:number,side:number,leg:boolean):Point{
  const dx=last[0]-first[0],dy=last[1]-first[1],d=Math.max(.01,Math.hypot(dx,dy));
  if(d>=l1+l2)return [first[0]+dx*l1/(l1+l2),first[1]+dy*l1/(l1+l2)];
  const along=clamp((l1*l1-l2*l2+d*d)/(2*d),0,d);
  const h=Math.sqrt(Math.max(0,l1*l1-along*along)),cx=first[0]+dx/d*along,cy=first[1]+dy/d*along;
  const j1:Point=[cx-dy/d*h,cy+dx/d*h],j2:Point=[cx+dy/d*h,cy-dx/d*h];
  const score=(j:Point)=>side*((j[0]-first[0])*q.side[0]+(j[1]-first[1])*q.side[1])+(leg?0:(j[1]-first[1])*.28);
  return score(j1)>score(j2)?j1:j2;
 }
 const le=rig?.le??joint(ls,lh,44,45,-1,false),re=rig?.re??joint(rs,rh,44,45,1,false),lk=rig?.lk??joint(lp,lf,50,48,-1,true),rk=rig?.rk??joint(rp,rf,50,48,1,true);
 const stroke=(points:Point[],ink:string,w:number)=>{ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.stroke()};
 const ellipse=(p:Point,rx:number,ry:number,fill:string,angle=0)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(p[0],p[1],rx,ry,angle,0,Math.PI*2);ctx.fill()};
 const taper=(u:Point,v:Point,wa:number,wb:number,fill:string|CanvasGradient)=>{const dx=v[0]-u[0],dy=v[1]-u[1],d=Math.max(1,Math.hypot(dx,dy)),nx=dy/d,ny=-dx/d;
  ctx.beginPath();ctx.moveTo(u[0]+nx*wa,u[1]+ny*wa);ctx.lineTo(v[0]+nx*wb,v[1]+ny*wb);ctx.quadraticCurveTo(v[0]+dx/d*wb,v[1]+dy/d*wb,v[0]-nx*wb,v[1]-ny*wb);ctx.lineTo(u[0]-nx*wa,u[1]-ny*wa);ctx.quadraticCurveTo(u[0]-dx/d*wa,u[1]-dy/d*wa,u[0]+nx*wa,u[1]+ny*wa);ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
 const limbShade=(u:Point,v:Point,rad:number,colors:string[])=>{const d=Math.max(1,Math.hypot(v[0]-u[0],v[1]-u[1])),nx=(v[1]-u[1])/d,ny=(u[0]-v[0])/d,g=ctx.createLinearGradient(u[0]-nx*rad,u[1]-ny*rad,u[0]+nx*rad,u[1]+ny*rad);g.addColorStop(0,colors[0]);g.addColorStop(.43,colors[1]);g.addColorStop(1,colors[2]);return g};
 const leg=(h:Point,k:Point,f:Point,toe?:Point)=>{stroke([h,k,f],'#26354a',13);taper(h,k,8.7,6.1,limbShade(h,k,9,['#263547','#58687a','#303d50']));ellipse(k,6.2,6.2,'#34445c');taper(k,f,6,4.3,limbShade(k,f,6,['#27384c','#516277','#2c3c50']));
  const target=toe??f,dx=toe?target[0]-f[0]:f[0]-k[0],dy=toe?target[1]-f[1]:f[1]-k[1],angle=Math.atan2(dy,dx)-Math.PI/2;
  const cx=toe?(f[0]+target[0])/2:f[0],cy=toe?(f[1]+target[1])/2:f[1],len=toe?Math.hypot(dx,dy):11;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.fillStyle='#172b3b';ctx.beginPath();ctx.moveTo(-4.3,-len*.5-4);ctx.quadraticCurveTo(-6,0,-4.7,len*.5);ctx.quadraticCurveTo(0,len*.5+2,4.5,len*.5);ctx.quadraticCurveTo(6,0,3.9,-len*.5-4);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#80a3ba';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-4,-2);ctx.lineTo(4,-3);ctx.stroke();ctx.restore()
 };
 const arm=(s:Point,e:Point,h:Point)=>{stroke([s,e,h],'#895e4b',10);taper(s,e,6.7,4.7,limbShade(s,e,7,['#9a684f','#e1b194','#b1785e']));ellipse(e,4.8,4.8,'#c58b6c');taper(e,h,5,3.4,limbShade(e,h,5,['#ad765a','#ecc2a3','#b67d63']));ellipse(h,5.5,6.8,'#d9ac8c',Math.atan2(h[1]-e[1],h[0]-e[0])-Math.PI/2);};
 ctx.save();
 // Draw the side nearer the wall first, then the side facing the viewer.
 if(rig&&rig.turn<0){leg(rp,rk,rig.ankle[1],rf);arm(rs,re,rh);leg(lp,lk,rig.ankle[0],lf);arm(ls,le,lh)}else{leg(lp,lk,rig?.ankle[0]??lf,rig?lf:undefined);arm(ls,le,lh);leg(rp,rk,rig?.ankle[1]??rf,rig?rf:undefined);arm(rs,re,rh);}
 // Pelvis, tapered athletic tank, shoulder/neck, then hair. Body proportions stay constant.
 ellipse(hip,16*(rig?Math.cos(rig.turn):1),10,'#35465c',a);
 const lsTop=off(shoulder,2,-21),rsTop=off(shoulder,2,21),waistL=off(hip,13,-12),waistR=off(hip,13,12),hemL=off(hip,0,-15),hemR=off(hip,0,15);
 const shirt=ctx.createLinearGradient(lsTop[0],lsTop[1],hemR[0],hemR[1]);shirt.addColorStop(0,'#d06a67');shirt.addColorStop(.45,'#ab4049');shirt.addColorStop(1,'#6e263a');
 ctx.fillStyle=shirt;ctx.beginPath();ctx.moveTo(...lsTop);ctx.quadraticCurveTo(...off(shoulder,6,0),...rsTop);
 ctx.quadraticCurveTo(...off(shoulder,-12,20),...waistR);ctx.quadraticCurveTo(...off(hip,6,12),...hemR);
 ctx.quadraticCurveTo(...off(hip,-5,0),...hemL);ctx.quadraticCurveTo(...off(hip,6,-12),...waistL);
 ctx.quadraticCurveTo(...off(shoulder,-12,-20),...lsTop);ctx.closePath();ctx.fill();
 stroke([off(shoulder,-7,0),off(hip,7,0)],'#ffffff26',1.2);
 // Neck merges into the shoulders rather than floating above a large torso.
 stroke([off(shoulder,1,0),off(head,-12,0)],'#b98064',12);
 ellipse(head,13.5,16.4,'#d0a184',a);
 // Hairline, ears and bun in a back-of-head view.
 ellipse(off(head,-1,-12),2.7,4.2,'#ca9678',a);
 ellipse(off(head,-1,12),2.7,4.2,'#ca9678',a);
 ellipse(off(head,15,0),7.9,7,'#332a31',a);
 ellipse(off(head,15,-1),5.2,4.5,'#493941',a);
 ellipse(off(head,2,0),13.1,14.5,'#352a33',a);
 stroke([off(head,11,-6),off(head,5,-9),off(head,-4,-7)],'#62505a',1);
 stroke([off(head,10,5),off(head,2,7),off(head,-6,3)],'#50404b',.9);
 ctx.restore();
 if(showMechanics&&f.body){ctx.save();ctx.strokeStyle='#b77919';ctx.lineWidth=2;ctx.fillStyle='#fff2c7';ctx.beginPath();ctx.arc(hip[0],hip[1],6,0,Math.PI*2);ctx.fill();ctx.stroke();for(const c of f.contacts.filter(c=>f.body!.support.includes(c.limb)&&!c.free)){ctx.beginPath();ctx.arc(...c.at,12,0,Math.PI*2);ctx.stroke()}ctx.restore()}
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
export const RULE_CHALLENGE_COUNT=topics.reduce((n,x)=>n+x.scenes.length,0);
function useWallAnimation(s:Scene,step:number,playing:boolean,wallOnly:boolean,zoom:boolean,setStep:(n:number)=>void,setPlaying:(b:boolean)=>void,stopAt=s.frames.length-1,guide?:Point,showMechanics=false){
 const f=s.frames[step];const canvas=useRef<HTMLCanvasElement>(null);const [settled,setSettled]=useState<{scene:string;step:number}>({scene:s.id,step});
 const cache=useRef<{scene:string;wall:HTMLCanvasElement;scale:number}|null>(null),previous=useRef<{scene:string;frame:Frame}|null>(null);
 useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;
  const scale=window.matchMedia('(max-width: 740px)').matches&&!zoom?1.5:2;
  const w=600*scale,h=410*scale;
  if(el.width!==w||el.height!==h){el.width=w;el.height=h}
  if(cache.current?.scene!==s.id||cache.current.scale!==scale){const wall=document.createElement('canvas');wall.width=w;wall.height=h;const bg=wall.getContext('2d');if(!bg)return;bg.setTransform(scale,0,0,scale,0,0);drawWall(bg,s);cache.current={scene:s.id,wall,scale}}
  const {wall}=cache.current;const paint=(frame:Frame,stable=true)=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(wall,0,0);ctx.setTransform(scale,0,0,scale,0,0);if(guide){ctx.save();ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(...guide,19,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#225f40';ctx.lineWidth=2.5;ctx.setLineDash([4,3]);ctx.stroke();ctx.restore()}if(!wallOnly)drawClimber(ctx,frame,stable,showMechanics)};
  const prior=previous.current;previous.current={scene:s.id,frame:f};let id=0;
  if(wallOnly||!playing||!prior||prior.scene!==s.id||prior.frame===f||window.matchMedia('(prefers-reduced-motion: reduce)').matches){paint(f);setSettled({scene:s.id,step});return}
  let start=0;const tick=(now:number)=>{if(!start)start=now;const t=Math.min(1,(now-start)/(f.transitionMs??380)),v=t*t*(3-2*t);
   if(t>=1){paint(f);setSettled({scene:s.id,step});return}
   if(f.body&&prior.frame.body){paint(interpolateClimb(prior.frame,f,t),false);id=requestAnimationFrame(tick);return}
   const contacts=f.contacts.map((end)=>{const from=prior.frame.contacts.find(x=>x.limb===end.limb)!.at;const delta=Math.hypot(end.at[0]-from[0],end.at[1]-from[1]);return {...end,at:[from[0]+(end.at[0]-from[0])*v,from[1]+(end.at[1]-from[1])*v-Math.sin(Math.PI*v)*Math.min(15,delta*.13)] as Point}});
   const weight=f.weight&&prior.frame.weight?[prior.frame.weight[0]+(f.weight[0]-prior.frame.weight[0])*v,prior.frame.weight[1]+(f.weight[1]-prior.frame.weight[1])*v] as Point:f.weight;paint({...f,contacts,weight},false);id=requestAnimationFrame(tick)};
  id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)
 },[s,f,playing,wallOnly,zoom,guide,showMechanics]);
 useEffect(()=>{if(!playing)return;const timer=window.setTimeout(()=>{if(step<stopAt)setStep(step+1);else setPlaying(false)},Math.max(f.holdMs??1250,(f.transitionMs??380)+250));return()=>window.clearTimeout(timer)},[playing,step,s,f,stopAt]);
 return {canvas,settledStep:settled.scene===s.id?Math.min(step,settled.step):0};
}
function ProblemStage({problem,step}:{problem:Problem;step:number}){
 const earned=step>=problem.zoneIndex,finished=step===problem.frames.length-1;
 return <div className="problem-stage" aria-label="Movement phases">
  <div className={step<problem.zoneIndex?'phase-active':''}><small>Start to zone</small><strong>{problem.first}</strong></div>
  <div className={'zone-status '+(earned?'zone-earned':'')}><small>{finished?'Zone earned':earned?'Zone earned':'Zone ahead'}</small><strong>{earned?'✓':'●'}</strong></div>
  <div className={step>problem.zoneIndex?'phase-active':''}><small>Zone to top</small><strong>{problem.second}</strong></div>
 </div>
}
// Keep the visible badge and its leader off the actual rendered athlete,
// scoring disks and tape. The larger transparent touch target can extend
// into empty space without covering the art.
type ReadingMarker={pos:Point;leader:string;tip:Point|null;clear:boolean};
function readingMarkers(q:ReadingDecision,p:Problem):ReadingMarker[]{
 const W=600,H=410,mask=document.createElement('canvas');mask.width=W;mask.height=H;
 const ctx=mask.getContext('2d',{willReadFrequently:true})!;
 drawClimber(ctx,p.frames[q.before],true);
 ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=13;ctx.lineCap='round';
 for(const m of [...p.starts,p.zone,p.top]){ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(...flashEnd(m));ctx.stroke()}
 const disk=(pt:Point,r:number)=>{ctx.beginPath();ctx.arc(...pt,r,0,Math.PI*2);ctx.fill()};
 const first=flashEnd(p.starts[0]);disk([Math.max(20,first[0]-13),Math.max(55,first[1]-10)],19);disk(flashEnd(p.zone),18);disk(flashEnd(p.top),17);
 for(const [x,y] of [[51,145],[55,255],[551,57],[542,301]])ctx.fillRect(x-21,y-8,42,16);
 const pixels=ctx.getImageData(0,0,W,H).data;
 const stride=W+1,integral=new Uint32Array(stride*(H+1));
 for(let y=0;y<H;y++){let row=0;for(let x=0;x<W;x++){row+=pixels[(y*W+x)*4+3]>24?1:0;integral[(y+1)*stride+x+1]=integral[y*stride+x+1]+row}}
 const occupied=(x:number,y:number,r:number)=>{
  const x1=Math.max(0,Math.floor(x-r)),y1=Math.max(0,Math.floor(y-r)),x2=Math.min(W,Math.ceil(x+r)),y2=Math.min(H,Math.ceil(y+r));
  return integral[y2*stride+x2]-integral[y1*stride+x2]-integral[y2*stride+x1]+integral[y1*stride+x1];
 };
 const d=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const holds=p.grips.map(g=>g.at),placed:ReadingMarker[]=[];
 // At 320px the 44px touch area is roughly 105 wall units.
 const inset=57,rad=33,sep=111;
 const positions:Point[]=[];
 for(let y=57;y<=351;y+=14)for(let x=inset;x<=W-inset;x+=14)positions.push([x,y]);
 for(const opt of q.choices){
  let best:Point=[57,57],bestScore=Infinity,bestClear=false;
  for(const pos of positions){
   const hit=occupied(...pos,rad),overlap=placed.some(a=>Math.abs(a.pos[0]-pos[0])<sep&&Math.abs(a.pos[1]-pos[1])<sep);
   const textOverlap=pos[1]<74&&(pos[0]<180||pos[0]>460);
   const score=d(pos,opt.at)+Math.max(0,48-d(pos,opt.at))*60+hit*280+(overlap?1000000:0)+(textOverlap?160:0)
    +holds.reduce((n,a)=>n+Math.max(0,33-d(pos,a))*2,0)
    +q.choices.filter(c=>c!==opt).reduce((n,c)=>n+Math.max(0,35-d(pos,c.at))*5,0);
   if(score<bestScore){best=pos;bestScore=score;bestClear=hit===0&&!overlap}
  }
  // Break the dotted leader where it would cross a limb or tape. The last
  // unobstructed part of the leader points to the target, even if a shoe
  // or hand is already contacting it.
  const length=d(best,opt.at),steps=Math.max(1,Math.ceil(length/3));let leader='',drawing=false,tip:Point|null=null;
  for(let i=0;i<=steps;i++){
   const t=i/steps,x=best[0]+(opt.at[0]-best[0])*t,y=best[1]+(opt.at[1]-best[1])*t;
   if(occupied(x,y,3)){drawing=false;continue}
   leader+=(drawing?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' ';drawing=true;tip=[x,y]
  }
  placed.push({pos:best,leader,tip:tip&&d(tip,opt.at)<15?tip:null,clear:bestClear});
 }
 return placed;
}
const readingLetter=(i:number)=>String.fromCharCode(65+i);
export function MovementPreview(){
 const problems=Object.entries(competitionProblems) as [ProblemId,Problem][];
 const [index,setIndex]=useState(0),[step,setStep]=useState(0),[playing,setPlaying]=useState(false),[wallOnly,setWallOnly]=useState(false);
 const [mode,setMode]=useState<'challenge'|'watch'>('challenge'),[question,setQuestion]=useState(0),[choice,setChoice]=useState<number|null>(null),[revealed,setRevealed]=useState(false),[hint,setHint]=useState(false);
 const {progress,mark}=useLearningProgress();
 const decisionRef=useRef<HTMLDivElement>(null);const [bodyGuide,setBodyGuide]=useState(false);
 const focusDecision=()=>requestAnimationFrame(()=>decisionRef.current?.scrollIntoView({block:'start',behavior:'instant'}));
 const [id,problem]=problems[index],f=problem.frames[step],qs=routeDecisions[id],q=qs[question];
 const end=question+1<qs.length?qs[question+1].before:problem.frames.length-1;
 const scene=topics.flatMap(t=>t.scenes).find(s=>s.id===id)!;
 const {canvas,settledStep}=useWallAnimation(scene,step,playing,wallOnly,false,setStep,setPlaying,mode==='challenge'?end:problem.frames.length-1,mode==='challenge'&&revealed?q.choices[q.correct].at:undefined,mode==='watch'&&bodyGuide);
 const finished=revealed&&!playing&&settledStep>=end;
 const readingId='read-'+id+'-'+question;
 const completed=qs.filter((_,i)=>progress.movement?.includes('read-'+id+'-'+i)).length;
 const markers=useMemo(()=>readingMarkers(q,problem),[q,problem]);
 useEffect(()=>{if(mode==='challenge'&&finished&&!progress.movement?.includes(readingId))mark('movement',readingId)},[mode,finished,readingId,progress,mark]);
 function resetQuestion(n:number,route:ProblemId=id){
   setPlaying(false);setWallOnly(false);setQuestion(n);setChoice(null);setRevealed(false);setHint(false);setStep(routeDecisions[route][n].before);
 }
 const select=(i:number)=>{setIndex(i);resetQuestion(0,problems[i][0]);if(mode==='challenge'&&window.innerWidth<=660)focusDecision()};
 function switchMode(m:'challenge'|'watch'){if(m===mode)return;setMode(m);resetQuestion(0);if(m==='challenge'&&window.innerWidth<=660)focusDecision()}
 function reveal(){setWallOnly(false);setRevealed(true);setStep(q.before+1);setPlaying(true);if(window.innerWidth<=660)focusDecision()}
 function choose(i:number){if(revealed)return;setChoice(i);if(i===q.correct)reveal();if(window.innerWidth<=660)focusDecision()}
 const choiceResult=choice===null?null:q.choices[choice];
 const answered=mode==='challenge'&&(revealed||choice!==null);
 return <section className={'movement-preview '+(mode==='challenge'?'reading-challenge-mode':'')+(answered?' reading-answered':'')+(revealed?' reading-revealed':'')}>
  <h3>Read a Competition Boulder</h3>
  <p>Read the tape, compare the grip quality and direction, and decide which hand or foot to move. Some climbs are monochromatic (one hold color); others use multiple colors or designated volumes. Orange and pink holds labeled OTHER belong to different climbs in these examples. Ask the judge, host, or routesetter which holds and features are on before starting if you are unsure.</p>
  <div className="reading-mode" role="group" aria-label="Route reading mode"><button aria-pressed={mode==='challenge'} onClick={()=>switchMode('challenge')}><ScanEye size={17}/> Solve the Boulder</button><button aria-pressed={mode==='watch'} onClick={()=>switchMode('watch')}><Play size={17}/> Watch Full Ascent</button></div>
  <label className="movement-select">Choose a movement sequence<select value={index} onChange={e=>select(Number(e.target.value))}>{problems.map(([id,p],i)=><option key={id} value={i}>{p.name}</option>)}</select></label>
  {mode==='challenge'&&<div className="reading-decision-header" ref={decisionRef}><div className="reading-decision-meta"><span className="reading-kicker">Decision {question+1} of {qs.length}</span><span>{completed}/{qs.length} reviewed</span></div><div className="reading-pips" aria-label="Route decision progress">{qs.map((_,i)=><span key={i} className={(i===question?'current ':'')+(progress.movement?.includes('read-'+id+'-'+i)?'reviewed':'')}>{progress.movement?.includes('read-'+id+'-'+i)?<CheckCircle2 size={14}/>:i+1}</span>)}</div><h4>{id==='top'&&question===0?'Which hand would you move?':'Choose the next '+limbNames[q.limb]}</h4><p>{q.prompt}</p><span className={'reading-score-pill '+(settledStep>=problem.zoneIndex?'earned':'')}>{settledStep>=problem.zoneIndex?'✓ Zone earned':'Zone ahead'}</span></div>}
  <div className="movement-problem"><div className="rule-visual">
   <div className="start-mark-toolbar"><span><i className="tape-key start-tape"/><strong>4 start marks · {problem.colors}</strong></span><button type="button" className="outline" disabled={mode==='challenge'&&playing} aria-pressed={wallOnly} onClick={()=>{setPlaying(false);setWallOnly(!wallOnly)}}>{wallOnly?'Show Climber':'Inspect Tape'}</button></div>
   <div className="rule-diagram reading-wall"><canvas ref={canvas} width={1200} height={820} role="img" aria-label={wallOnly?'Wall with four diagonal start tapes, zone and top.':mode==='challenge'&&!revealed?'Current climber position; choose '+limbNames[q.limb]+' placement.':f.description}/>
   {mode==='challenge'&&!revealed&&!wallOnly&&<div className="reading-markers">
    <svg className="reading-leaders" viewBox="0 0 600 410" preserveAspectRatio="none" aria-hidden="true">{q.choices.map((c,i)=><g key={i} className={choice===i?'chosen':''}><path d={markers[i].leader} fill="none" stroke="#fff" strokeWidth="4"/><path d={markers[i].leader} fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="4 2"/>{markers[i].tip&&<circle cx={markers[i].tip![0]} cy={markers[i].tip![1]} r="3.3" stroke="#fff" strokeWidth="1.5" fill="none"/>}</g>)}</svg>
    {q.choices.map((c,i)=><button key={i} type="button" className={'reading-marker '+(choice===i?'chosen':'')} style={{left:markers[i].pos[0]/6+'%',top:markers[i].pos[1]/4.1+'%'}} data-clear={markers[i].clear} onClick={()=>choose(i)} aria-label={readingLetter(i)+': '+c.label} aria-pressed={choice===i}><span>{readingLetter(i)}</span></button>)}
   </div>}
   </div>
   {mode==='watch'?<div className="frame-controls"><button className="outline" disabled={step===0} onClick={()=>{setPlaying(false);setStep(step-1)}} aria-label="Previous movement frame"><ChevronLeft size={17}/></button><button className="outline" onClick={()=>{if(step===problem.frames.length-1)setStep(0);setWallOnly(false);setPlaying(!playing)}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play movement'}</button><button className="outline" disabled={step===problem.frames.length-1} onClick={()=>{setPlaying(false);setStep(step+1)}} aria-label="Next movement frame"><ChevronRight size={17}/></button><button className="outline" onClick={()=>{setPlaying(false);setStep(0)}} aria-label="Reset movement"><RotateCcw size={16}/></button><button className="outline" aria-pressed={bodyGuide} onClick={()=>setBodyGuide(!bodyGuide)}>{bodyGuide?'Hide support':'Show support'}</button></div>:<div className="reading-wall-note">{revealed?(playing?'Playing: '+f.title:f.title):'Orange / pink = other climbs. Tap A, B, or C.'}</div>}
  </div><div className={'movement-notes '+(mode==='challenge'&&!revealed?'reading-waiting':'')}><small className="frame-counter">{step+1}/{problem.frames.length} frames</small>
   {mode==='challenge'?
   <>{revealed&&<ProblemStage problem={problem} step={settledStep}/>}
   {!revealed&&<div className="reading-options" role="group" aria-label={'Choose the next '+limbNames[q.limb]}>{q.choices.map((c,i)=><button type="button" key={i} onClick={()=>choose(i)} aria-pressed={choice===i} className={choice===i?'chosen':''}><span className="reading-option-letter">{readingLetter(i)}</span><span>{c.label}</span><ArrowRight size={17}/></button>)}</div>}
   {!revealed&&<div className="reading-hint"><button className="hint-button" onClick={()=>setHint(!hint)} aria-expanded={hint}><Lightbulb size={16}/> {hint?'Hide hint':'Need a hint?'}</button>{hint&&<p>{q.hint}</p>}</div>}
   {!revealed&&choiceResult&&<div className={'reading-feedback '+(choiceResult.tag==='off-route'?'illegal':'alternative')} role="status"><strong>{choiceResult.tag==='off-route'?'Not on this problem':'Consider the body position'}</strong><p>{choiceResult.feedback}</p><div className="reading-wrong-actions"><button className="outline" onClick={()=>{setChoice(null);setHint(false);focusDecision()}}>Try another</button><button className="outline" onClick={reveal}><Play size={16}/> Show suggested movement</button></div></div>}
   {revealed&&<div className="reading-feedback good" role="status"><strong>{choice===q.correct?'Good read!':'One possible beta'}</strong><p><b>{readingLetter(q.correct)}. {q.choices[q.correct].label}</b></p><p>{q.choices[q.correct].feedback}</p><div className="reading-current"><b>{f.title}</b><p>{f.description}</p></div></div>}
   {revealed&&<div className="reading-next">
     <button className={'reading-continue '+(question+1===qs.length?'reading-finished':'')} onClick={()=>{if(!progress.movement?.includes(readingId))mark('movement',readingId);if(question+1<qs.length){resetQuestion(question+1);focusDecision()}else{select((index+1)%problems.length);focusDecision()}}}>{question+1<qs.length?'Next decision':'Next boulder'} <ArrowRight size={18}/></button>
     <button className="outline" onClick={()=>{resetQuestion(question);focusDecision()}}><RotateCcw size={16}/> Retry decision</button>
    </div>}
   </>:<><h4>{problem.terrain}</h4><ProblemStage problem={problem} step={settledStep}/><strong>{f.title}</strong><p className="movement-caption">{f.description}</p>{bodyGuide&&f.body&&<div className="movement-load"><strong>Body Position &amp; Support</strong><p>{f.body.cue}</p><small>Gold rings: supporting contacts. Gold dot: pelvis position. This illustration does not measure actual contact forces.</small></div>}<div className="movement-questions"><p><b>Question 1:</b> {problem.question1}</p><p><b>Question 2:</b> {problem.question2}</p></div></>}
   <p className="smallprint">These are suggested movements, not the only legal beta. Compare the grip you keep with the one you release, the direction of pull, and your foot pressure. Athletes may use different sequences based on height, reach, strength, and flexibility. Follow the actual event briefing for tape, colors, and scoring.</p>
  </div></div>
  <details className="reading-references"><summary><BookOpen size={17}/> World Cup Routesetting & Equipment References <ChevronRight size={16}/></summary><p>These are original teaching boulders based on competition movement styles, not replicas of actual World Cup problems. Watch the official and setter-produced references to compare how athletes solve the movement. Switch to Watch Full Ascent and select Show Support to see the intended load path. Body position is illustrative; a physical set must be forerun to verify friction, reach and movement for different athletes.</p><ul>{readingReferences.map(r=><li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.name} <ExternalLink size={13}/></a><small>{r.detail}</small></li>)}</ul></details>
 </section>
}
export function RulesLab(){
 const [zoom,setZoom]=useState(false);const [wallOnly,setWallOnly]=useState(false);const [topic,setTopic]=useState(0);const [scene,setScene]=useState(0);const [step,setStep]=useState(0);const [playing,setPlaying]=useState(false);const [guess,setGuess]=useState<boolean|null>(null);const [hint,setHint]=useState(false);const {progress,mark}=useLearningProgress();const completed=progress.rules||[];const header=useRef<HTMLDivElement>(null);
 const t=topics[topic],s=t.scenes[scene],f=s.frames[step];const {canvas,settledStep}=useWallAnimation(s,step,playing,wallOnly,zoom,setStep,setPlaying);
 function choose(i:number,j=0){setTopic(i);setScene(j);setStep(0);setPlaying(false);setWallOnly(false);setGuess(null);setHint(false);setZoom(false)}
 function answer(a:boolean){setGuess(a);if(a===s.answer)mark('rules',s.id)}
 function advance(dir:number){
  let i=topic,j=scene+dir;
  if(j>=topics[i].scenes.length){i=(i+1)%topics.length;j=0}
  if(j<0){i=(i+topics.length-1)%topics.length;j=topics[i].scenes.length-1}
  choose(i,j);header.current?.scrollIntoView({block:'start',behavior:'auto'});
 }
 const total=RULE_CHALLENGE_COUNT;
 const index=topics.slice(0,topic).reduce((n,x)=>n+x.scenes.length,0)+scene;
 return <div className="rules-lab rule-challenges">
  <div className="rules-intro"><div><h3><ScanEye size={22}/> Make a Judge's Call</h3><p>Look at the climber's contacts and the marked holds. Decide whether the attempt should count.</p></div><div className="rule-meter"><LessonMeter done={completed.length} total={total}/></div></div>
  <div className="rule-topics" role="group" aria-label="Choose a rules topic">{topics.map((x,i)=>{const solved=x.scenes.filter(sc=>completed.includes(sc.id)).length;return <button key={x.title} data-topic={i} aria-pressed={topic===i} className={topic===i?'selected':''} onClick={()=>{choose(i);if(window.innerWidth<=960)header.current?.scrollIntoView({block:"start",behavior:"auto"})}}><span>{x.title}</span><small>{solved}/{x.scenes.length}</small></button>})}</div>
  <div className="rule-layout">
   <div className="rule-sidebar"><h4>{t.title}</h4><p>{t.intro}</p><div className="rule-scene-pips challenge-pips" aria-label="Choose a practice example">{t.scenes.map((x,i)=><button key={x.id} className={(scene===i?'active ':'')+(completed.includes(x.id)?'solved':'')} aria-pressed={scene===i} aria-label={'Example '+(i+1)+(completed.includes(x.id)?', completed':'')} onClick={()=>{choose(topic,i);header.current?.scrollIntoView({block:"start",behavior:"auto"})}}>{completed.includes(x.id)?<CheckCircle2 size={16}/>:i+1}</button>)}</div>
   <details className="rule-browse"><summary>Browse Example Names</summary><div className="rule-scenes">{t.scenes.map((x,i)=><button key={x.id} className={scene===i?'selected':''} aria-pressed={scene===i} onClick={()=>{choose(topic,i);header.current?.scrollIntoView({block:"start",behavior:"auto"})}}><span>{x.label}</span>{completed.includes(x.id)?<CheckCircle2 size={16}/>:<ChevronRight size={16}/>}</button>)}</div></details>
   <details className="rule-reference"><summary><BookOpen size={16}/> Rule Reference</summary><p>{t.rule}</p>{topic===0&&<p><strong>Before you pull on:</strong> find all the start markings. Check whether they mark a hold or a volume. Get steady on the marked points before moving.</p>}</details>
   </div>
   <div className="rule-activity" ref={header}>
    <div className="rule-diagram-head"><div><span className="challenge-label">Challenge {index+1} of {total}</span><h4>{s.question}</h4></div><span className="frame-counter">{step+1}/{s.frames.length} frames</span></div>
    <div className="rule-practice-grid">
     <div className="rule-visual">
      <div className="start-mark-toolbar"><span><i className="tape-key start-tape"/><strong>{startMarkDescription(s)}</strong></span><button type="button" className="outline" aria-pressed={wallOnly} onClick={()=>{setPlaying(false);setWallOnly(!wallOnly)}}>{wallOnly?"Show Climber":"Inspect Tape"}</button></div>
      <div className={"rule-diagram "+(zoom?"zoomed":"")}><canvas ref={canvas} width={1200} height={820} role="img" aria-label={`${wallOnly?'Wall without climber.':f.description} ${startMarkDescription(s)} in green; the top is also green${s.noZone?'.':', and zone tape is magenta.'} Tape is on the wall behind the athlete.`}/></div>
    <p className="start-tape-note">Tape is fixed to the wall, behind the climber. Inspect Tape shows the markings without the athlete.</p><div className="frame-controls"><button className="outline" disabled={step===0} onClick={()=>{setPlaying(false);setStep(step-1)}} aria-label="Previous frame"><ChevronLeft size={17}/></button><button className="outline" onClick={()=>{if(step===s.frames.length-1)setStep(0);setWallOnly(false);setPlaying(!playing)}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play movement'}</button><button className="outline" disabled={step===s.frames.length-1} onClick={()=>{setPlaying(false);setStep(step+1)}} aria-label="Next frame"><ChevronRight size={17}/></button><button className="outline reset-frame" onClick={()=>{setStep(0);setPlaying(false);setGuess(null)}} aria-label="Reset example"><RotateCcw size={16}/></button></div>
     </div>
     <div className="rule-answer-panel">
    {s.problem&&<ProblemStage problem={s.problem} step={settledStep}/>}<p className="frame-caption">{f.description}</p>
    <div className="rule-question"><div className="judge-heading"><h4>Your Call</h4>{step!==s.frames.length-1&&<button className="hint-button" onClick={()=>{setPlaying(false);setStep(s.frames.length-1)}}>Inspect Final Position <ArrowRight size={15}/></button>}</div>
    <div className="judge-buttons"><button disabled={step!==s.frames.length-1} onClick={()=>answer(true)} aria-pressed={guess===true} className={'judge-yes '+(guess===true?'chosen':'')}><CheckCircle2 size={23}/> Yes, Allowed</button><button disabled={step!==s.frames.length-1} onClick={()=>answer(false)} aria-pressed={guess===false} className={'judge-no '+(guess===false?'chosen':'')}><XCircle size={23}/> No, Not Allowed</button></div>{step!==s.frames.length-1&&<p className="frame-hint">View the final frame before deciding.</p>}
    <div className="challenge-hint"><button className="hint-button" onClick={()=>setHint(!hint)} aria-expanded={hint}><Lightbulb size={16}/> {hint?'Hide hint':'Need a hint?'}</button>{hint&&<p>{t.intro} Look at the last frame and the specific rule in the reference. Do not assume all event markings mean the same thing.</p>}</div>
    {guess!==null&&<div className={'verdict challenge-feedback '+(guess===s.answer?'correct':'tryagain')} role="status"><strong>{guess===s.answer?'Correct call.':'Why your call is not correct'}</strong><p className="judge-decision"><b>Judge's decision:</b> {s.answer?'Allowed.':'Not allowed.'} {guess!==s.answer?(guess?'You marked this attempt as allowed, but the indicated action breaks the stated rule.':'You marked this attempt as invalid, but the indicated action meets the stated rule.'):''}</p><p><b>What to look for:</b> {s.explanation}</p><a href={linkFor(s)} target="_blank" rel="noreferrer">{sourceName(s)} · {s.section} <ExternalLink size={13}/></a></div>}</div>
    <div className="challenge-navigation"><button className="outline" onClick={()=>advance(-1)} disabled={index===0}><ChevronLeft size={17}/> Previous</button><button className="challenge-next" onClick={()=>advance(1)}>{index===total-1?'Review challenges':'Next challenge'} <ArrowRight size={18}/></button></div>
     </div>
    </div>
    <details className="rule-diagram-details" open={zoom||undefined}><summary>Diagram tools, markings &amp; frames</summary>
    <div className="diagram-tools"><button className="outline" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?"Fit diagram":"Enlarge diagram"}</button>{zoom&&<span>Scroll across the diagram to see the details.</span>}</div>    <div className="rule-key"><span><i className="hold-key blue" style={s.mixed==='volumes'?{background:palette.yellow}:undefined}/>{s.mixed==='volumes'?'Yellow holds':'Blue holds'}</span>{s.mixed&&<span><i className="hold-key" style={{background:s.mixed==='holds'?palette.yellow:'#3bb1be'}}/>{s.mixed==='holds'?'Yellow holds allowed':'Cyan volumes allowed'}</span>}<span><i className="hold-key orange"/>Other climb (orange or pink holds / volumes)</span><span><i className="tape-key start-tape"/>Start / top tape ({startMarkCount(s)} start marks)</span>{!s.noZone&&<span><i className="tape-key zone-tape"/>Zone tape</span>}<span><i className="contact-key"/>Contact</span>{s.boundary&&<span><i className="tape-key" style={{background:s.boundary==='black'?'#202a35':'#bc343c'}}/>{s.boundary==='black'?'Black: no wall or holds past line':'Red: no holds or marked features past line'}</span>}</div>
    <div className="frame-dots">{s.frames.map((x,i)=><button key={x.title} className={i===step?'current':''} onClick={()=>{setPlaying(false);setStep(i)}} aria-pressed={i===step}>{i+1}. {x.title}</button>)}</div>
    </details>
   </div>
  </div>
  <details className="lesson-reference"><summary>Hold and Volume References <ChevronRight size={16}/></summary><p>Actual competition walls can mix large fiberglass macros (oversized holds), sloping pinches, low-profile screw-ons, and textured plywood volumes. The diagrams use original illustrations based on these product families. Compare the shapes in the manufacturers' catalogs:</p><ul><li><a href="https://www.flathold.com/floating-point/" target="_blank" rel="noreferrer">Flathold Floating Point</a> (low-profile comma-shaped macros), plus <a href="https://www.flathold.com/wp-content/uploads/FLA-CatalogueFlathold_US.pdf#page=158" target="_blank" rel="noreferrer">Golden Leaves V.06</a> (asymmetric leafy profiles), Mephisto dual-texture slopers and Tsunami standing-wave profiles in the <a href="https://www.flathold.com/catalog-macros/" target="_blank" rel="noreferrer">macro catalog</a>.</li><li><a href="https://www.blocz.de/en/produkte-volumen-blocz/volumen/" target="_blank" rel="noreferrer">Blocz wooden volumes</a> (asymmetric triangles, rectangles, chips, arrows and other shaped volumes).</li><li><a href="https://walltopia.com/products/climbing-holds-and-volumes/" target="_blank" rel="noreferrer">Walltopia holds and plywood volumes</a>.</li></ul><p>Check which part of the feature the tape marks. A hold screwed onto a volume and the underlying volume are not necessarily marked together.</p></details>
 <p className="smallprint">LH/RH = left/right hand; LF/RF = left/right foot. Always listen to the judge and review the event briefing, as rules may differ by organizer. <a href={policies} target="_blank" rel="noreferrer">Current rules and amendments</a> · <a href={ascl} target="_blank" rel="noreferrer">ASCL rules</a>.</p>
 </div>
}
