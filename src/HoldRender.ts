// Textured, shaded climbing-hold illustrations. Original shapes, not a
// manufacturer's CAD or installation files. Cached so animation stays smooth.
export type HoldKind='jug'|'pinch'|'crimp'|'sloper'|'pocket'|'rail'|'foot'|'macro'|'scoop'|'blade'|'dual'|'wedge';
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
 wedge:'M-46 26Q-51 20-37 1L-4-41Q1-50 9-44L47 14Q51 23 42 31L-23 40Q-42 39-46 26Z'
};
const cache=new Map<string,HTMLCanvasElement>();
const N=160,clamp=(n:number,lo=0,hi=255)=>Math.max(lo,Math.min(hi,n));
function sprite(kind:HoldKind,color:string){
 const key=kind+color,previous=cache.get(key);if(previous)return previous;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d')!;ctx.save();ctx.translate(N/2,N/2);ctx.scale(1.42,1.42);ctx.fillStyle='#fff';ctx.fill(new Path2D(paths[kind]));ctx.restore();
 const image=ctx.getImageData(0,0,N,N),pixels=image.data,D=new Float32Array(N*N),H=new Float32Array(N*N);
 for(let i=0;i<D.length;i++)D[i]=pixels[i*4+3]>100?200:0;
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(D[i])D[i]=Math.min(D[i],D[i-1]+1,D[i-N]+1,D[i-N-1]+1.414,D[i-N+1]+1.414)}
 for(let y=N-2;y>0;y--)for(let x=N-2;x>0;x--){const i=y*N+x;if(D[i])D[i]=Math.min(D[i],D[i+1]+1,D[i+N]+1,D[i+N+1]+1.414,D[i+N-1]+1.414)}
 const rgb=/^#[0-9a-f]{6}$/i.test(color)?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):[39,117,167];
 const gaussian=(x:number,y:number,cx:number,cy:number,rx:number,ry:number)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!D[i])continue;const xx=(x-80)/1.42,yy=(y-80)/1.42;const edge=Math.min(1,D[i]/(kind==='sloper'?45:17));
 let h=(kind==='sloper'?31:['macro','scoop','dual','blade'].includes(kind)?25:kind==='foot'||kind==='crimp'?10:21)*Math.sin(edge*Math.PI/2);
 if(kind==='jug')h+=13*gaussian(xx,yy,-4,12,30,12)-19*gaussian(xx,yy,-2,-12,25,13);
 if(kind==='pocket')h-=28*gaussian(xx,yy,-12,-10,18,14);
 if(kind==='crimp'||kind==='rail')h+=8*gaussian(xx,yy,0,-14,34,7)-4*gaussian(xx,yy,0,16,34,15);
 if(kind==='pinch')h+=7*gaussian(xx,yy,-7,-6,16,37)-8*gaussian(xx,yy,32,2,14,35);
 if(kind==='scoop')h+=13*gaussian(xx,yy,-5,16,32,10)-23*gaussian(xx,yy,1,-12,31,16);
 if(kind==='blade')h+=10*gaussian(xx,yy,-5,0,16,37)-5*gaussian(xx,yy,14,0,18,30);
 if(kind==='dual')h+=9*gaussian(xx,yy,-13,4,23,22)-8*gaussian(xx,yy,21,-4,19,29);
 if(kind==='wedge')h+=Math.max(0,22-Math.abs(xx*.8+yy*.3)*.55);
 if(kind==='foot')h+=5*gaussian(xx,yy,-5,-13,24,14);
 H[i]=Math.max(0,h);
 }
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!pixels[i*4+3])continue;const xx=(x-80)/1.42,yy=(y-80)/1.42;
 const dx=(H[i+1]-H[i-1])*.5,dy=(H[i+N]-H[i-N])*.5,normal=Math.hypot(dx,dy,1);
 const diffuse=clamp((dx*.51+dy*.64+.76)/normal,0,1);
 const random=(Math.sin((x*127.1+y*311.7)*.77)*43758.5453)%1,noise=(random-Math.trunc(random))*13;
 const chalk=kind==='jug'||kind==='rail'||kind==='crimp'?gaussian(xx,yy,-5,-11,29,9)*.15:gaussian(xx,yy,-12,-20,21,10)*.09;
 const slick=kind==='dual'&&xx>Math.sin(yy*.045)*9+2;
 const dual=kind==='macro'&&yy>Math.sin(xx*.06)*8-5?.65:slick?.76:1;
 const cavity=kind==='scoop'?1-.50*gaussian(xx,yy,1,-12,26,12):kind==='pocket'?1-.86*gaussian(xx,yy,-12,-10,15,13):kind==='jug'?1-.60*gaussian(xx,yy,-2,-12,23,11):1;
 const strength=(.45+diffuse*.88)*cavity*dual;
 for(let k=0;k<3;k++)pixels[i*4+k]=clamp(rgb[k]*strength+chalk*190+noise*(slick?.2:1)+ (slick?diffuse*9:0));
 }
 ctx.putImageData(image,0,0);
 const bolt=(x:number,y:number)=>{ctx.beginPath();ctx.arc(x,y,4.1,0,Math.PI*2);ctx.fillStyle='#171d24';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#bfc6ca85';ctx.stroke();ctx.beginPath();ctx.arc(x-.4,y-.4,1.9,0,Math.PI*2);ctx.fillStyle='#565c65';ctx.fill();ctx.strokeStyle='#171d24';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x-1.1,y);ctx.lineTo(x+1.1,y);ctx.stroke()};
 bolt(84,kind==='foot'?85:kind==='crimp'?91:105);
 if(kind==='dual'||kind==='scoop'||kind==='blade'){bolt(104,69);ctx.beginPath();ctx.arc(51,104,1.4,0,Math.PI*2);ctx.fillStyle='#272c30';ctx.fill()}
 if(kind==='macro'){ctx.beginPath();ctx.arc(49,80,1.9,0,Math.PI*2);ctx.fillStyle='#20262d';ctx.fill()}
 cache.set(key,canvas);return canvas;
}
export function hold(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,angle=0,kind:HoldKind='pinch'){
 const graphic=sprite(kind,color);ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowColor='rgba(25,38,46,.42)';ctx.shadowBlur=4;ctx.shadowOffsetX=1.8;ctx.shadowOffsetY=3.5;ctx.drawImage(graphic,-w*.56,-h*.56,w*1.12,h*1.12);ctx.restore();
}
