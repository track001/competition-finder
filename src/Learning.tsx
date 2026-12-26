import {useEffect,useState} from 'react';
import {Play,Pause,RotateCcw,Clock,Users,Eye,EyeOff,CheckCircle2,ArrowRight,Mountain} from 'lucide-react';
import {usacRules} from './events';

const formats=[
 {name:'Classic redpoint',tag:'Common citizen format',steps:['Choose a boulder','Attempt','Rest / choose another','Record completed climbs'],desc:'A shared climbing session lets athletes select problems and retry within the event rules. Under USA Climbing classic redpoint boulder scoring, five highest-value completed problems count; citizen comps may use different totals.',tip:'Use the session to collect achievable finishes before spending remaining time on a worthwhile challenge.',layout:'free'},
 {name:'Modified redpoint',tag:'Qualification format',steps:['Assigned boulders','Attempt','Return to queue','Record zones / tops'],desc:'Athletes work a defined set of category boulders within a session. Partial progress and attempts can matter. Check the number of boulders, attempt limits, and scoring in the event briefing.',tip:'Prioritize quality attempts and use the queue for recovery and permitted route reading.',layout:'free'},
 {name:'Flash',tag:'Timed rotation',steps:['Observe permitted beta','Enter boulder','Timed attempts','Rotate'],desc:'Athletes may receive permitted information or observe other climbers depending on event rules. A flash-format round can allow multiple attempts during the assigned time; a flash ascent specifically means a first-try send with prior information.',tip:'Use the permitted preview to plan, but avoid unauthorized coaching.',layout:'rotation'},
 {name:'Onsight',tag:'Timed / isolation',steps:['Isolation','First view','Timed attempts','Rotate'],desc:'Athletes encounter unfamiliar problems without unauthorized prior information. During a timed rotation, they read, attempt, adapt, and move when officials direct them.',tip:'Practice reading unfamiliar movement and resetting after unsuccessful attempts.',layout:'rotation'}
];
export function FormatLab(){
 const [idx,setIdx]=useState(0),[step,setStep]=useState(0),[run,setRun]=useState(false);const f=formats[idx];
 useEffect(()=>{if(!run)return;const timer=window.setTimeout(()=>step===3?setRun(false):setStep(step+1),1500);return()=>window.clearTimeout(timer)},[run,step,idx]);
 const rotation=f.layout==='rotation';
 return <div className="format-lab"><div className="format-tabs">{formats.map((x,i)=><button key={x.name} onClick={()=>{setIdx(i);setStep(0);setRun(false)}} aria-pressed={idx===i} className={idx===i?'chosen':''}>{x.name}</button>)}</div>
 <div className="format-description"><span className="tag">{f.tag}</span><h3>{f.name}</h3><p>{f.desc}</p>
 <div className="format-preview">
 <div className="format-stage"><div><small>Current phase</small><strong>{f.steps[step]}</strong></div>{step===3?<CheckCircle2 size={27}/>:rotation&&idx===3&&step===0?<EyeOff size={27}/>:rotation&&step===0?<Eye size={27}/>:step===2?<Clock size={27}/>:<Users size={27}/>}</div>
 <div className="format-lanes" aria-label={rotation?'Assigned timed lanes':'Free-choice climbing lanes'}>{[0,1,2].map((lane)=>{const active=rotation?lane===(step===3?1:0):lane===(step===2?1:0);return <div className={'format-lane '+(active?'active-lane':'')} key={lane}><div className="mini-wall"><Mountain size={20}/>{Array.from({length:5},(_,j)=><i key={j} style={{left:(17+(j*21+lane*12)%67)+'%',top:(15+j*15)+'%',background:lane===0?'#2276a7':lane===1?'#d28a3a':'#8465b1'}}/>)}</div><strong>Boulder {lane+1}</strong><span>{active?(rotation&&step===0?(idx===3?'Not yet visible':'Preview'):(step===3||step===1||step===2)?'Current lane':'Choose here'):rotation?'Assigned later':'Available'}</span></div>})}</div>
 <div className="format-queue"><Users size={19}/><span>{rotation?'Assigned order; move only at the signal':'Shared session; wait your turn, then requeue if required'}</span>{rotation&&<ArrowRight size={17}/>}</div>
 </div><div className="steps">{f.steps.map((s,i)=><button key={s} onClick={()=>{setRun(false);setStep(i)}} aria-pressed={step===i} className={'step '+(step===i?'step-active':'')}><span>{i+1}</span>{s}</button>)}</div>
 <div className="frame-controls"><button className="outline" onClick={()=>{if(step===3)setStep(0);setRun(!run)}}>{run?<Pause size={15}/>:<Play size={15}/>} {run?'Pause':'Play round preview'}</button><button className="outline" onClick={()=>{setStep(0);setRun(false)}}><RotateCcw size={15}/> Reset</button></div>
 <p className="coachtip"><strong>Coach's tip:</strong> {f.tip}</p><a href={usacRules} target="_blank" rel="noreferrer">2026–27 USA Climbing rulebook · Regulations 13–14 and Annex C</a></div></div>
}
