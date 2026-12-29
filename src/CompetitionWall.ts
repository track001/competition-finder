// Original diagram terrain, with planar wall panels and screw-on wood volumes.
// All coordinates are in the same logical plane as the climber's contacts.
export type WallPoint=[number,number];
export function polygon(ctx:CanvasRenderingContext2D,points:WallPoint[],fill:string){
 ctx.fillStyle=fill;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();
}
function seedNoise(i:number){let n=Math.sin(i*127.1+7.13)*43758.5453;return n-Math.floor(n)}
function fastener(ctx:CanvasRenderingContext2D,x:number,y:number,r=.95){
 ctx.fillStyle='#202b30';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#9aabb1';ctx.beginPath();ctx.arc(x-.22,y-.3,r*.42,0,Math.PI*2);ctx.fill();
}
const schemes=[
 ['#e6e8e2','#cbd3d1','#a2b1b4','#b7c2c5','#dce0d7','#97a5a8'],
 ['#e6e7df','#bdc9c5','#a0b2b4','#d3d8cd','#cad4cf','#849da1'],
 ['#ededdf','#c4c8c2','#b1bec3','#dce2db','#c7d1d0','#9aafb2'],
 ['#e2e4dc','#b8c6c3','#9eb0b3','#cad5cd','#d8dfd8','#9baeb1']
];
export function wallTerrain(ctx:CanvasRenderingContext2D,theme=0){
 const W=580,H=378,colors=schemes[theme%schemes.length];ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[4]);g.addColorStop(1,colors[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Large architectural wall facets, rather than decorative lines over a flat grid.
 polygon(ctx,[[0,26],[104,0],[239,249],[78,378],[0,378]],colors[1]);
 polygon(ctx,[[0,26],[104,0],[78,378],[0,378]],colors[2]);
 polygon(ctx,[[104,0],[350,0],[239,249]],colors[0]);
 polygon(ctx,[[239,249],[350,0],[441,133],[580,378],[78,378]],colors[4]);
 polygon(ctx,[[239,249],[441,133],[580,378],[78,378]],colors[3]);
 polygon(ctx,[[350,0],[580,0],[580,378],[441,133]],colors[1]);
 polygon(ctx,[[540,0],[580,0],[580,378],[511,260]],colors[5]);
 // Real panel seams are faint, and stay behind all holds and tape.
 ctx.strokeStyle='#52676830';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(104,0);ctx.lineTo(78,378);ctx.moveTo(350,0);ctx.lineTo(441,133);ctx.lineTo(580,378);ctx.moveTo(0,182);ctx.lineTo(441,133);ctx.stroke();
 // Offset panels in a relatively dense grid of actual mounting points.
 for(let row=0;row<18;row++)for(let col=0;col<30;col++){const x=12+col*20+(row%2)*3,y=11+row*21;fastener(ctx,x,y,.82+seedNoise(row*53+col)*.3)}
 // Fine stippling and sparse chalk rubs at plausible foot height.
 for(let i=0;i<1800;i++){const x=seedNoise(i*3)*W,y=seedNoise(i*3+1)*H;ctx.fillStyle=i%3===0?'#ffffff17':'#35484b0a';ctx.fillRect(x,y,.55+seedNoise(i+600),.6)}
 for(let i=0;i<12;i++){const x=45+seedNoise(i+300)*470,y=230+seedNoise(i+850)*125;const rub=ctx.createRadialGradient(x,y,0,x,y,10+seedNoise(i+800)*12);rub.addColorStop(0,'#ffffff21');rub.addColorStop(1,'#ffffff00');ctx.fillStyle=rub;ctx.fillRect(x-24,y-24,48,48)}
 ctx.restore();
 // Exposed end of the climbing wall and continuous padded flooring.
 ctx.fillStyle='#9caeb1';ctx.fillRect(580,0,20,378);polygon(ctx,[[580,0],[591,0],[591,378],[580,378]],'#7b9197');
 const mat=ctx.createLinearGradient(0,378,0,410);mat.addColorStop(0,'#8d9ca4');mat.addColorStop(1,'#677a87');ctx.fillStyle=mat;ctx.fillRect(0,378,600,32);
 ctx.strokeStyle='#62727c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,378);ctx.lineTo(600,378);ctx.moveTo(165,378);ctx.lineTo(152,410);ctx.moveTo(424,378);ctx.lineTo(439,410);ctx.stroke();
}
export type VolumeProfile='pyramid'|'truncated'|'ridge';
/** Faceted plywood shapes with a bevel, textured faces, recessed screws and
 * mounting points. The footprint stays on the wall; the raised inner contour
 * represents the visible upper surface in the same front-view projection. */
export function volume(ctx:CanvasRenderingContext2D,corners:WallPoint[],peak:WallPoint,colors:string[],profile:VolumeProfile='pyramid'){
 const center:WallPoint=[corners.reduce((n,p)=>n+p[0],0)/corners.length,corners.reduce((n,p)=>n+p[1],0)/corners.length];
 const inset=profile==='truncated'?.45:profile==='ridge'?.27:0;
 const inner=corners.map(([x,y]):WallPoint=>[peak[0]+(x-center[0])*inset,peak[1]+(y-center[1])*(profile==='ridge'?.10:inset)]);
 const face=(points:WallPoint[],color:string,idx:number)=>{
  const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
  ctx.save();ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();
  ctx.fillStyle=color;ctx.fillRect(minX,minY,maxX-minX,maxY-minY);
  const light=ctx.createLinearGradient(minX,minY,maxX,maxY);light.addColorStop(0,'#ffffff27');light.addColorStop(.43,'#ffffff00');light.addColorStop(1,'#0b17213f');ctx.fillStyle=light;ctx.fillRect(minX,minY,maxX-minX,maxY-minY);
  const count=Math.min(420,Math.round((maxX-minX)*(maxY-minY)/7));
  for(let j=0;j<count;j++){const k=idx*1000+j;const x=minX+seedNoise(k*3+33)*(maxX-minX),y=minY+seedNoise(k*3+34)*(maxY-minY);ctx.fillStyle=j%3===0?'#ffffff23':'#1018201d';ctx.fillRect(x,y,.6+seedNoise(k)*.65,.65)}
  ctx.restore();ctx.strokeStyle='#ffffff25';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.stroke();
 };
 ctx.save();ctx.shadowColor='#14212e66';ctx.shadowBlur=6;ctx.shadowOffsetX=3;ctx.shadowOffsetY=6;polygon(ctx,corners,colors[2]);ctx.restore();
 for(let i=0;i<corners.length;i++){
  const j=(i+1)%corners.length,a=corners[i],b=corners[j];const points=inset?[a,b,inner[j],inner[i]]:[a,b,peak];
  face(points,colors[i%colors.length],i);
  const middle:WallPoint=inset?[(inner[i][0]+inner[j][0])/2,(inner[i][1]+inner[j][1])/2]:peak;
  fastener(ctx,a[0]*.46+b[0]*.37+middle[0]*.17,a[1]*.46+b[1]*.37+middle[1]*.17,1.25);
  if(Math.hypot(b[0]-a[0],b[1]-a[1])>58)fastener(ctx,a[0]*.22+b[0]*.25+middle[0]*.53,a[1]*.22+b[1]*.25+middle[1]*.53,1.05);
 }
 if(inset){face(inner,colors[0],corners.length);for(let i=0;i<inner.length;i++){const a=inner[i];fastener(ctx,(a[0]+peak[0])*.5,(a[1]+peak[1])*.5,1.05)}}
 ctx.beginPath();corners.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.strokeStyle='#22303a75';ctx.lineWidth=1.1;ctx.stroke();
}
export const blueVolume=['#6ea9b7','#397e94','#2a6479','#4f91a8'];
export const grayVolume=['#a8b9be','#768d98','#4b6570','#8b9da4'];
export const tealVolume=['#56c5d1','#269daf','#12758d','#3bb1be'];
export const orangeVolume=['#dc9551','#b66e39','#8c4928','#cf8244'];
export const pinkVolume=['#d66492','#ba3b72','#8d3059','#c94a7f'];
export const START_INK='#a7e23b',ZONE_INK='#ef3d96';
// Every route marking follows the same diagonal axis (upper-left to lower-right).
// Hand flashes extend toward the upper-left; low foot flashes extend toward the
// lower-right. They remain parallel, and are physically underneath each hold.
export const FLASH_AXIS=-Math.PI*.195;
export type Flash={x:number;y:number;angle:number;length:number;width?:number};
export function flash(ctx:CanvasRenderingContext2D,f:Flash,color=START_INK){
 const {x,y,angle,length,width=8}=f,h=width/2;
 ctx.save();ctx.beginPath();ctx.rect(0,0,580,378);ctx.clip();ctx.translate(x,y);ctx.rotate(angle);
 ctx.fillStyle='#18292023';ctx.fillRect(-h+1,0,width,length);
 const g=ctx.createLinearGradient(-h,0,h,0);g.addColorStop(0,color);g.addColorStop(.7,color);g.addColorStop(1,color+'dd');
 ctx.beginPath();ctx.moveTo(-h,-3);ctx.lineTo(h,-3);ctx.lineTo(h,length);ctx.lineTo(.6,length-1.5);ctx.lineTo(-h,length);ctx.closePath();ctx.fillStyle=g;ctx.fill();
 ctx.strokeStyle=color===START_INK?'#638a28':'#ae2165';ctx.lineWidth=.55;ctx.stroke();ctx.restore();
}
export const flashEnd=(f:Flash):WallPoint=>[f.x-Math.sin(f.angle)*f.length,f.y+Math.cos(f.angle)*f.length];
export function pairFlash(x:number,y:number,angle:number,length:number,gap=12):Flash[]{
 const cx=Math.cos(angle)*gap/2,cy=Math.sin(angle)*gap/2;
 return [{x:x-cx,y:y-cy,angle,length},{x:x+cx,y:y+cy,angle,length}];
}
export function wallDisk(ctx:CanvasRenderingContext2D,text:string,center:WallPoint,r=14,ink='#142733'){
 ctx.save();ctx.shadowColor='#1f303a55';ctx.shadowBlur=2;ctx.shadowOffsetY=1.5;ctx.beginPath();ctx.arc(...center,r,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();ctx.shadowColor='transparent';
 ctx.strokeStyle='#ffffffb0';ctx.lineWidth=.75;ctx.stroke();ctx.font=`800 ${text.length>4?9.5:text.length>2?10:15}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(text,...center);ctx.restore();
}
