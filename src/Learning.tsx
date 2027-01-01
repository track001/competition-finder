import {useEffect,useRef,useState} from 'react';
import {Play,Pause,RotateCcw,Users,EyeOff,ArrowRight,ChevronLeft,CheckCircle2,ClipboardList} from 'lucide-react';
import {usacRules} from './events';
import {competitionProblems,drawProblem,type Problem,type Point} from './CompetitionProblems';
import {drawClimber} from './RulesLab';

const formats=[
 {name:'Classic Redpoint',desc:'Choose your own boulders during a shared session. You earn points for completed climbs, not partial progress. In USA Climbing classic redpoint bouldering, your five highest-point completed climbs count. A citizens competition may use a different number.',tip:'Finish climbs you feel confident on before spending time on harder ones.',steps:['Choose a boulder','Make an attempt','Rest and rejoin the line','Retry and record a top']},
 {name:'Modified Redpoint',desc:'You have a designated set of boulders for your category. A judge records scoring holds, such as a zone or top, and the attempts needed to reach them. You can return to a boulder within the round rules.',tip:'Secure the zone when possible and use rest time to rethink your movement.',steps:['Find your assigned set','Attempt and control the zone','Rest and rejoin the line','Retry and record a top']},
 {name:'Flash',desc:'You are allowed to see the boulder or receive information permitted by the event before climbing. Many flash-format rounds use a timed rotation. A flash of a climb means completing it on your first attempt with prior information.',tip:'Watch the permitted demonstration and plan your feet. Follow the event’s rules about coaching.',steps:['Preview the boulder','Enter and attempt','Retry within your time','Rotate at the signal']},
 {name:'Onsight',desc:'You cannot obtain advance information about the boulder beyond what the rules permit. After isolation or the official observation period, you read the problem during your assigned time, attempt it and rotate when instructed.',tip:'Read the start, zone and top first, then look for useful grip directions and foot positions.',steps:['Wait in isolation','See the boulder for the first time','Attempt during your turn','Rotate at the signal']}
];
const examples=[{id:'B07',value:500,problem:competitionProblems.top},{id:'B12',value:700,problem:competitionProblems.topMixedHolds},{id:'B19',value:900,problem:competitionProblems.topMixedVolumes}];

function RoundWall({problem,stage,showZone,target,animate,onComplete}:{problem:Problem;stage:string;showZone:boolean;target:number;animate:boolean;onComplete:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),done=useRef(onComplete);done.current=onComplete;
 useEffect(()=>{const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
  const scale=1.5,wall=document.createElement('canvas');wall.width=el.width=900;wall.height=el.height=615;const bg=wall.getContext('2d')!;bg.setTransform(scale,0,0,scale,0,0);drawProblem(bg,problem,{neighbors:false,showZone,heading:false});
  let raf=0,start=0;const paint=(position:number)=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(wall,0,0);ctx.setTransform(scale,0,0,scale,0,0);if(target<0)return;const a=Math.floor(position),b=Math.min(target,a+1),t=position-a,v=t*t*(3-2*t),f=problem.frames[b],prior=problem.frames[a];const contacts=f.contacts.map(c=>{const from=prior.contacts.find(x=>x.limb===c.limb)!.at;return {...c,at:[from[0]+(c.at[0]-from[0])*v,from[1]+(c.at[1]-from[1])*v] as Point}});drawClimber(ctx,{...f,contacts},position===target)};
  const tick=(now:number)=>{if(!start)start=now;const position=Math.min(target,(now-start)/430);paint(position);if(position<target)raf=requestAnimationFrame(tick);else done.current()};
  if(animate&&target>0&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(tick);else{paint(target);if(animate)done.current()}
  return()=>cancelAnimationFrame(raf);
 },[problem,stage,showZone,target,animate]);
 return <canvas ref={canvas} className="round-wall" width={900} height={615} role="img" aria-label={target<0?'Example competition wall with marked starting holds and finish.':`Athlete demonstrating ${problem.name.toLowerCase()}.`}/>;
}
export function FormatLab(){
 const [idx,setIdx]=useState(0),[step,setStep]=useState(0),[run,setRun]=useState(false),[selected,setSelected]=useState(0),[complete,setComplete]=useState(false),[replay,setReplay]=useState(0);
 const f=formats[idx],classic=idx===0,free=idx<2,example=examples[selected],problem=example.problem;
 const hidden=idx===3&&step===0,rotating=!free&&step===3,attempt=free?(step===1||step===3):step===2;
 const finalAttempt=free?step===3:step===2,firstAttempt=free&&step===1;
 const target=attempt?(finalAttempt?problem.frames.length-1:problem.zoneIndex):-1;
 const targetReached=!attempt||complete;
 const record=step===3&&free&&complete||!free&&(step===3||step===2&&complete);
 const zoneEarned=!classic&&(free?(step>=2||step===1&&complete):(step===3||step===2&&complete));
 const attempts=free?(step===0?0:step===1?1:step===2?1:2):step<2?0:1;
 const credited=classic?(record?example.value:0):null;
 function go(n:number){setComplete(false);setStep(n);setReplay(r=>r+1)}
 function reset(i=idx){setIdx(i);setSelected(0);setRun(false);go(0)}
 useEffect(()=>{if(!run||!targetReached)return;const timer=window.setTimeout(()=>step===3?setRun(false):go(step+1),1800);return()=>window.clearTimeout(timer)},[run,targetReached,step]);
 const action=step===0?(classic?'Pick a numbered climb by its difficulty or point value. Start with one you are confident you can finish.':idx===1?'This is the set for your category. Choose a boulder with an open queue.':idx===2?'Use the permitted demonstration or observation to read the sequence before your assigned turn.':'In isolation, you cannot see the competition boulders. Wait until the official calls you out.'):step===1?(free?(classic?'In this example, the climber makes progress but falls before the top. No points are awarded for that attempt.':'The climber controls the zone, then falls before reaching the top. The judge records the zone on attempt one.'):(idx===2?'The official starts your turn. You can use what you learned during the preview.':'The official brings you to the boulder. Identify the start, zone, top and permitted features.')):step===2?(free?'Step off the mats, rest, and return to the queue for this boulder or choose another. The first result stays on your scorecard.':'The athlete controls the zone and reaches the top on this example attempt.'):free?'The second attempt reaches the top. Record the completed climb using this round’s scoring system.':'Stop climbing when instructed. Your result is recorded; move to your next assigned boulder.';
 return <div className="format-lab round-demo">
 <div className="format-tabs" role="group" aria-label="Competition round format">{formats.map((x,i)=><button key={x.name} onClick={()=>reset(i)} aria-pressed={idx===i} className={idx===i?'chosen':''}>{x.name}</button>)}</div>
 <h3>{f.name}</h3><p>{f.desc}</p>
 <div className="round-stepper" aria-label="Round steps">{f.steps.map((s,i)=><button key={s} onClick={()=>{setRun(false);go(i)}} aria-pressed={step===i} className={step===i?'current':''}><span>{i+1}</span>{s}</button>)}</div>
 <div className="round-demo-grid">
 <div className="round-demo-visual">
  <div className="round-demo-title"><strong>{f.steps[step]}</strong><span>Step {step+1} of 4</span></div>
  {step===0&&free&&<div className="round-select" aria-label="Choose an illustrative boulder">{examples.map((x,i)=><button key={x.id} aria-pressed={selected===i} onClick={()=>{setSelected(i);setReplay(r=>r+1)}}>{x.id}{classic?<small>{x.value} pts</small>:<small>Assigned set</small>}</button>)}</div>}
  {hidden?<div className="round-isolation"><EyeOff size={36}/><strong>Isolation</strong><span>Wall not visible until the official releases you.</span></div>:rotating?<div className="round-isolation"><ArrowRight size={42}/><strong>Move to the next assigned boulder</strong><span>Wait for the official’s signal before entering.</span></div>:<RoundWall key={replay} problem={problem} stage={String(step)} showZone={!classic} target={target} animate={attempt} onComplete={()=>setComplete(true)}/>}
  <p className="round-action">{action}</p>
 </div>
 <div className="round-score">
  <h4><ClipboardList size={20}/> Example Scorecard</h4>
  <p>Illustrative results only. Follow your event’s actual scoring rules.</p>
  <div className="round-score-row"><span>Boulder</span><strong>{free?example.id:'Boulder 1'}</strong></div>
  <div className="round-score-row"><span>Attempts</span><strong>{attempts}</strong></div>
  {!classic&&<div className="round-score-row"><span>Zone</span><strong className={zoneEarned?'scored':''}>{zoneEarned?'✓ Attempt 1':'Not yet'}</strong></div>}
  <div className="round-score-row"><span>Top</span><strong className={record?'scored':''}>{record?`✓ Attempt ${free?2:1}`:'Not yet'}</strong></div>
  {classic&&<div className="round-total"><span>Points from this climb</span><strong>{credited}</strong></div>}
  {record&&<div className="round-record"><CheckCircle2 size={18}/> Result recorded</div>}
  <p className="round-coach"><b>Coach's tip:</b> {f.tip}</p>
 </div></div>
 <div className="round-controls"><button className="outline" disabled={step===0} onClick={()=>{setRun(false);go(step-1)}}><ChevronLeft size={17}/> Previous</button><button className="outline" onClick={()=>{if(attempt){setComplete(false);setReplay(r=>r+1)}else{if(step===3)go(0);setRun(!run)}}}>{attempt?<RotateCcw size={16}/>:run?<Pause size={16}/>:<Play size={16}/>} {attempt?'Replay attempt':run?'Pause preview':'Play preview'}</button><button className="reading-continue" onClick={()=>{setRun(false);step===3?reset():go(step+1)}}>{step===3?'Start over':'Next step'} <ArrowRight size={17}/></button></div>
 <p className="round-rule"><Users size={16}/> {free?'Shared session: respect the queue and keep the landing area clear.':'Assigned turn: follow the official’s timing and rotation instructions.'}</p>
 <a href={usacRules} target="_blank" rel="noreferrer">2026–27 USA Climbing rulebook · Regulations 13–14 and Annex C</a>
 </div>
}
