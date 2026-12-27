// Textured, shaded climbing-hold illustrations. Original shapes, not a
// manufacturer's CAD or installation files. Cached so animation stays smooth.
export type HoldKind='jug'|'pinch'|'crimp'|'sloper'|'pocket'|'rail'|'foot'|'macro';
const paths:Record<HoldKind,string>={
 jug:'M-46 27C-53 7-45-38-18-44C9-51 39-34 44-13C53 7 36 41 12 44C-14 47-39 39-46 27Z',
 pinch:'M-45 24C-51 0-33-45-8-45L14-39C29-45 48-22 46 4L31 28Q20 46-5 43L-33 35Q-44 34-45 24Z',
 crimp:'M-48 9L-37-24Q-5-37 25-28L48-10L34 17Q7 29-27 26Z',
 sloper:'M-48 23C-58-11-27-48-3-45C25-51 48-29 48-5C53 24 22 46-8 44C-31 48-45 37-48 23Z',
 pocket:'M-46 27C-58-4-30-40-7-45C23-56 52-28 45 1L33 23Q22 47-10 42Z',
 rail:'M-49 18Q-54-9-32-30L22-43Q44-43 48-18L42 13Q12 30-19 40L-45 32Z',
 foot:'M-46 25L-38-14L-8-39Q28-31 46-4L39 21L10 38L-25 33Z',
 macro:'M-50 14Q-51-31-26-43Q4-54 19-40L43-28Q57-7 40 9L15 27Q1 48-26 40Q-43 35-50 14Z'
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
 let h=(kind==='sloper'?31:kind==='macro'?25:kind==='foot'||kind==='crimp'?10:21)*Math.sin(edge*Math.PI/2);
 if(kind==='jug')h+=13*gaussian(xx,yy,-4,12,30,12)-19*gaussian(xx,yy,-2,-12,25,13);
 if(kind==='pocket')h-=28*gaussian(xx,yy,-12,-10,18,14);
 if(kind==='crimp'||kind==='rail')h+=8*gaussian(xx,yy,0,-14,34,7)-4*gaussian(xx,yy,0,16,34,15);
 if(kind==='pinch')h+=7*gaussian(xx,yy,-7,-6,16,37)-8*gaussian(xx,yy,32,2,14,35);
 if(kind==='foot')h+=5*gaussian(xx,yy,-5,-13,24,14);
 H[i]=Math.max(0,h);
 }
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!pixels[i*4+3])continue;const xx=(x-80)/1.42,yy=(y-80)/1.42;
 const dx=(H[i+1]-H[i-1])*.5,dy=(H[i+N]-H[i-N])*.5,normal=Math.hypot(dx,dy,1);
 const diffuse=clamp((dx*.51+dy*.64+.76)/normal,0,1);
 const random=(Math.sin((x*127.1+y*311.7)*.77)*43758.5453)%1,noise=(random-Math.trunc(random))*9;
 const chalk=kind==='jug'||kind==='rail'||kind==='crimp'?gaussian(xx,yy,-5,-11,29,9)*.15:gaussian(xx,yy,-12,-20,21,10)*.09;
 const dual=kind==='macro'&&yy>Math.sin(xx*.06)*8-5?.62:1;
 const cavity=kind==='pocket'?1-.75*gaussian(xx,yy,-12,-10,13,10):kind==='jug'?1-.45*gaussian(xx,yy,-2,-12,22,9):1;
 const strength=(.45+diffuse*.88)*cavity*dual;
 for(let k=0;k<3;k++)pixels[i*4+k]=clamp(rgb[k]*strength+chalk*190+noise);
 }
 ctx.putImageData(image,0,0);
 const bolt=(x:number,y:number)=>{ctx.beginPath();ctx.arc(x,y,4.1,0,Math.PI*2);ctx.fillStyle='#171d24';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#bfc6ca85';ctx.stroke();ctx.beginPath();ctx.arc(x-.4,y-.4,1.9,0,Math.PI*2);ctx.fillStyle='#565c65';ctx.fill()};
 bolt(84,kind==='foot'?85:kind==='crimp'?91:105);
 if(kind==='macro'){ctx.beginPath();ctx.arc(49,80,1.9,0,Math.PI*2);ctx.fillStyle='#20262d';ctx.fill()}
 cache.set(key,canvas);return canvas;
}
export function hold(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,angle=0,kind:HoldKind='pinch'){
 const graphic=sprite(kind,color);ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowColor='rgba(25,38,46,.42)';ctx.shadowBlur=3;ctx.shadowOffsetY=2.5;ctx.drawImage(graphic,-w*.56,-h*.56,w*1.12,h*1.12);ctx.restore();
}
