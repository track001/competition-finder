import React,{useEffect,useRef,useState} from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, XCircle, CircleHelp, ChevronRight } from 'lucide-react';
import {usacRules} from './events';

type P=[number,number]; type Pose={head:P; shoulder:P; hip:P; lh:P;rh:P;lf:P;rf:P;le:P;re:P;lk:P;rk:P};
const start:Pose={head:[160,195],shoulder:[160,215],hip:[166,255],lh:[103,185],rh:[200,183],lf:[106,284],rf:[213,284],le:[128,218],re:[192,219],lk:[130,260],rk:[206,260]};
const mid:Pose={head:[210,140],shoulder:[205,162],hip:[200,202],lh:[103,185],rh:[275,115],lf:[106,284],rf:[213,284],le:[145,175],re:[244,150],lk:[148,240],rk:[235,239]};
const zone:Pose={head:[244,115],shoulder:[240,138],hip:[233,188],lh:[200,183],rh:[275,115],lf:[177,229],rf:[298,217],le:[209,155],re:[268,151],lk:[194,197],rk:[269,186]};
const top:Pose={head:[276,63],shoulder:[276,86],hip:[262,133],lh:[260,35],rh:[290,35],lf:[200,183],rf:[298,217],le:[247,67],re:[305,65],lk:[232,152],rk:[307,159]};
const fall:Pose={head:[276,170],shoulder:[276,194],hip:[275,239],lh:[238,145],rh:[318,146],lf:[252,285],rf:[320,284],le:[237,181],re:[317,188],lk:[244,255],rk:[312,260]};
const flag:Pose={...zone,rf:[365,167],rk:[304,178]};
const useWall:Pose={...zone,rf:[365,185],rk:[303,180]};
const useHold:Pose={...zone,rf:[367,218],rk:[303,185]};
const above:Pose={...start,rh:[275,115],re:[225,143]};
const tap:Pose={...top,rh:[330,66],re:[311,101],hip:[277,144]};
const zoneTap:Pose={...mid,rh:[275,115],hip:[243,206],rk:[270,245],rf:[300,286]};
const scenarios = [
 {id:'start',label:'Valid start',prompt:'Both hands and both feet establish on the designated starts before the first move.',answer:true,verdict:'Valid start',reason:'The climber establishes the required starting position with control before moving onward.',frames:[start,start,mid],rule:'Competition Rules §7'},
 {id:'false',label:'False start',prompt:'The climber moves to another hold before establishing the marked feet and hands.',answer:false,verdict:'Invalid attempt',reason:'Moving for progress before controlling the designated starting position is a false start.',frames:[{...start,rf:[216,310]},above,fall],rule:'Competition Rules §7'},
 {id:'zone',label:'Zone control',prompt:'Watch the climber reach the marked zone and establish control.',answer:true,verdict:'Zone credited',reason:'The athlete holds the zone in a controlled position before proceeding. Zone credit records partial progress.',frames:[start,mid,zone,zone],rule:'Competition Rules §9'},
 {id:'zoneTap',label:'Zone slap',prompt:'The climber briefly contacts the zone as their momentum carries them away.',answer:false,verdict:'No zone credit',reason:'A fleeting touch without the required controlled movement is not enough to earn zone credit.',frames:[mid,zoneTap,fall,fall],rule:'Competition Rules §9'},
 {id:'top',label:'Controlled top',prompt:'Both hands independently contact the marked finish and the climber stabilizes.',answer:true,verdict:'Top credited',reason:'Both hands are on the finish with clear control before time expires. There is no universal fixed three-second rule.',frames:[start,mid,zone,top,top],rule:'Competition Rules §8'},
 {id:'topTap',label:'Uncontrolled finish',prompt:'The climber reaches for the finish, but only touches it with one hand before falling.',answer:false,verdict:'No top credit',reason:'A brief one-handed contact does not meet the required match and control for this marked finish. Earlier earned zone credit may remain.',frames:[zone,tap,fall,fall],rule:'Competition Rules §8'},
 {id:'blackFlag',label:'Black tape · air flag',prompt:'The free leg passes beyond the tape without touching or using the restricted surface.',answer:true,verdict:'Allowed in this example',reason:'An air flag is not use of the restricted wall or holds. Actual contact, advantage, intentional use, and safety are evaluated by officials.',frames:[zone,flag,flag],rule:'Competition Rules §1.14, note 8'},
 {id:'blackUse',label:'Black tape · wall use',prompt:'The free foot presses against the wall beyond black tape to stabilize the climber.',answer:false,verdict:'Out of bounds',reason:'Black tape excludes the marked wall surface as well as holds beyond it. Using the surface for stability is an advantage.',frames:[zone,useWall,useWall],rule:'Competition Rules §1.14, note 8'},
 {id:'redWall',label:'Red tape · wall use',prompt:'The climber smears on plain wall beyond the red tape without using a prohibited hold.',answer:true,verdict:'Allowed in this example',reason:'Where red boundary tape is permitted, it restricts holds, not the plain wall. Red tape is not permitted at USA Climbing national events.',frames:[zone,useWall,useWall],rule:'Competition Rules §1.14, note 8'},
 {id:'redHold',label:'Red tape · hold use',prompt:'The climber steps onto a hold beyond the red tape for support.',answer:false,verdict:'Out of bounds',reason:'A hold beyond the red boundary is prohibited. Using it for support or progression is not permitted.',frames:[zone,useHold,useHold],rule:'Competition Rules §1.14, note 8'}
];
const holds:[number,number,number,number,string][]=[[103,185,23,12,'start'],[200,183,23,11,'start'],[106,284,20,8,'start'],[213,284,20,8,'start'],[177,229,17,9,'normal'],[298,217,20,10,'normal'],[275,115,28,14,'zone'],[275,35,36,13,'top'],[367,218,20,10,'other'],[350,83,18,11,'other'],[83,75,22,11,'other'],[137,120,14,9,'normal'],[230,78,17,8,'normal'],[55,245,14,9,'other']];
function interpolate(a:Pose,b:Pose,t:number){const result={} as Pose; for(const k of Object.keys(a) as (keyof Pose)[]) result[k]=[a[k][0]+(b[k][0]-a[k][0])*t,a[k][1]+(b[k][1]-a[k][1])*t]; return result}
function render(ctx:CanvasRenderingContext2D,p:Pose,scenario:string,frame:number){
 const W=450,H=328;ctx.clearRect(0,0,W,H);ctx.fillStyle='#e9edf1';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#dce3e9';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(450,0);ctx.lineTo(360,328);ctx.lineTo(0,328);ctx.fill();
 ctx.strokeStyle='#c6d0d9';ctx.lineWidth=1;for(let i=20;i<W;i+=28)for(let j=15;j<310;j+=28){ctx.beginPath();ctx.arc(i,j,1.2,0,Math.PI*2);ctx.stroke()}
 ctx.strokeStyle='#c5cdd4';ctx.beginPath();ctx.moveTo(0,100);ctx.lineTo(450,125);ctx.moveTo(160,0);ctx.lineTo(70,310);ctx.stroke();
 const boundary=scenario.startsWith('black')||scenario.startsWith('red');
 if(boundary){ctx.fillStyle=scenario.startsWith('black')?'#23334a16':'#cc343419';ctx.fillRect(337,0,113,310);ctx.fillStyle=scenario.startsWith('black')?'#17202d':'#c72c35';ctx.fillRect(334,0,7,310);ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText(scenario.startsWith('black')?'WALL + HOLDS':'HOLDS ONLY',393,18)}
 ctx.fillStyle='#b3bfca';ctx.fillRect(0,310,W,18);
 for(const [x,y,rx,ry,k] of holds){ctx.save();ctx.translate(x,y);ctx.rotate(-.14);ctx.fillStyle=k==='other'?'#a7b1bb':k==='zone'?'#ecb349':'#3072aa';ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#14273c';ctx.beginPath();ctx.arc(0,0,2,0,Math.PI*2);ctx.fill();ctx.restore();if(k==='start'||k==='top'||k==='zone'){ctx.fillStyle=k==='zone'?'#df9520':'#e5f2ff';ctx.fillRect(x-rx-6,y-ry-5,5,ry*2+10);}}
 const label=(s:string,x:number,y:number,c:string)=>{ctx.font='bold 11px Arial';ctx.textAlign='left';ctx.fillStyle=c;ctx.fillText(s,x,y)};
 label('TOP',320,39,'#1f4f78');label('ZONE',314,116,'#845300');label('START ×4',22,304,'#1f4f78');
 function line(a:P,b:P,color:string,width:number){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke()}
 const skin='#c58d65',shirt='#143b65',pants='#36495b';
 // Rear-facing figure. Joint positions interpolate to make each movement visible.
 line(p.hip,p.lk,pants,15);line(p.lk,p.lf,pants,13);line(p.hip,p.rk,pants,15);line(p.rk,p.rf,pants,13);
 line(p.lf,[p.lf[0]-6,p.lf[1]+2], '#162332',12);line(p.rf,[p.rf[0]+6,p.rf[1]+2],'#162332',12);
 line(p.shoulder,p.hip,shirt,31);line(p.shoulder,p.le,shirt,15);line(p.le,p.lh,skin,11);line(p.shoulder,p.re,shirt,15);line(p.re,p.rh,skin,11);
 ctx.fillStyle=skin;ctx.beginPath();ctx.arc(...p.head,15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#292c34';ctx.beginPath();ctx.arc(p.head[0]-2,p.head[1]-4,12,Math.PI,Math.PI*2);ctx.fill();
 for(const q of [p.lh,p.rh]){ctx.fillStyle=skin;ctx.beginPath();ctx.arc(...q,6,0,Math.PI*2);ctx.fill()}
 ctx.font='10px Arial';ctx.textAlign='right';ctx.fillStyle='#415367';ctx.fillText('ILLUSTRATIVE WALL',440,322);
 if(!boundary && frame>0.75 && scenario==='top'){ctx.strokeStyle='#e0ad32';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(275,35,44,19,0,0,Math.PI*2);ctx.stroke()}
}
export function JudgeLab(){
 const [selected,setSelected]=useState(4);const [playing,setPlaying]=useState(false);const [progress,setProgress]=useState(0);const [guess,setGuess]=useState<boolean|null>(null);
 const canvas=useRef<HTMLCanvasElement>(null);const last=useRef(0);const scen=scenarios[selected];const displayProgress=progress;
 useEffect(()=>{const el=canvas.current;const ctx=el?.getContext('2d');if(!el||!ctx)return;const i=Math.min(scen.frames.length-2,Math.floor(displayProgress*(scen.frames.length-1)));const t=Math.min(1,Math.max(0,displayProgress*(scen.frames.length-1)-i));render(ctx,interpolate(scen.frames[i],scen.frames[i+1],t*t*(3-2*t)),scen.id,displayProgress)},[scen,displayProgress]);
 useEffect(()=>{if(!playing)return;let raf=0;last.current=0;const tick=(now:number)=>{if(!last.current)last.current=now;const delta=now-last.current;last.current=now;setProgress(p=>Math.min(1,p+delta/4400));raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[playing,selected]);
 useEffect(()=>{if(progress>=1)setPlaying(false)},[progress]);
 function select(i:number){setSelected(i);setProgress(0);setPlaying(false);setGuess(null)}
 return <div className="judge-lab"><div className="lab-heading"><div><h3>Be the judge</h3><p>Watch an example, then decide whether the movement earns credit or is permitted.</p></div><CircleHelp size={25}/></div>
 <div className="lab-grid"><div className="scenario-list" aria-label="Judging example">{scenarios.map((s,i)=><button key={s.id} className={i===selected?'chosen':''} onClick={()=>select(i)} aria-pressed={i===selected}>{s.label}<ChevronRight size={14}/></button>)}</div>
 <div className="lab-main"><div className="wall"><canvas ref={canvas} width={450} height={328} role="img" aria-label={scen.prompt}/></div>
 <div className="playbar"><button className="control" onClick={()=>{if(progress>=1)setProgress(0);setPlaying(!playing)}} aria-label={playing?'Pause animation':'Play animation'}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play'} </button><input type="range" min="0" max="100" value={Math.round(progress*100)} onChange={e=>{setPlaying(false);setProgress(Number(e.target.value)/100)}} aria-label="Animation progress"/><button className="control" onClick={()=>{setProgress(0);setPlaying(true);setGuess(null)}} aria-label="Replay animation"><RotateCcw size={16}/></button></div>
 <h4>{scen.label}</h4><p>{scen.prompt}</p><div className="judge-buttons"><button onClick={()=>setGuess(true)} className={guess===true?'chosen':''}><CheckCircle2 size={17}/> Approve</button><button onClick={()=>setGuess(false)} className={guess===false?'chosen':''}><XCircle size={17}/> Do not approve</button></div>
 {guess!==null&&<div className={'verdict '+(guess===scen.answer?'correct':'tryagain')} role="status"><strong>{guess===scen.answer?'Correct!':'Not quite.'} {scen.verdict}</strong><p>{scen.reason}</p><a href={usacRules} target="_blank" rel="noreferrer">USA Climbing 2026–27 · {scen.rule}</a></div>}
 </div></div><p className="smallprint">Illustrative, simplified practice scenarios, not official judging instructions. Actual officials and event briefings determine rulings. Confirm local tape conventions before climbing.</p></div>
}
const formats=[
 {name:'Classic redpoint',tag:'Common citizen format',steps:['Choose a boulder','Attempt','Rest / choose another','Record completed climbs'],desc:'Climb in a shared session, select problems, and retry as rules allow. In USA Climbing classic redpoint boulder, the five highest-valued completed problems count; citizen comps may differ.',tip:'Build a base of achievable finishes before spending a lot of time on projects.'},
 {name:'Modified redpoint',tag:'Qualification format',steps:['Assigned boulders','Attempt','Return to queue','Record zones / tops'],desc:'A set of category-specific boulders is available within a session. Under USA Climbing rules, partial progress and attempts matter. A typical boulder set has 6–10 problems.',tip:'Prioritize quality attempts, rest between them, and keep track of remaining time.'},
 {name:'Flash',tag:'Timed rotation',steps:['Observe permitted beta','Enter boulder','Timed attempts','Rotate'],desc:'Athletes may receive permitted information or observe other climbers depending on event rules. A flash format can allow multiple attempts during the allotted time, unlike a single first-try flash ascent.',tip:'Use the permitted preview to plan, but avoid unauthorized coaching.'},
 {name:'Onsight',tag:'Timed / isolation',steps:['Isolation','First view','Timed attempts','Rotate'],desc:'No prior knowledge beyond permitted observation. Athletes encounter unfamiliar problems and have the assigned time to solve them. USA Climbing youth boulder onsight rotations commonly use four minutes.',tip:'Practice reading the wall, revising beta quickly, and resetting after unsuccessful attempts.'}
];
export function FormatLab(){const [idx,setIdx]=useState(0);const [step,setStep]=useState(-1);const [run,setRun]=useState(false);const f=formats[idx];useEffect(()=>{if(!run)return;const timer=window.setInterval(()=>setStep(s=>(s+1)%4),1100);return()=>window.clearInterval(timer)},[run]);return <div className="format-lab"><div className="format-tabs">{formats.map((x,i)=><button key={x.name} onClick={()=>{setIdx(i);setStep(-1);setRun(false)}} aria-pressed={idx===i} className={idx===i?'chosen':''}>{x.name}</button>)}</div><div className="format-description"><span className="tag">{f.tag}</span><h3>{f.name}</h3><p>{f.desc}</p><div className="steps">{f.steps.map((s,i)=><div key={s} className={'step '+(step===i?'step-active':'')}><span>{i+1}</span>{s}</div>)}</div><button className="outline" onClick={()=>{setRun(!run);if(!run)setStep(0)}}>{run?<Pause size={15}/>:<Play size={15}/>} {run?'Pause':'Play round preview'}</button><p className="coachtip"><strong>Coach's tip:</strong> {f.tip}</p><a href={usacRules} target="_blank" rel="noreferrer">2026–27 USA Climbing rulebook · Regulations 13–14 and Annex C</a></div></div>}
