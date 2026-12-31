import {createContext,useContext,useState,type ReactNode} from 'react';
import {ArrowRight,ChevronLeft,CheckCircle2,Lightbulb,RotateCcw} from 'lucide-react';

type Progress=Record<string,string[]>;
const storageKey='compfinder-learning-v1';
// The unlinked developer diagnostic runs an isolated practice session.
const diagnostic=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('qa')==='mobile';
function readProgress():Progress{
 if(diagnostic)return {};
 try{const obj=JSON.parse(localStorage.getItem(storageKey)||'{}');if(!obj||typeof obj!=='object'||Array.isArray(obj))return {};return Object.fromEntries(Object.entries(obj).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,[...new Set((v as unknown[]).filter((id):id is string=>typeof id==='string'))]]))}catch{return {}}
}
const Context=createContext<{progress:Progress;mark:(lesson:string,id:string)=>void;reset:()=>void;stored:boolean}>({progress:{},mark:()=>{},reset:()=>{},stored:false});
export function LearningProgressProvider({children}:{children:ReactNode}){
 const [progress,setProgress]=useState<Progress>(readProgress);
 const [stored,setStored]=useState(()=>{if(diagnostic)return false;try{localStorage.setItem('compfinder-learning-test','1');localStorage.removeItem('compfinder-learning-test');return true}catch{return false}});
 function persist(next:Progress){if(diagnostic)return;try{localStorage.setItem(storageKey,JSON.stringify(next));setStored(true)}catch{setStored(false)}}
 function mark(lesson:string,id:string){if(progress[lesson]?.includes(id))return;const next={...progress,[lesson]:[...(progress[lesson]||[]),id]};setProgress(next);persist(next)}
 function reset(){setProgress({});persist({})}
 return <Context.Provider value={{progress,mark,reset,stored}}>{children}</Context.Provider>
}
export const useLearningProgress=()=>useContext(Context);
export function LessonMeter({done,total,label='Completed'}:{done:number;total:number;label?:string}){
 return <div className="lesson-meter"><div className="lesson-meter-label"><span>{label}</span><strong>{Math.min(done,total)} of {total}</strong></div><div className="lesson-meter-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(done,total)}><span style={{width:(total?Math.min(100,done/total*100):0)+'%'}}/></div></div>
}
export type QuickQuestion={id:string;title:string;scenario:string;choices:string[];correct:number;feedback:string[];hint?:string};
export function ChallengeDeck({lesson,title,questions}:{lesson:string;title:string;questions:QuickQuestion[]}){
 const {progress,mark}=useLearningProgress();const [index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[hint,setHint]=useState(false);const q=questions[index],solved=questions.filter(x=>progress[lesson]?.includes(x.id)).length;
 function go(i:number){setIndex(i);setChoice(null);setHint(false)}
 function answer(i:number){setChoice(i);if(i===q.correct)mark(lesson,q.id)}
 return <div className="challenge-deck">
 <div className="challenge-deck-top"><div><h3>{title}</h3><p>Pick what makes sense, then see why.</p></div><div className="deck-meter"><LessonMeter done={solved} total={questions.length}/></div></div>
 <div className="challenge-pips" aria-label="Choose a question">{questions.map((x,i)=><button type="button" key={x.id} className={(index===i?'active ':'')+(progress[lesson]?.includes(x.id)?'solved':'')} aria-label={'Question '+(i+1)+(progress[lesson]?.includes(x.id)?', completed':'')} aria-pressed={index===i} onClick={()=>go(i)}>{progress[lesson]?.includes(x.id)?<CheckCircle2 size={17}/>:i+1}</button>)}</div>
 <div className="challenge-situation"><span className="challenge-label">Question {index+1} of {questions.length}</span><h4>{q.title}</h4><p>{q.scenario}</p></div>
 <div className="challenge-options">{q.choices.map((opt,i)=><button key={opt} aria-pressed={choice===i} className={choice===i?'selected '+(i===q.correct?'answer-right':'answer-rethink'):''} onClick={()=>answer(i)}><span className="option-letter">{String.fromCharCode(65+i)}</span><span>{opt}</span>{choice===i&&i===q.correct?<CheckCircle2 size={20}/>:<ArrowRight size={18}/>}</button>)}</div>
 {q.hint&&<div className="challenge-hint"><button className="hint-button" onClick={()=>setHint(!hint)} aria-expanded={hint}><Lightbulb size={16}/> {hint?'Hide hint':'Need a hint?'}</button>{hint&&<p>{q.hint}</p>}</div>}
 {choice!==null&&<div className={'verdict challenge-feedback '+(choice===q.correct?'correct':'tryagain')} role="status"><strong>{choice===q.correct?'Nice work.':'Think it through.'}</strong><p><b>{choice===q.correct?'Why this works:':'Why that choice does not work:'}</b> {q.feedback[choice]}</p>{choice!==q.correct&&<p><b>Better answer:</b> {q.choices[q.correct]}<br/>{q.feedback[q.correct]}</p>}</div>}
 <div className="challenge-navigation"><button className="outline" disabled={index===0} onClick={()=>go(index-1)}><ChevronLeft size={17}/> Previous</button><button className="challenge-next" onClick={()=>go((index+1)%questions.length)}>{index<questions.length-1?'Next challenge':'Review challenges'} {index<questions.length-1?<ArrowRight size={18}/>:<RotateCcw size={17}/>}</button></div>
 </div>
}
