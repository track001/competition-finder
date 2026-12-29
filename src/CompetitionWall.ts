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
export function volume(ctx:CanvasRenderingContext2D,corners:WallPoint[],peak:WallPoint,colors:string[]){
 ctx.save();ctx.shadowColor='#1d2d3b46';ctx.shadowBlur=5;ctx.shadowOffsetX=2;ctx.shadowOffsetY=5;polygon(ctx,corners,colors[1]);ctx.restore();
 for(let i=0;i<corners.length;i++)polygon(ctx,[corners[i],corners[(i+1)%corners.length],peak],colors[i%colors.length]);
 // Recessed mounting screws along each face and a few unused attachment points.
 for(let i=0;i<corners.length;i++){
  const a=corners[i],b=corners[(i+1)%corners.length];
  const x=a[0]*.59+b[0]*.24+peak[0]*.17,y=a[1]*.59+b[1]*.24+peak[1]*.17;fastener(ctx,x,y,1.35);
  const u=a[0]*.27+b[0]*.37+peak[0]*.36,v=a[1]*.27+b[1]*.37+peak[1]*.36;fastener(ctx,u,v,.85);
 }
 const highlight=ctx.createRadialGradient(peak[0],peak[1],0,peak[0],peak[1],22);highlight.addColorStop(0,'#ffffff28');highlight.addColorStop(1,'#ffffff00');ctx.fillStyle=highlight;ctx.beginPath();ctx.moveTo(...corners[0]);corners.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();
}
export const blueVolume=['#6ea9b7','#397e94','#2a6479','#4f91a8'];
export const grayVolume=['#a8b9be','#768d98','#4b6570','#8b9da4'];
export const tealVolume=['#56c5d1','#269daf','#12758d','#3bb1be'];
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
