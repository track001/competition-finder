// An illustrative 2.5D climber. Body intent is authored by problem, and the
// limbs are solved in three dimensions before projecting onto the wall.
// This is not a force, friction, or injury prediction model.
import type {Contact,Frame,Limb,Point} from './CompetitionProblems';
type Vec=[number,number,number];
export type BodyIntent={
 hip:Point; lean:number; turn:number; depth:number;
 support:Limb[]; cue:string;
 // If two or more limbs change, list their order. Only a specifically
 // authored coordination move may release two limbs at the same time.
 order?:Limb[]; dynamic?:boolean;
};
const add=(a:Vec,b:Vec):Vec=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a:Vec,b:Vec):Vec=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a:Vec,n:number):Vec=>[a[0]*n,a[1]*n,a[2]*n];
const dot=(a:Vec,b:Vec)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mag=(a:Vec)=>Math.hypot(...a);
const norm=(a:Vec):Vec=>mul(a,1/Math.max(.00001,mag(a)));
const cross=(a:Vec,b:Vec):Vec=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
const pr=(v:Vec):Point=>[v[0],v[1]];
const limbs=['LH','RH','LF','RF'] as const;
export const bodyLengths={upperArm:43,forearm:41,thigh:49,shin:46,torso:53};
export const changedContacts=(a:Frame,b:Frame)=>limbs.filter(l=>{const x=a.contacts.find(c=>c.limb===l),y=b.contacts.find(c=>c.limb===l);return !!x&&!!y&&(x.at[0]!==y.at[0]||x.at[1]!==y.at[1]||!!x.free!==!!y.free)});
const endpoint=(c:Contact,turn:number):Vec=>{
 const foot=c.limb.endsWith('F'),side=c.limb.startsWith('L')?-1:1;
 // The contact is the toe, not the ankle. Keep the heel slightly above and
 // toward the body. The amount of lateral edging changes with the hip turn.
 return foot?[c.at[0]-side*(3+Math.abs(turn)*2),c.at[1]-5,(c.depth??4)+6]:[c.at[0],c.at[1],(c.depth??5)+4];
};
function torso(hip:Vec,lean:number,turn:number,depth:number){
 const pitch=depth>28?-.13:-.07;
 const u:Vec=[Math.sin(lean)*Math.cos(pitch),-Math.cos(lean)*Math.cos(pitch),Math.sin(pitch)];
 const s0:Vec=[Math.cos(lean),Math.sin(lean),0],n=norm(cross(u,s0));
 const side=add(mul(s0,Math.cos(turn)),mul(n,Math.sin(turn)));
 const shoulder=add(hip,mul(u,bodyLengths.torso)),head=add(shoulder,mul(u,24));
 const ls=add(shoulder,mul(side,-18)),rs=add(shoulder,mul(side,18)),lp=add(hip,mul(side,-13)),rp=add(hip,mul(side,13));
 return {hip,shoulder,head,ls,rs,lp,rp,u,side};
}
function joint(a:Vec,b:Vec,l1:number,l2:number,bend:Vec){
 const ab=sub(b,a),d=mag(ab),unit=norm(ab),reach=Math.min(l1+l2-.00001,Math.max(Math.abs(l1-l2)+.00001,d));
 const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
 const h=Math.sqrt(Math.max(0,l1*l1-along*along));
 let normal=sub(bend,mul(unit,dot(bend,unit)));
 if(mag(normal)<.0001)normal=cross(unit,[0,1,.1]);
 const center=add(a,mul(unit,along)),preferred=norm(normal);
 const point=(n:Vec)=>add(center,mul(norm(n),h));
 let j=point(preferred);
 // If the intended elbow/knee bend enters the wall plane, rotate the
 // joint around its valid solution circle toward clearance, not by moving
 // the contact or changing the bone lengths.
 if(j[2]<3){
  const wallOut:Vec=[0,0,1],clear=norm(sub(wallOut,mul(unit,dot(wallOut,unit))));
  const clearPoint=point(clear);
  if(clearPoint[2]>j[2]){
   if(clearPoint[2]<3)j=clearPoint;
   else{
    let lo=0,hi=1;
    for(let i=0;i<15;i++){const mid=(lo+hi)/2,candidate=point(add(mul(preferred,1-mid),mul(clear,mid)));if(candidate[2]<3)lo=mid;else hi=mid}
    j=point(add(mul(preferred,1-hi),mul(clear,hi)));
   }
  }
 }
 return j;
}
export function solveBody(f:Frame){
 if(!f.body)return null;const g:BodyIntent=f.body;
 const contact=Object.fromEntries(f.contacts.map(c=>[c.limb,c])) as Record<Limb,Contact>;
 const ends=limbs.map(l=>endpoint(contact[l],g.turn));
 const preferred:Vec=[g.hip[0],g.hip[1],g.depth],lean0=g.lean,turn0=g.turn;
 const lengths=[84,84,95,95];
 const min=[16,16,18,18];
 let hip:Vec=preferred,lean=lean0,turn=turn0;
 function cost(h:Vec,a:number,yaw:number){
  const q=torso(h,a,yaw,g.depth),roots=[q.ls,q.rs,q.lp,q.rp];
  let v=.7*((h[0]-preferred[0])**2+(h[1]-preferred[1])**2)+1.5*(h[2]-preferred[2])**2+120*(a-lean0)**2+90*(yaw-turn0)**2;
  for(let i=0;i<4;i++){
   const d=mag(sub(roots[i],ends[i]));
   v+=500*Math.max(0,d-(lengths[i]-.4))**2+8*Math.max(0,min[i]-d)**2;
  }
  v+=80*Math.max(0,20-q.head[1])**2+80*Math.max(0,8-q.ls[2])**2+80*Math.max(0,8-q.rs[2])**2;
  return v;
 }
 let best=cost(hip,lean,turn);
 // Close to an authored pelvis target, solve small translations and rotations.
 // Heavy length penalties prevent stretching the arm to manufacture a reach.
 for(const step of [20,10,5,2.5,1.25,.6,.3]){
  for(let pass=0;pass<2;pass++){
   let changed=false;
   for(let axis=0;axis<5;axis++)for(const sign of [-1,1]){
    const h:Vec=[...hip],a=lean+(axis===3?sign*step/105:0),t=turn+(axis===4?sign*step/100:0);
    if(axis<3)h[axis]+=sign*step*(axis===2?.45:1);
    if(h[2]<10||h[2]>45||Math.abs(a)>.79||Math.abs(t)>1.05)continue;
    const c=cost(h,a,t);if(c<best){best=c;hip=h;lean=a;turn=t;changed=true}
   }
   if(!changed)break;
  }
 }
 const q=torso(hip,lean,turn,g.depth),roots=[q.ls,q.rs,q.lp,q.rp];
 const joints=limbs.map((l,i)=>{
  const side=l.startsWith('L')?-1:1,foot=i>1;
  // Knees flex toward the viewer, especially on a turned hip, instead of
  // automatically folding outward in the plane of the wall. Elbows point
  // below a pull and slightly outward. All joint lengths are fixed in 3D.
  const bend:Vec=foot?[side*.30- Math.sin(turn)*.32,-.42,1]:[side*.62,.72,.45];
  return joint(roots[i],ends[i],foot?bodyLengths.thigh:bodyLengths.upperArm,foot?bodyLengths.shin:bodyLengths.forearm,bend);
 });
 const distances=roots.map((r,i)=>mag(sub(r,ends[i])));
 const errors=distances.map((v,i)=>Math.max(0,v-lengths[i]));
 const ankle=ends.slice(2).map(pr),hands=ends.slice(0,2).map(pr);
 return {
  hip:pr(q.hip),shoulder:pr(q.shoulder),head:pr(q.head),ls:pr(q.ls),rs:pr(q.rs),lp:pr(q.lp),rp:pr(q.rp),
  le:pr(joints[0]),re:pr(joints[1]),lk:pr(joints[2]),rk:pr(joints[3]),
  ankle,hands,lean,turn,depth:hip[2],errors,distances,
  displacement:Math.hypot(hip[0]-preferred[0],hip[1]-preferred[1]),
  // Full 3D positions retained for the verification script.
  roots,ends,joints,
 };
}
export function interpolateClimb(from:Frame,to:Frame,t:number):Frame{
 if(!from.body||!to.body)return to;
 if(t<=0)return from;if(t>=1)return to;
 const a=from.body,b=to.body,changed=changedContacts(from,to);
 const order=b.order?.filter(l=>changed.includes(l))??changed;
 const moveCount=b.dynamic?1:Math.max(1,order.length);
 // A static move begins with a small weight transfer; release only one limb
 // during each subsequent phase. The coordinated catch intentionally has
 // two moving contacts, leaving an opposing hand and foot planted.
 const bodyT=smooth((t-.03)/.92);
 const body:BodyIntent={...b,hip:[mix(a.hip[0],b.hip[0],bodyT),mix(a.hip[1],b.hip[1],bodyT)],lean:mix(a.lean,b.lean,bodyT),turn:mix(a.turn,b.turn,bodyT),depth:mix(a.depth,b.depth,bodyT)};
 const contacts=to.contacts.map(c=>{
  const old=from.contacts.find(x=>x.limb===c.limb)!;
  if(!changed.includes(c.limb))return c;
  const index=b.dynamic?0:order.indexOf(c.limb),phase=(t-.18)/.67*moveCount-index,v=smooth(phase);
  const moving=v>0&&v<1,foot=c.limb.endsWith('F'),dx=c.at[0]-old.at[0],dy=c.at[1]-old.at[1];
  const lift=moving?Math.sin(Math.PI*v)*(foot?Math.min(9,Math.hypot(dx,dy)*.08):Math.min(13,Math.hypot(dx,dy)*.11)):0;
  return {...c,free:moving||(v===0?old.free:c.free),depth:mix(old.depth??4,c.depth??4,v)+(moving?lift*.55:0),at:[mix(old.at[0],c.at[0],v),mix(old.at[1],c.at[1],v)-lift] as Point};
 });
 return {...to,contacts,body};
}
