// Textured, shaded climbing-hold illustrations. Original shapes, not a
// manufacturer's CAD or installation files. Cached so animation stays smooth.
export type HoldKind='jug'|'pinch'|'crimp'|'sloper'|'pocket'|'rail'|'foot'|'macro'|'scoop'|'blade'|'dual'|'wedge'|'wave'|'leaf'|'comma'|'saucer'|'jib'|'pinchRail'|'shield'|'horn'|'sweptRail';
const paths:Record<HoldKind,string>={
 jug:'M-48 22C-54 9-49-24-31-35C-19-46 8-48 31-31C47-20 52-3 45 20Q35 40 12 43C-13 47-39 39-48 22Z',
 pinch:'M-47 24Q-48 7-37-11Q-31-24-35-33Q-26-46-8-45L17-39Q37-39 43-26Q37-10 41 5Q44 22 28 34Q12 46-8 42L-33 35Q-44 32-47 24Z',
 crimp:'M-49 5L-36-21Q-6-32 22-25L48-11L38 10Q16 8 5 19Q-18 27-38 22Z',
 sloper:'M-48 20C-55-5-36-37-11-44C14-50 43-32 49-9C56 13 32 41 5 46C-18 50-43 38-48 20Z',
 pocket:'M-46 27C-58-4-35-42-7-46C21-52 49-31 47-5L37 22Q22 47-10 42Z',
 rail:'M-49 18Q-54-9-32-30L22-43Q44-43 48-18L42 13Q12 30-19 40L-45 32Z',
 foot:'M-46 25L-38-14L-8-39Q28-31 46-4L39 21L10 38L-25 33Z',
 macro:'M-50 14Q-51-31-26-43Q4-54 19-40L43-28Q57-7 40 9L15 27Q1 48-26 40Q-43 35-50 14Z',
 scoop:'M-47-31Q-26-48 9-44Q40-43 49-25Q52-9 39 8Q28 25 11 38Q-9 51-36 36Q-49 23-49 0Z',
 blade:'M-49 31Q-49 10-35-8Q-17-32 25-48Q40-51 47-32Q51-11 24 15L-19 39Q-44 49-49 31Z',
 dual:'M-48 24Q-57-7-25-36Q-6-52 21-44Q44-35 47-12Q50 12 28 37Q13 48-13 38Q-33 41-48 24Z',
 wedge:'M-46 26Q-51 20-37 1L-4-41Q1-50 9-44L47 14Q51 23 42 31L-23 40Q-42 39-46 26Z',
 // Organic macro families: a stand-up wave, leaf-shaped sloper, low-profile
 // comma, shallow dual-texture saucer, directional screw-on and long pinch.
 wave:'M-49 26C-50 9-35-13-18-25C-7-37 5-48 22-45Q43-45 48-27C56-7 32 18 13 23Q-5 31-27 39Q-44 43-49 26Z',
 leaf:'M-45 20C-57-8-40-39-14-46C4-51 17-31 26-13C36 3 50 9 48 29Q43 48 12 45C-11 43-38 36-45 20Z',
 comma:'M-48-5C-51-24-28-41-1-38C28-36 50-22 49-1C48 17 19 34-6 42C-17 44-30 43-31 35Q-32 27-15 23C2 19 14 12 12 4C-2 10-45 17-48-5Z',
 saucer:'M-49 2C-48-24-22-42 5-43C33-44 51-24 49 2C48 27 24 43-6 43C-34 41-52 27-49 2Z',
 jib:'M-49 17Q-43-7-28-16L18-25Q39-22 48-12L34 10L-8 24Q-34 29-49 17Z',
 pinchRail:'M-48 8C-39-5-35-24-12-31Q7-35 19-25C33-19 42-13 47-2Q53 11 38 22L-20 30Q-41 26-48 8Z',
 // Original modern fiberglass-inspired shapes with asymmetric working faces.
 shield:'M-45-29Q-24-44 9-43Q40-40 47-24L39 17Q25 42 3 46Q-18 40-38 22Q-52 3-45-29Z',
 horn:'M-49 20C-53-5-40-22-15-23Q12-21 28-43Q46-51 49-27C52-8 38 17 12 32Q-13 47-36 36Q-46 31-49 20Z',
 sweptRail:'M-49 9Q-47-11-28-22L30-38Q45-37 49-18L43 5Q23 17 4 28Q-20 42-39 29Q-50 24-49 9Z'
};
const cache=new Map<string,HTMLCanvasElement>();
const N=192,clamp=(n:number,lo=0,hi=255)=>Math.max(lo,Math.min(hi,n));
function sprite(kind:HoldKind,color:string){
 const key=kind+color,previous=cache.get(key);if(previous)return previous;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d')!;ctx.save();ctx.translate(N/2,N/2);ctx.scale(N/112,N/112);ctx.fillStyle='#fff';ctx.fill(new Path2D(paths[kind]));ctx.restore();
 const image=ctx.getImageData(0,0,N,N),pixels=image.data,D=new Float32Array(N*N),H=new Float32Array(N*N);
 for(let i=0;i<D.length;i++)D[i]=pixels[i*4+3]>100?200:0;
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(D[i])D[i]=Math.min(D[i],D[i-1]+1,D[i-N]+1,D[i-N-1]+1.414,D[i-N+1]+1.414)}
 for(let y=N-2;y>0;y--)for(let x=N-2;x>0;x--){const i=y*N+x;if(D[i])D[i]=Math.min(D[i],D[i+1]+1,D[i+N]+1,D[i+N+1]+1.414,D[i+N-1]+1.414)}
 const rgb=/^#[0-9a-f]{6}$/i.test(color)?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):[39,117,167];
 const gaussian=(x:number,y:number,cx:number,cy:number,rx:number,ry:number)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!D[i])continue;const xx=(x-N/2)/(N/112),yy=(y-N/2)/(N/112);const broad=['sloper','saucer','leaf','wave','shield','horn'].includes(kind);const thin=['foot','crimp','jib','comma'].includes(kind);const edge=Math.min(1,D[i]/(broad?48:thin?14:22));
 let h=(broad?34:thin?12:['macro','scoop','dual','blade','pinchRail','sweptRail'].includes(kind)?26:21)*Math.sin(edge*Math.PI/2);
 if(kind==='jug')h+=13*gaussian(xx,yy,-4,12,30,12)-19*gaussian(xx,yy,-2,-12,25,13);
 if(kind==='pocket')h-=28*gaussian(xx,yy,-12,-10,18,14);
 if(kind==='crimp'||kind==='rail')h+=8*gaussian(xx,yy,0,-14,34,7)-4*gaussian(xx,yy,0,16,34,15);
 if(kind==='pinch')h+=7*gaussian(xx,yy,-7,-6,16,37)-8*gaussian(xx,yy,32,2,14,35);
 if(kind==='scoop')h+=13*gaussian(xx,yy,-5,16,32,10)-23*gaussian(xx,yy,1,-12,31,16);
 if(kind==='blade')h+=10*gaussian(xx,yy,-5,0,16,37)-5*gaussian(xx,yy,14,0,18,30);
 if(kind==='dual')h+=9*gaussian(xx,yy,-13,4,23,22)-8*gaussian(xx,yy,21,-4,19,29);
 if(kind==='wedge')h+=Math.max(0,22-Math.abs(xx*.8+yy*.3)*.55);
 if(kind==='wave')h+=25*gaussian(xx,yy,7,-12,27,17)-10*gaussian(xx,yy,-20,21,26,15);
 if(kind==='leaf')h+=23*gaussian(xx,yy,-14,1,22,33)-17*gaussian(xx,yy,19,-9,20,24);
 if(kind==='saucer')h+=12*gaussian(xx,yy,-8,-12,34,24)-7*gaussian(xx,yy,18,22,38,16);
 if(kind==='comma')h+=12*gaussian(xx,yy,0,-18,35,12);
 if(kind==='pinchRail')h+=18*gaussian(xx,yy,0,-4,38,12)-9*gaussian(xx,yy,0,23,44,8);
 if(kind==='shield')h+=23*gaussian(xx,yy,-8,-16,25,21)-10*gaussian(xx,yy,18,25,23,13);
 if(kind==='horn')h+=21*gaussian(xx,yy,20,-15,19,21)-13*gaussian(xx,yy,-21,14,22,19);
 if(kind==='sweptRail')h+=19*gaussian(xx,yy,0,-11,39,11)-10*gaussian(xx,yy,0,19,39,8);
 if(kind==='jib')h+=9*gaussian(xx,yy,0,-8,34,6);
 if(kind==='foot')h+=5*gaussian(xx,yy,-5,-13,24,14);
 H[i]=Math.max(0,h);
 }
 // Smooth distance-field stair steps into continuous moulded surfaces,
 // without smoothing the hold's crisp outer silhouette.
 for(let pass=0;pass<3;pass++){
  const copy=H.slice();
  for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){const i=y*N+x;if(!D[i])continue;H[i]=(copy[i]*4+copy[i-1]+copy[i+1]+copy[i-N]+copy[i+N])/8;}
 }
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!pixels[i*4+3])continue;const xx=(x-N/2)/(N/112),yy=(y-N/2)/(N/112);
 const dx=(H[i+1]-H[i-1])*.5,dy=(H[i+N]-H[i-N])*.5,normal=Math.hypot(dx,dy,1);
 const diffuse=clamp((dx*.51+dy*.64+.76)/normal,0,1);
 const random=(Math.sin((x*127.1+y*311.7)*.77)*43758.5453)%1,noise=(random-Math.trunc(random))*13;
 const chalk=kind==='jug'||kind==='rail'||kind==='crimp'?gaussian(xx,yy,-5,-11,29,9)*.15:gaussian(xx,yy,-12,-20,21,10)*.09;
 const slick=(kind==='dual'&&xx>Math.sin(yy*.045)*9+2)||(kind==='saucer'&&yy>Math.cos(xx*.055)*11+4)||(kind==='wave'&&yy>Math.sin(xx*.05)*12+13)||(kind==='shield'&&yy>Math.sin(xx*.06)*7+4)||(kind==='horn'&&yy>Math.cos(xx*.05)*9+3)||(kind==='sweptRail'&&yy>Math.sin(xx*.04)*8+5);
 const dual=kind==='macro'&&yy>Math.sin(xx*.06)*8-5?.65:slick?.81:1;
 const cavity=kind==='leaf'?1-.32*gaussian(xx,yy,18,-9,18,23):kind==='scoop'?1-.50*gaussian(xx,yy,1,-12,26,12):kind==='pocket'?1-.86*gaussian(xx,yy,-12,-10,15,13):kind==='jug'?1-.60*gaussian(xx,yy,-2,-12,23,11):1;
 const strength=(.39+diffuse*.96)*cavity*dual;
 // Matte working face, glossy low-friction band, and chalk only on
 // the grippy surface. A narrow specular band makes the molded form legible.
 const spec=slick?Math.pow(clamp((dx*.30+dy*.51+.81)/normal,0,1),9)*49:Math.pow(diffuse,14)*12;
 for(let k=0;k<3;k++)pixels[i*4+k]=clamp(rgb[k]*strength+chalk*(slick?45:205)+noise*(slick?.10:1)+spec);
 }
 ctx.putImageData(image,0,0);
 const bolt=(x:number,y:number)=>{ctx.beginPath();ctx.arc(x,y,4.1,0,Math.PI*2);ctx.fillStyle='#171d24';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#bfc6ca85';ctx.stroke();ctx.beginPath();ctx.arc(x-.4,y-.4,1.9,0,Math.PI*2);ctx.fillStyle='#565c65';ctx.fill();ctx.strokeStyle='#171d24';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x-1.1,y);ctx.lineTo(x+1.1,y);ctx.stroke()};
 // Fiberglass macro flanges are screw-fixed rather than showing a central
 // bolt in the middle of the primary gripping surface.
 const macro=['wave','leaf','comma','saucer','macro','shield','horn','sweptRail'].includes(kind);
 const screw=(x:number,y:number)=>{ctx.beginPath();ctx.arc(x,y,2.1,0,Math.PI*2);ctx.fillStyle='#30383e';ctx.fill();ctx.beginPath();ctx.arc(x-.25,y-.3,1.1,0,Math.PI*2);ctx.fillStyle='#a9b2b3';ctx.fill()};
 if(macro){
   const anchors=kind==='shield'?[[-32,-22],[31,-22],[22,25],[-14,29]]:kind==='horn'?[[-32,-7],[28,-25],[33,8],[-18,27]]:kind==='sweptRail'?[[-35,8],[30,-20],[34,1],[-15,23]]:kind==='comma'?[[0,-28],[-34,-5],[33,-12],[-15,31]]:kind==='leaf'?[[-30,-16],[4,-31],[36,22],[-16,28]]:kind==='wave'?[[-34,23],[20,-33],[35,-9],[-2,22]]:[[-35,-6],[4,-30],[34,9],[0,32]];
   for(const [x,y] of anchors)screw(N/2+x*N/112,N/2+y*N/112);
 }else {
   bolt(N*.52,kind==='foot'?N*.53:kind==='crimp'||kind==='jib'?N*.55:N*.65);
   if(['dual','scoop','blade','pinchRail'].includes(kind)){bolt(N*.65,N*.43);screw(N*.32,N*.65)}
 }
 cache.set(key,canvas);return canvas;
}
export function hold(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,angle=0,kind:HoldKind='pinch'){
 const graphic=sprite(kind,color);ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowColor='rgba(25,38,46,.42)';ctx.shadowBlur=4.5;ctx.shadowOffsetX=2.3;ctx.shadowOffsetY=4.3;ctx.drawImage(graphic,-w*.56,-h*.56,w*1.12,h*1.12);ctx.restore();
}
