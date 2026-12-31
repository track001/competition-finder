import {hold,type HoldKind} from './HoldRender';
import {wallTerrain,volume,grayVolume,tealVolume,blueVolume,orangeVolume,pinkVolume,flash,flashEnd,pairFlash,wallDisk,FLASH_AXIS,ZONE_INK,type Flash,type VolumeProfile} from './CompetitionWall';

export type Point=[number,number];
export type Limb='LH'|'RH'|'LF'|'RF';
export type Contact={limb:Limb;at:Point;note?:string;free?:boolean};
export type Frame={title:string;description:string;contacts:Contact[];focus?:Point;motion?:'fall'|'reach';transitionMs?:number;holdMs?:number;zone?:boolean};
type Grip={at:Point;w:number;h:number;angle:number;kind:HoldKind;color:string};
type Feature={corners:Point[];peak:Point;colors:string[];profile:VolumeProfile};
export type Problem={name:string;terrain:string;first:string;second:string;question1:string;question2:string;theme:number;grips:Grip[];volumes:Feature[];starts:Flash[];zone:Flash;top:Flash;frames:Frame[];zoneIndex:number;colors:string};
const B='#1688ba',Y='#e9b72a',upper=FLASH_AXIS+Math.PI,lower=FLASH_AXIS;
const grip=(at:Point,w:number,h:number,kind:HoldKind,angle=0,color=B):Grip=>({at,w,h,kind,angle,color});
const feature=(corners:Point[],peak:Point,colors=grayVolume,profile:VolumeProfile='pyramid'):Feature=>({corners,peak,colors,profile});
const mark=(at:Point,angle:number,length=60):Flash=>({x:at[0],y:at[1],angle,length});
const pose=(lh:Point,rh:Point,lf:Point,rf:Point):Contact[]=>[{limb:'LH',at:lh},{limb:'RH',at:rh},{limb:'LF',at:lf},{limb:'RF',at:rf}];
function beat(title:string,description:string,pts:[Point,Point,Point,Point],transitionMs=480,opts:{zone?:boolean;focus?:Point;holdMs?:number}={}):Frame{
 const contacts=pose(...pts);if(opts.zone&&opts.focus){const hand=contacts.find(c=>c.limb.endsWith('H')&&c.at===opts.focus);if(hand)hand.note='Control'}
 return {title,description,contacts,transitionMs,holdMs:opts.holdMs??(opts.zone?1750:1150),zone:opts.zone,focus:opts.focus};
}
const finish=(l:Point,r:Point,lf:Point,rf:Point):Frame=>beat('Match and control the top','Both hands are steady on the marked finish. The judge can award the top.',[l,r,lf,rf],420,{holdMs:1600,focus:[(l[0]+r[0])/2,(l[1]+r[1])/2]});
function make(p:Omit<Problem,'zoneIndex'>):Problem{
 const zoneIndex=p.frames.findIndex(f=>f.zone);
 if(zoneIndex<2||zoneIndex>=p.frames.length-2)throw new Error('A full ascent needs a controlled middle zone.');
 return {...p,zoneIndex};
}
// The first scoring section and the finish section have different movement
// demands. These are original, illustrative boulders, not actual event sets.
const slab=(()=>{
 const a:Point=[168,240],b:Point=[283,229],c:Point=[166,326],d:Point=[298,330],e:Point=[217,192],f:Point=[257,278],z:Point=[350,161],j:Point=[320,217],k:Point=[378,102],t:Point=[449,55],tl:Point=[433,55],tr:Point=[466,55];
 return make({name:'Slow to fast',terrain:'Slab to vertical',first:'Balance & precision',second:'Timing & commitment',question1:'Can you transfer weight onto small feet without pulling harder?',question2:'Can you commit to a quicker reach after balancing?',theme:0,colors:'Blue holds',
 grips:[grip(a,63,30,'pinchRail',-.2),grip(b,56,35,'leaf',.4),grip(c,31,13,'jib'),grip(d,34,17,'wedge'),grip(e,52,23,'crimp',-.3),grip(f,30,15,'foot'),grip(z,68,39,'scoop',-.18),grip(j,31,15,'wedge'),grip(k,55,24,'blade',-.6),grip(t,105,35,'rail',.12)],
 volumes:[feature([[184,290],[260,252],[284,310]],[245,282]),feature([[310,205],[355,121],[392,173]],[351,164],grayVolume,'ridge')],
 starts:[mark(a,upper,70),mark([297,230],lower,62),mark(c,lower,46),mark(d,lower,43)],zone:mark([365,158],lower,55),top:mark([472,55],lower,58),
 frames:[beat('Establish four points','Get still on all four start markings.',[a,b,c,d]),beat('Slow weight transfer','Bring the left hand to the small edge. Keep the feet established.',[e,b,c,d],650),beat('Precision footwork','Place the left shoe on the small foothold and shift weight over it.',[e,b,f,d],690),beat('Secure the zone','Control the marked scoop with the right hand. The balance section is complete.',[e,z,f,d],600,{zone:true,focus:z}),beat('Prepare to move faster','Bring the right foot onto the higher edge and settle your weight.',[e,z,f,j],530),beat('Commit to the next grip','Push through the feet and catch the next directional hold with the left hand.',[k,z,f,j],250),beat('Reach the finish','Place the right hand on the marked finish, keeping contact with the other holds.',[k,tr,f,j],290),finish(tl,tr,j,z)]});
})();
const fast=(()=>{
 const a:Point=[169,222],b:Point=[285,224],c:Point=[154,323],d:Point=[268,327],e:Point=[326,245],f:Point=[338,299],z:Point=[389,171],j:Point=[314,165],k:Point=[431,106],m:Point=[399,231],t:Point=[338,52],tl:Point=[320,52],tr:Point=[356,52];
 return make({name:'Fast to slow',terrain:'Vertical with changing facets',first:'Coordination & timing',second:'Static accuracy',question1:'Can you link a hand catch with a quick foot placement?',question2:'Can you slow down, stay balanced and make a precise finish?',theme:1,colors:'Blue and yellow holds',
 grips:[grip(a,63,41,'wave',.1),grip(b,65,39,'scoop',-.3,Y),grip(c,28,17,'foot'),grip(d,31,18,'wedge',.1,Y),grip(e,65,39,'comma',-.3,Y),grip(f,34,21,'jib'),grip(z,73,38,'saucer',.25),grip(j,54,20,'crimp',-.2,Y),grip(k,50,20,'pinchRail',-.55),grip(m,30,15,'foot',-.18,Y),grip(t,105,40,'rail',-.1,Y)],
 volumes:[feature([[300,316],[356,267],[391,331]],[345,301],grayVolume,'ridge'),feature([[353,152],[403,115],[445,190],[372,205]],[396,169],grayVolume,'truncated')],
 starts:[mark(a,upper,75),mark([295,227],lower,56),mark(c,lower,48),mark(d,lower,43)],zone:mark([410,174],lower,65),top:mark([306,54],upper,43),
 frames:[beat('Establish all four marks','Blue and yellow are both on for this example. Start under control.',[a,b,c,d]),beat('Load the right foot','Shift weight toward the right, keeping the start hand until ready.',[a,b,c,f],450),beat('Link hand and foot','Quickly move the right hand to the yellow grip while placing the left foot on a permitted hold.',[a,e,d,f],240),beat('Catch and stabilize the zone','Bring the right hand onto the blue zone and left hand to the yellow grip. Hold the zone before proceeding.',[e,z,d,f],300,{zone:true,focus:z}),beat('Slow down','Place the right shoe on the small yellow foothold and transfer weight deliberately.',[e,z,d,m],650),beat('Use a precise left-hand edge','Move the left hand to the small yellow rail, without rushing.',[j,z,e,m],650),beat('Set up the finish','Use the right-hand edge and bring the left foot higher.',[j,k,e,z],650),beat('Reach the finish slowly','Bring the left hand onto the yellow top, keeping the right hand on the edge.',[tl,k,j,z],650),finish(tl,tr,j,z)]});
})();
const compress=(()=>{
 const a:Point=[178,236],b:Point=[310,225],c:Point=[168,326],d:Point=[307,326],e:Point=[239,192],z:Point=[335,158],j:Point=[254,257],k:Point=[408,133],m:Point=[367,232],n:Point=[290,112],t:Point=[359,53],tl:Point=[341,53],tr:Point=[378,53];
 return make({name:'Press to compression',terrain:'Volume-heavy vertical wall',first:'Foot pressure & rockover',second:'Opposing pressure',question1:'Can you stand up on the shaped volume without wasting arm strength?',question2:'Can you squeeze the opposing holds and keep tension?',theme:2,colors:'Yellow holds and cyan volumes',
 grips:[grip(a,65,38,'leaf',-.4,Y),grip(b,70,41,'wave',.4,Y),grip(e,58,25,'pinchRail',-.25,Y),grip(z,76,41,'scoop',.35,Y),grip(k,65,28,'pinchRail',1.0,Y),grip(n,60,27,'pinchRail',-.8,Y),grip(t,106,38,'rail',.05,Y)],
 volumes:[feature([[135,344],[167,304],[202,338]],[168,326],tealVolume),feature([[279,347],[307,305],[338,335]],[307,326],tealVolume),feature([[210,277],[247,229],[277,266]],[254,257],tealVolume),feature([[338,260],[365,203],[403,249]],[367,232],tealVolume,'ridge'),feature([[299,177],[334,106],[368,168]],[335,158],tealVolume,'truncated')],
 starts:[mark(a,upper,77),mark([325,225],lower,58),mark(c,lower,48),mark(d,lower,48)],zone:mark([352,158],lower,58),top:mark([324,53],upper,42),
 frames:[beat('Establish on the holds and volumes','Yellow holds and cyan volumes are permitted. Establish both feet on the marked volumes.',[a,b,c,d]),beat('Find the volume edge','Move the left foot onto the raised cyan triangle.',[a,b,j,d],620),beat('Rock over the foot','Stand higher through the left foot and reach the left hand to the yellow rail.',[e,b,j,d],700),beat('Control the zone','Grip the yellow zone on the cyan volume and stabilize.',[e,z,j,d],550,{zone:true,focus:z}),beat('Set the opposing pressure','Bring the right foot to the cyan ridge.',[e,z,j,m],600),beat('Compress between two holds','Move the right hand to the opposing pinch and squeeze toward the center.',[e,k,j,m],460),beat('Find the higher pinch','Place the left hand on the opposing rail. The feet maintain tension.',[n,k,e,m],550),beat('Move to the top','Bring the right hand onto the top with the left hand still opposing.',[n,tr,e,z],490),finish(tl,tr,e,z)]});
})();
const tension=(()=>{
 const a:Point=[250,230],al:Point=[228,230],ar:Point=[272,230],c:Point=[170,322],d:Point=[313,326],e:Point=[170,179],z:Point=[249,157],j:Point=[214,274],k:Point=[340,110],m:Point=[327,209],t:Point=[414,51],tl:Point=[395,51],tr:Point=[433,51];
 return make({name:'Tension to precision',terrain:'Steep-style movement',first:'Body tension',second:'Directional accuracy',question1:'Can you keep your feet engaged while moving away from the matched start?',question2:'Can you use the small directional holds accurately?',theme:3,colors:'Blue holds',
 grips:[grip(a,117,45,'wave',-.12),grip(c,37,22,'wedge',-.4),grip(d,35,16,'jib',.4),grip(e,68,44,'leaf',-.5),grip(z,69,42,'scoop',.3),grip(j,31,17,'foot'),grip(k,64,23,'blade',-.7),grip(m,30,15,'crimp'),grip(t,104,40,'rail',-.08)],
 volumes:[feature([[128,197],[175,126],[212,188]],[175,179],grayVolume,'ridge'),feature([[297,226],[335,168],[369,210]],[329,210],grayVolume,'truncated')],
 starts:[...pairFlash(228,230,upper,82),mark(c,lower,48),mark(d,lower,44)],zone:mark([259,155],upper,62),top:mark([443,53],lower,48),
 frames:[beat('Match the hand start','Two adjacent tapes mark the shared handhold. Establish both feet.',[al,ar,c,d]),beat('Reach away from the shared start','Move the left hand onto the sloping grip while keeping both feet engaged.',[e,ar,c,d],420),beat('Bring tension into the feet','Move the left shoe to the small higher hold, keeping the body close.',[e,ar,j,d],560),beat('Control the zone','Grip the blue zone with the right hand and stop the swing.',[e,z,j,d],500,{zone:true,focus:z}),beat('Change the direction of pull','Place the right foot on the small edge to prepare for the next hand move.',[e,z,j,m],580),beat('Place the hand accurately','Reach right to the narrow directional grip and hold it.',[e,k,j,m],570),beat('Reach the marked finish','Set the left foot higher and reach the top with the right hand.',[z,tr,e,m],450),finish(tl,tr,z,m)]});
})();
const shared=(()=>{
 const a:Point=[213,242],b:Point=[340,228],c:Point=[274,331],cl:Point=[252,331],cr:Point=[294,331],e:Point=[156,191],z:Point=[244,158],j:Point=[190,275],k:Point=[175,99],m:Point=[290,214],t:Point=[118,49],tl:Point=[99,49],tr:Point=[137,49];
 return make({name:'Footwork to lock-off',terrain:'Vertical traverse',first:'Foot swaps & balance',second:'Power & body positioning',question1:'Can you reposition your feet on a shared start?',question2:'Can you hold a directional grip and reach with control?',theme:1,colors:'Blue holds',
 grips:[grip(a,64,35,'leaf',-.2),grip(b,70,42,'saucer',.38),grip(c,106,27,'pinchRail',.02),grip(e,60,34,'pinch',-.2),grip(z,72,39,'scoop',.12),grip(j,33,18,'foot'),grip(k,62,29,'blade',-.7),grip(m,34,18,'crimp'),grip(t,102,37,'rail',.03)],
 volumes:[feature([[132,284],[178,235],[219,277]],[190,275],grayVolume,'truncated'),feature([[134,106],[176,68],[218,119]],[175,99],grayVolume,'ridge')],
 starts:[mark(a,upper,73),mark([352,227],lower,61),...pairFlash(280,331,lower,44)],zone:mark([253,154],upper,65),top:mark([85,49],upper,38),
 frames:[beat('Establish on the shared foothold','Two parallel strips mark one foothold for both feet; establish both before moving.',[a,b,cl,cr]),beat('Step out of the shared start','Place the left foot on the small hold to the left.',[a,b,j,cr],590),beat('Shift the left hand','Use the new foot position to reach left with control.',[e,b,j,cr],550),beat('Control halfway','Move the right hand to the marked zone and settle.',[e,z,j,cr],550,{zone:true,focus:z}),beat('Reposition the right foot','Place the right foot on the higher edge to create opposition.',[e,z,j,m],550),beat('Hold body position','Use the left-hand directional rail without letting the feet swing.',[k,z,j,m],420),beat('Reach the leftward finish','Retain a stable right hand while moving left to the marked finish.',[tl,z,e,m],440),finish(tl,tr,e,z)]});
})();
const volumeStart=(()=>{
 const a:Point=[235,230],b:Point=[324,230],c:Point=[223,314],d:Point=[329,314],e:Point=[201,167],z:Point=[311,151],j:Point=[255,257],k:Point=[391,106],m:Point=[362,215],t:Point=[428,49],tl:Point=[410,49],tr:Point=[448,49];
 return make({name:'Volume transfer to press',terrain:'Large facets and macros',first:'Coordination & weight shift',second:'Controlled pressing movement',question1:'Can you exit a single big start feature without losing balance?',question2:'Can you press through the higher foot and keep your body stable to finish?',theme:2,colors:'Blue holds and blue start volume',
 grips:[grip(e,69,35,'comma',-.35),grip(z,77,42,'scoop',.25),grip(k,67,33,'leaf',.45),grip(m,36,17,'foot'),grip(t,108,41,'rail',-.08)],
 volumes:[feature([[200,210],[335,208],[359,330],[190,330]],[278,266],blueVolume,'truncated'),feature([[343,245],[383,184],[418,230]],[362,215],blueVolume,'ridge')],
 starts:[...pairFlash(207,223,upper,78),...pairFlash(315,330,lower,43)],zone:mark([332,154],upper,63),top:mark([461,50],lower,48),
 frames:[beat('All four points on one volume','Four tapes mark the large blue volume. Both hands and feet establish on it.',[a,b,c,d]),beat('Shift weight across the start volume','Move the left foot to the raised face before reaching.',[a,b,j,d],550),beat('Transfer to the outside hold','Move left hand to the blue macro while the feet stay on the volume.',[e,b,j,d],310),beat('Control the zone','Bring the right hand to the marked zone, stabilize and secure credit.',[e,z,j,d],420,{zone:true,focus:z}),beat('Set up the press','Move the right foot onto the next raised blue feature.',[e,z,j,m],590),beat('Press rather than pull only','Press through the high foot and reach right to the sloping macro.',[e,k,j,m],590),beat('Reach the finish under control','Keep the right foot on the higher feature and reach the finish.',[z,tr,e,m],550),finish(tl,tr,z,m)]});
})();
export const competitionProblems={top:slab,topMixedHolds:fast,topMixedVolumes:compress,topMatched:tension,topSharedFeet:shared,topStartVolume:volumeStart};
export function drawProblem(ctx:CanvasRenderingContext2D,p:Problem){
 ctx.clearRect(0,0,600,410);wallTerrain(ctx,p.theme);
 // Neighboring features add context without crowding the route's marked start.
 volume(ctx,[[18,209],[50,174],[108,193],[116,240],[57,265],[22,244]],[68,220],orangeVolume,'ridge');
 volume(ctx,[[500,71],[566,49],[565,133],[518,153]],[539,106],pinkVolume,'truncated');
 hold(ctx,70,219,68,42,'#d67a31',.35,'wave');hold(ctx,539,109,54,31,'#dc4481',-.2,'pinchRail');
 hold(ctx,520,278,48,24,'#d67a31',-.2,'jib');hold(ctx,52,110,38,23,'#dc4481',-.3,'comma');
 // Tape is painted before its marked feature. It remains fixed in every pose.
 for(const m of p.starts)flash(ctx,m);
 flash(ctx,p.zone,ZONE_INK);flash(ctx,p.top);
 for(const v of p.volumes)volume(ctx,v.corners,v.peak,v.colors,v.profile);
 for(const g of p.grips)hold(ctx,...g.at,g.w,g.h,g.color,g.angle,g.kind);
 const first=flashEnd(p.starts[0]);wallDisk(ctx,'START',[Math.max(20,first[0]-13),Math.max(55,first[1]-10)],16);
 wallDisk(ctx,'ZONE',flashEnd(p.zone),15);wallDisk(ctx,'TOP',flashEnd(p.top),14);
 ctx.font='800 11px system-ui';ctx.fillStyle='#263c45';ctx.textAlign='left';ctx.fillText('4 START MARKS',20,23);ctx.fillText(p.colors.toUpperCase(),20,40);ctx.fillText('MAT',20,398);
}
