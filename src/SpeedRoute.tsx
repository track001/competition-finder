import {memo,useEffect,useRef,useState} from 'react';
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
const orientation=(h:Hold)=>{const [pos,alternate]=h[4].split(':');const p=alternate?alternate.slice(0,2) as Panel:h[0],n=alternate?Number(alternate.slice(2)):h[1];const [x,y]=coordinate(h[0],h[1],h[2]),[ox,oy]=coordinate(p,n,pos);return Math.atan2(oy-y,ox-x)*180/Math.PI};
const points=holds.filter(h=>h[3]==='hand').map(h=>coordinate(h[0],h[1],h[2])).sort((a,b)=>b[1]-a[1]);
const route=[[laneWidth/2,ground-3],...points,[laneWidth*.68,ground-14.9*scale]];
const at=(progress:number)=>{const step=Math.min(route.length-2,Math.floor(progress*(route.length-1))),t=progress*(route.length-1)-step,p=route[step],q=route[step+1];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
const panelTop=ground-(.2+15)*scale;
const top=ground-(.2+15.5)*scale;
const handShape='M-7.6 -2.4 C-9.5 -5.5 -6.5 -7.4 -3.5 -6.1 Q-.8 -4.6 1.2 -4.4 L8.2 -6.7 Q6.2 -3 5.7 -.4 Q5.7 2.4 8.3 6.9 L1.4 4.7 Q-1.2 4 -3.2 6.5 C-6.3 8.1 -9.3 5.8 -7.5 2.4 Q-6.3 .2 -7.6 -2.4Z';
const Lane=memo(function Lane({left,lane}:{left:number;lane:number}){
 return <g transform={`translate(${left},0)`} data-speed-lane={lane}>
 <rect x="0" y={top} width={laneWidth} height={15.5*scale} fill="url(#speed-wall)" stroke="#7f929e" strokeWidth=".7"/>
 <rect x="0" y={panelTop} width={laneWidth} height={15*scale} fill="url(#speed-grid)"/>
 {Array.from({length:11},(_,i)=><line key={i} x1="0" x2={laneWidth} y1={ground-(.2+i*1.5)*scale} y2={ground-(.2+i*1.5)*scale} stroke="#a1a7a8" strokeWidth=".55"/>)}
 <line x1={panelSize} x2={panelSize} y1={top} y2={ground-.2*scale} stroke="#a1a7a8" strokeWidth=".6"/>
 {holds.map((h,i)=>{const [hx,hy]=coordinate(h[0],h[1],h[2]);return <g key={i} data-speed-hold={h[3]} data-mount={h.slice(0,3).join('-')} transform={`translate(${hx},${hy}) rotate(${orientation(h)})`}>
 {h[3]==='hand'?<><path d={handShape} transform="translate(.7,1.4)" fill="#3b2228" opacity=".32"/><path d={handShape} fill="url(#speed-red)" stroke="#8a1422" strokeWidth=".42"/><path d="M-6.9-2.8 Q-8.3-5.6-4.2-5.4 Q-1.8-4.2 1.4-3.8 L6.1-5.6 Q3.1-1.5 3.9 1.2 Q-1.6 1.5-3.3 4.7 Q-6.2 5.8-7 3.5" fill="url(#speed-grip)" opacity=".82"/><path d="M-6.1-3.8 Q-4.8-5.3-2.6-4.2M-6.4 3.1Q-6.5 4.9-4 5.1" fill="none" stroke="#f9b0a3" strokeWidth=".42" opacity=".8"/><circle r=".85" fill="#540c16" stroke="#da5d57" strokeWidth=".38"/><circle cx="5.4" cy="-4.2" r=".35" fill="#5f1520"/></>:
 <><ellipse cx=".4" cy=".7" rx="2.2" ry="1.6" fill="#321d21" opacity=".4"/><path d="M-2.2 .4Q-2.3-1.8-.6-2.1Q1.7-2.3 2.2-.4L1.35 1.55Q-.6 2.1-2.2 .4Z" fill="url(#speed-red)" stroke="#861925" strokeWidth=".3"/><circle r=".46" fill="#5c1420"/><circle cx="1.3" cy="-.8" r=".22" fill="#76202a"/></>}
 </g>})}
 <rect x={1.5*scale} y={ground-15.2*scale} width={.4*scale} height={.4*scale} rx=".9" fill="#31353b" stroke="#22282d" strokeWidth=".8"/><rect x={1.5*scale+1} y={ground-15.2*scale+1} width={.4*scale-2} height={.4*scale-2} rx=".6" fill="#d4e3e6"/><text x={1.7*scale} y={ground-15*scale} textAnchor="middle" dominantBaseline="middle" fontWeight="700" fontSize="3.2" fill="#293b42">STOP</text>
 <rect x={2.05*scale} y={ground-3.3} width={.4*scale} height="3.3" rx=".7" fill="#30343a"/><line x1={2.05*scale+1} x2={2.45*scale-1} y1={ground-3} y2={ground-3} stroke="#969c9e" strokeWidth=".5"/>
 <path d={`M${laneWidth/2} 2V${ground-7}`} stroke="#384c5a" opacity=".32" strokeWidth=".55" fill="none"/>
 <rect x={laneWidth/2-2.9} y="0" width="5.8" height="9" rx="1.7" fill="#2e3c47" stroke="#627785" strokeWidth=".5"/>
 <text x={laneWidth/2} y="555" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#253f57">Lane {lane+1}</text><text x={laneWidth/2} y="567" textAnchor="middle" fontSize="9" fill="#3c526b">3 m (9.8 ft)</text>
 </g>
});
const SpeedWallStatic=memo(function SpeedWallStatic(){return <><defs>
 <pattern id="speed-grid" x="0" y={panelTop} width={panelSize} height={panelSize} patternUnits="userSpaceOnUse">{Array.from({length:10},(_,r)=>Array.from({length:11},(_,c)=><g key={r*11+c}><circle cx={(c+1)*4.25} cy={6.375+r*4.25} r=".39" fill="#7c8485"/><circle cx={(c+1)*4.25+.09} cy={6.375+r*4.25+.12} r=".16" fill="#303c42"/></g>))}</pattern>
 <linearGradient id="speed-wall" x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#dcdddd"/><stop offset=".43" stopColor="#f1f0eb"/><stop offset="1" stopColor="#d8d9d5"/></linearGradient>
 <linearGradient id="speed-red" x1="0" y1="0" x2=".4" y2="1"><stop stopColor="#f28d83"/><stop offset=".18" stopColor="#dc423d"/><stop offset=".52" stopColor="#b82731"/><stop offset=".83" stopColor="#8d1525"/><stop offset="1" stopColor="#6e0d1d"/></linearGradient>
 <linearGradient id="speed-grip" x1="0" y1="0" x2=".5" y2="1"><stop stopColor="#f29a8a"/><stop offset=".35" stopColor="#c03431"/><stop offset="1" stopColor="#8d1424"/></linearGradient>
 </defs>
 <rect width="288" height="574" fill="#dde6ed"/><path d="M8 9H224V542H8Z" fill="#9aa9b4" opacity=".34"/><rect x="8" y={ground} width="216" height="5" rx="1" fill="#a7b1b8"/><Lane left={12} lane={1}/><Lane left={119} lane={2}/>
 <g transform="translate(222,0)"><path d="M8 540V12H48" fill="none" stroke="#a4aeb8" strokeDasharray="3 3"/><path d={`M8 ${ground-.2*scale}L${8+15.5*scale*Math.tan(5*Math.PI/180)} ${top}`} stroke="#526c80" strokeWidth="5" fill="none"/><path d={`M12 ${ground-.2*scale}L${12+15.5*scale*Math.tan(5*Math.PI/180)} ${top}`} stroke="#f4f4ef" strokeWidth="1.5" fill="none"/><path d="M8 540L8 492A48 48 0 0 1 12.2 492L8 540" fill="#4475a144" stroke="#4475a1" strokeWidth=".5"/><text x="20" y="485" fontSize="11" fill="#244968">5°</text><text x="21" y="564" fontSize="10" fill="#3c526b">Side</text><text x="19" y="294" transform="rotate(-90 19 294)" fontSize="11" fill="#244968">15 m (49.2 ft)</text></g></>});
export function SpeedRoute(){
 const [playing,setPlaying]=useState(false),[progress,setProgress]=useState(0),[view,setView]=useState('full');const offset=useRef(0),position=useRef(0),positionMarker=useRef<SVGGElement>(null),pathCue=useRef<SVGGElement>(null);
 const paint=(p:number)=>{position.current=p;const [x,y]=at(p);positionMarker.current?.setAttribute('transform',`translate(${x} ${y})`);pathCue.current?.setAttribute('visibility',p>0?'visible':'hidden')};
 useEffect(()=>{paint(position.current)},[]);
 useEffect(()=>{if(!playing)return;let id=0,started=0,lastUpdate=0;const tick=(now:number)=>{if(!started)started=now;const p=Math.min(1,offset.current+(now-started)/8000);paint(p);if(now-lastUpdate>100||p===1){setProgress(p);lastUpdate=now}if(p<1)id=requestAnimationFrame(tick);else{offset.current=1;setPlaying(false)}};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[playing]);
 function toggle(){if(playing){offset.current=position.current;setProgress(position.current);setPlaying(false)}else{offset.current=position.current===1?0:position.current;if(position.current===1){paint(0);setProgress(0)}setPlaying(true)}}
 const views:Record<string,string>={full:'0 0 288 574',lower:'5 329 116 215',middle:'5 167 116 215',upper:'5 0 116 215',side:'217 0 72 574'};
 return <section className="speed-route"><div><h3>Standardized Speed Route</h3><p>The 15 m (49.2 ft) record wall has 20 large, asymmetric handholds, 11 small footholds, a starting pressure pad, and a finish touch pad in each of two identical lanes. The shape, location, and orientation of the holds are standardized.</p><p>Each lane is 3 m (9.8 ft) wide. The wall has a constant 5° overhang with flat, pale panels, not changing angles or volumes. The blue route cue shows one way through the holds; speed climbers may skip holds and use different sequences.</p><div className="speed-actions"><button className="outline" onClick={toggle}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':progress===1?'Replay':'Play Route'}</button><button className="outline" onClick={()=>{setPlaying(false);offset.current=0;paint(0);setProgress(0)}}><RotateCcw size={16}/> Reset</button></div><label className="speed-scrub">Route Progress<input type="range" min="0" max="100" value={Math.round(progress*100)} onChange={e=>{const value=Number(e.target.value)/100;setPlaying(false);offset.current=value;paint(value);setProgress(value)}}/></label><p className="smallprint">Layout and panel spacing follow the <a href="https://speedclimbing.org/documents/Speed_Licence_Rules_Walls.pdf#page=8" target="_blank" rel="noreferrer">IFSC Speed Licence Rules <ExternalLink size={12}/></a>. The shaded grip shape is an illustration based on the standard <a href="https://volxholds.com/product/speedholds-ifsc-hand-xxl" target="_blank" rel="noreferrer">Volx speed handhold <ExternalLink size={12}/></a>, not a manufacturer's installation template.</p></div>
 <div className="speed-wall-graphic"><label className="speed-view-label">Wall View<select value={view} onChange={e=>setView(e.target.value)}><option value="full">Full wall and side profile</option><option value="lower">Lower lane detail (start)</option><option value="middle">Middle lane detail</option><option value="upper">Upper lane detail (finish)</option><option value="side">Side profile (5° overhang)</option></select></label>
 <svg viewBox={views[view]} role="img" aria-label="Two standardized speed climbing lanes, each with 20 large red handholds and 11 small red footholds, showing mounting positions and 5 degree side profile"><SpeedWallStatic/><g transform="translate(12 0)" ref={pathCue} visibility="hidden"><polyline points={route.map(p=>p.join(',')).join(' ')} stroke="#245e8a" strokeWidth=".95" strokeDasharray="2 3" opacity=".6" fill="none"/><g ref={positionMarker}><circle r="5.6" fill="none" stroke="#174f84" strokeWidth="1.4"/><circle r="2" fill="#fff" stroke="#174f84" strokeWidth="1"/></g></g></svg><span>15 m (49.2 ft) · 20 Handholds · 11 Footholds per Lane</span></div></section>
}
