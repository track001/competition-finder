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
 ['SN',5,'H1','foot','H10:SN4'],['SN',5,'M6','foot','M5'],['SN',5,'E7','foot','E6'],
 ['SN',6,'H2','hand','E2'],['SN',6,'L7','hand','M9'],['SN',6,'F9','hand','F6'],
 ['SN',7,'M4','hand','A5:DX7'],['SN',7,'G9','hand','E8'],['DX',7,'B10','foot','A10'],
 ['SN',8,'L1','hand','H10:SN7'],['SN',8,'I3','hand','L5'],['DX',8,'E1','foot','F1'],
 ['DX',8,'A5','foot','A6'],['SN',8,'C8','hand','E9'],
 ['SN',9,'M10','hand','A1:DX10'],['DX',9,'A2','hand','C4'],['DX',9,'E7','hand','E9']
];
// Front-elevation scale: 34 drawing units per meter. Panel holes are 125 mm
// apart, with 187.5 mm at the top/bottom and 125 mm horizontal margins.
// SN = left panel, DX = right panel; official column labels omit J and K.
const scale=34,ground=540,panelSize=1.5*scale,laneWidth=3*scale;
const columns='ABCDEFGHILM';
const coordinate=(panel:Panel,n:number,pos:string)=>{
 const col=columns.indexOf(pos.charAt(0)),row=Number(pos.slice(1));
 return [(panel==='DX'?panelSize:0)+(0.125+col*.125)*scale,ground-(.2+(n-1)*1.5+.1875+(row-1)*.125)*scale] as const
};
const orientation=(h:Hold)=>{const [pos,alternate]=h[4].split(':');const p=alternate?alternate.slice(0,2) as Panel:h[0],n=alternate?Number(alternate.slice(2)):h[1];const [x,y]=coordinate(h[0],h[1],h[2]),[ox,oy]=coordinate(p,n,pos);return Math.atan2(oy-y,ox-x)*180/Math.PI+90};
const points=holds.filter(h=>h[3]==='hand').map(h=>coordinate(h[0],h[1],h[2])).sort((a,b)=>b[1]-a[1]);
const route=[[laneWidth/2,ground-3],...points,[laneWidth*.68,ground-14.9*scale]];
const at=(progress:number)=>{const step=Math.min(route.length-2,Math.floor(progress*(route.length-1))),t=progress*(route.length-1)-step,p=route[step],q=route[step+1];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
export function SpeedRoute(){
 const [playing,setPlaying]=useState(false),[progress,setProgress]=useState(0);const offset=useRef(0);
 useEffect(()=>{if(!playing)return;let id=0;let started=0;const tick=(now:number)=>{if(!started)started=now;const p=Math.min(1,offset.current+(now-started)/8000);setProgress(p);if(p<1)id=requestAnimationFrame(tick);else{offset.current=1;setPlaying(false)}};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[playing]);
 const [x,y]=at(progress);
 function toggle(){if(playing){offset.current=progress;setPlaying(false)}else{offset.current=progress===1?0:progress;if(progress===1)setProgress(0);setPlaying(true)}}
 return <section className="speed-route"><div><h3>Standardized Speed Route</h3><p>The 15 m (49.2 ft) record wall uses a fixed layout of large handholds and smaller footholds. Both competition lanes have the same route. Unlike lead and top rope, a speed route does not change between competitions.</p><p>Each lane is 3 m (9.8 ft) wide, with a constant 5° overhang, a 15 m (49.2 ft) standardized course, and light-gray panels. The animation follows a sample handhold sequence. Athletes may skip holds; the fastest movement sequence varies.</p><div className="speed-actions"><button className="outline" onClick={toggle}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':progress===1?'Replay':'Play Route'}</button><button className="outline" onClick={()=>{setPlaying(false);offset.current=0;setProgress(0)}}><RotateCcw size={16}/> Reset</button></div><label className="speed-scrub">Route Progress<input type="range" min="0" max="100" value={Math.round(progress*100)} onChange={e=>{const value=Number(e.target.value)/100;setPlaying(false);offset.current=value;setProgress(value)}}/></label><p className="smallprint">Hold positions based on the <a href="https://speedclimbing.org/documents/Speed_Licence_Rules_Walls.pdf#page=8" target="_blank" rel="noreferrer">IFSC Speed Licence Rules, §1.2.4 <ExternalLink size={12}/></a>. The panel grid, mounting coordinates, and orientation references follow the published route plan. Hold silhouettes are simplified, not installation drawings.</p></div><div className="speed-wall-graphic"><svg viewBox="0 0 288 574" role="img" aria-label="Front elevation of two identical 3 meter speed climbing lanes with standard mounting grid and red speed holds, plus 5 degree side profile"><defs><pattern id="speed-grid" width="4.25" height="4.25" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".42" fill="#b7bcc0"/></pattern><linearGradient id="speed-red" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ee5353"/><stop offset=".45" stopColor="#c62431"/><stop offset="1" stopColor="#8b1a25"/></linearGradient><linearGradient id="speed-light"><stop stopColor="#e7e8e8"/><stop offset="1" stopColor="#d1d5d6"/></linearGradient></defs>
 {[12,119].map((left,lane)=><g transform={`translate(${left},0)`} key={lane}><rect x="0" y={ground-15.7*scale} width={laneWidth} height={15.5*scale} fill="url(#speed-light)" stroke="#9da8af"/><rect x="0" y={ground-15.7*scale} width={laneWidth} height={15.5*scale} fill="url(#speed-grid)"/>{Array.from({length:10},(_,i)=><line key={i} x1="0" x2={laneWidth} y1={ground-(.2+i*1.5)*scale} y2={ground-(.2+i*1.5)*scale} stroke="#a0aaad" strokeWidth=".7"/>)}<line x1={panelSize} x2={panelSize} y1={ground-15.7*scale} y2={ground-.2*scale} stroke="#a0aaad" strokeWidth=".8"/>
 {holds.map((h,i)=>{const [hx,hy]=coordinate(h[0],h[1],h[2]);return <g key={i} transform={`translate(${hx},${hy}) rotate(${orientation(h)})`}>{h[3]==='hand'?<><path d="M-4 1Q-10 1-8-5Q-7-9-2-6L1-3Q4-8 7-5Q10-1 6 2L4 4Q8 7 4 10Q0 13-3 7L-4 4Q-11 6-10 2Z" fill="url(#speed-red)" stroke="#8d1c28" strokeWidth=".65"/><path d="M-5-5Q-1-7 0-3M5-3Q7-1 4 1M-2 4Q0 8 3 8" fill="none" stroke="#f48785" strokeWidth=".8"/><circle r=".8" fill="#7c2530"/></>:<><path d="M-3 2Q-4-2-1-3Q3-3 4 0L2 3Z" fill="url(#speed-red)" stroke="#9b1d2c" strokeWidth=".6"/><circle r=".6" fill="#82232b"/></>}</g>})}
 <rect x={laneWidth*.58} y={ground-15.1*scale} width="19" height="10" rx="2" fill="#272c34"/><rect x={laneWidth*.60} y={ground-15.05*scale} width="15" height="6" rx="1" fill="#d9e6e8"/><rect x={laneWidth*.31} y={ground-4} width={laneWidth*.38} height="5" rx="1" fill="#303a48"/><line x1={laneWidth/2} y1="0" x2={laneWidth/2} y2="525" stroke="#4d535b" opacity=".45" strokeWidth=".6" strokeDasharray="2 3"/><text x={laneWidth/2} y="555" textAnchor="middle" fontSize="11" fill="#3c526b">Lane {lane+1}</text><text x={laneWidth/2} y="568" textAnchor="middle" fontSize="9" fill="#3c526b">3 m (9.8 ft)</text>{lane===0&&<><polyline points={route.map(p=>p.join(',')).join(' ')} stroke="#245e8a" strokeWidth="1" strokeDasharray="2 4" opacity=".53" fill="none"/><circle cx={x} cy={y} r="6.5" fill="none" stroke="#203e60" strokeWidth="1.8"/><circle cx={x} cy={y} r="2.5" fill="#fff" stroke="#203e60" strokeWidth="1.5"/></>}</g>)}
 <g transform="translate(222,0)"><path d="M12 540V12H48" fill="none" stroke="#a4aeb8" strokeDasharray="3 3"/><path d="M12 540L58 12" fill="none" stroke="#516c85" strokeWidth="3"/><path d="M12 540L12 492A48 48 0 0 1 16.2 492L12 540" fill="#4475a144" stroke="#4475a1" strokeWidth=".5"/><text x="23" y="485" fontSize="11" fill="#244968">5°</text><text x="18" y="564" fontSize="10" fill="#3c526b">Side</text><text x="21" y="294" transform="rotate(-90 21 294)" fontSize="11" fill="#244968">15 m (49.2 ft)</text></g></svg><span>15 m (49.2 ft) · Fixed Competition Layout</span></div></section>
}
