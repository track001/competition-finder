import {useEffect,useRef,useState} from 'react';
import {Play,Pause,RotateCcw,ExternalLink} from 'lucide-react';
type Panel='DX'|'SN';
type Hold=[Panel,number,string,'hand'|'foot',string];
const holds:Hold[]=[
 ['DX',1,'F4','foot','G4'],['DX',1,'A10','foot','B10'],
 ['DX',2,'F1','hand','D3'],['DX',2,'G3','hand','E5'],['DX',2,'A9','hand','C10'],
 ['SN',2,'G3','foot','H3'],['DX',3,'C6','foot','C5'],
 ['SN',3,'G4','hand','G1'],['SN',3,'M10','hand','I8'],
 ['DX',4,'B2','hand','D3'],['SN',4,'M8','hand','L10'],
 ['DX',5,'E1','foot','E2'],['DX',5,'C3','hand','C6'],['DX',5,'E9','hand','H9'],
 ['SN',5,'H1','foot','H10'],['SN',5,'M6','foot','M5'],['SN',5,'E7','foot','E6'],
 ['SN',6,'H2','hand','E2'],['SN',6,'L7','hand','M9'],['SN',6,'F9','hand','F6'],
 ['SN',7,'M4','hand','A5'],['SN',7,'G9','hand','E8'],['DX',7,'B10','foot','A10'],
 ['SN',8,'L1','hand','H10'],['SN',8,'I3','hand','L5'],['DX',8,'E1','foot','F1'],
 ['DX',8,'A5','foot','A6'],['SN',8,'C8','hand','E9'],
 ['SN',9,'M10','hand','A1'],['DX',9,'A2','hand','C4'],['DX',9,'E7','hand','E9']
];
const coordinate=(panel:Panel,n:number,pos:string)=>{const col=pos.charCodeAt(0)-65,row=Number(pos.slice(1));return [14+(panel==='DX'?60:0)+col*4.8,510-((n-1)*10+row-1)*5] as const};
const points=holds.filter(h=>h[3]==='hand').map(h=>coordinate(h[0],h[1],h[2])).sort((a,b)=>b[1]-a[1]);
const route=[[77,521],...points,[100,13]];
const at=(progress:number)=>{const step=Math.min(route.length-2,Math.floor(progress*(route.length-1))),t=progress*(route.length-1)-step,p=route[step],q=route[step+1];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
export function SpeedRoute(){
 const [playing,setPlaying]=useState(false),[progress,setProgress]=useState(0);const offset=useRef(0);
 useEffect(()=>{if(!playing)return;let id=0;let started=0;const tick=(now:number)=>{if(!started)started=now;const p=Math.min(1,offset.current+(now-started)/8000);setProgress(p);if(p<1)id=requestAnimationFrame(tick);else{offset.current=1;setPlaying(false)}};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[playing]);
 const [x,y]=at(progress);
 function toggle(){if(playing){offset.current=progress;setPlaying(false)}else{offset.current=progress===1?0:progress;if(progress===1)setProgress(0);setPlaying(true)}}
 return <section className="speed-route"><div><h3>Standardized Speed Route</h3><p>The 15 m (49.2 ft) record wall uses a fixed layout of large handholds and smaller footholds. Both competition lanes have the same route. Unlike lead and top rope, a speed route does not change between competitions.</p><p>The animation highlights the actual standardized hold positions, from low on the route to the finish pad. This is an illustrative hold sequence, not an athlete’s required or fastest beta; speed climbers may skip holds.</p><div className="speed-actions"><button className="outline" onClick={toggle}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':progress===1?'Replay':'Play Route'}</button><button className="outline" onClick={()=>{setPlaying(false);offset.current=0;setProgress(0)}}><RotateCcw size={16}/> Reset</button></div><label className="speed-scrub">Route Progress<input type="range" min="0" max="100" value={Math.round(progress*100)} onChange={e=>{const value=Number(e.target.value)/100;setPlaying(false);offset.current=value;setProgress(value)}}/></label><p className="smallprint">Hold positions based on the <a href="https://speedclimbing.org/documents/Speed_Licence_Rules_Walls.pdf#page=8" target="_blank" rel="noreferrer">IFSC Speed Licence Rules, §1.2.4 <ExternalLink size={12}/></a>. Shapes, orientations, and animation are schematic, not technical installation drawings.</p></div><div className="speed-wall-graphic"><svg viewBox="0 0 310 555" role="img" aria-label="Two standardized speed climbing lanes with red handholds, small red footholds, start and finish pads; animated progress in left lane"><defs><pattern id="speed-grid" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".35" fill="#9aabb7"/></pattern></defs>{[12,158].map((left,lane)=><g transform={`translate(${left},0)`} key={lane}><rect x="3" y="5" width="132" height="522" rx="2" fill="#edf0f3" stroke="#9bb0c3"/><rect x="3" y="5" width="132" height="522" fill="url(#speed-grid)"/>{Array.from({length:9},(_,i)=><line key={i} x1="3" x2="135" y1={20+i*55} y2={20+i*55} stroke="#a9b5c2" opacity=".5"/>)}<line x1="69" x2="69" y1="5" y2="527" stroke="#c5cfd7"/>{holds.map((h,i)=>{const [hx,hy]=coordinate(h[0],h[1],h[2]);return h[3]==='hand'?<g key={i} transform={`translate(${hx},${hy}) rotate(${i%3*30-25})`}><path d="M-7 2Q-11-7-3-9Q5-13 10-4Q14 3 4 6Q-1 9-7 2Z" fill="#d1343e" stroke="#a2202c" strokeWidth="1"/><path d="M-3 -4Q2 -8 6 -3" fill="none" stroke="#ee8384" strokeWidth="1.4"/></g>:<path key={i} d={`M${hx-3} ${hy+2}l2-5 5 3-1 4z`} fill="#bd2c39"/>})}<rect x="89" y="7" width="22" height="10" rx="2" fill="#213f61"/><rect x="55" y="521" width="36" height="7" rx="1" fill="#213f61"/><text x="69" y="547" textAnchor="middle" fontSize="11" fill="#3c526b">Lane {lane+1}</text>{lane===0&&<><polyline points={route.map(p=>p.join(',')).join(' ')} stroke="#245e8a" strokeWidth="1.5" strokeDasharray="3 4" opacity=".55" fill="none"/><circle cx={x} cy={y} r="10" fill="none" stroke="#142f55" strokeWidth="2.8"/><circle cx={x} cy={y} r="4" fill="#fff" stroke="#142f55" strokeWidth="2"/></>}</g>)}</svg><span>15 m (49.2 ft) · Fixed Competition Layout</span></div></section>
}
