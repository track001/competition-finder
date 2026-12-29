import {useState,useEffect,useRef} from 'react';
import {hold} from './HoldRender';
import type {HoldKind} from './HoldRender';
import {wallTerrain,volume,tealVolume,flash,flashEnd,pairFlash,wallDisk,FLASH_AXIS,START_INK,ZONE_INK} from './CompetitionWall';
import {ExternalLink} from 'lucide-react';
const official='https://usaclimbing.org/wp-content/uploads/2026/09/USA_Climbing_Rulebook_2026-2027.20260901.pdf';
function ScoringWall({mode,active}:{mode:'host'|'usac';active:number}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
  ctx.setTransform(2,0,0,2,0,0);wallTerrain(ctx,1);
  const yellow='#e9bd23',up=FLASH_AXIS+Math.PI,down=FLASH_AXIS;
  const entries:[number,number,number,number,number,HoldKind][]=[[5,262,291,25,17,'foot'],[10,365,197,47,29,'pinchRail'],[15,318,235,68,32,'comma'],[20,426,133,73,40,'leaf'],[25,511,52,90,54,'wave']];
  // Start tape marks the two hands on the yellow hold, and both feet on the cyan volume.
  const hands=pairFlash(145,283,up,65),feet=pairFlash(147,342,down,35);hands.forEach(f=>flash(ctx,f));feet.forEach(f=>flash(ctx,f));
  volume(ctx,[[110,356],[147,319],[174,354]],[147,342],tealVolume,'ridge');
  volume(ctx,[[208,356],[253,311],[280,357]],[238,334],tealVolume,'truncated');
  volume(ctx,[[332,215],[363,158],[403,218]],[366,196],tealVolume);
  volume(ctx,[[390,150],[411,89],[459,145]],[429,129],tealVolume,'ridge');
  volume(ctx,[[465,88],[521,19],[556,94]],[513,61],tealVolume,'truncated');
  volume(ctx,[[457,279],[493,231],[536,301]],[503,270],tealVolume,'ridge');
  hold(ctx,145,283,72,38,yellow,.45,'pinchRail');hold(ctx,208,319,39,20,yellow,-.3,'wedge');
  hold(ctx,402,84,65,25,yellow,.85,'blade');hold(ctx,487,111,36,21,yellow,.5,'pinch');
  const startEnd=hands.map(f=>flashEnd(f));wallDisk(ctx,'START',[(startEnd[0][0]+startEnd[1][0])/2-4,(startEnd[0][1]+startEnd[1][1])/2-5],17);
  for(const [v,x,y,w,h,kind] of entries){
   const scored=mode==='host'||v===5||v===10||v===25;
   const marker={x:x+(v===25?-31:12),y:y+(v===25?8:7),angle:v===25?up:down,length:v===25?38:50};
   if(scored)flash(ctx,marker,v===25?START_INK:ZONE_INK);
   hold(ctx,x,y,w,h,yellow,v===25?.85:v===15?-.4:.42,kind);
   if(scored){const end=flashEnd(marker);wallDisk(ctx,String(v),end,17);if(v===active){ctx.save();ctx.strokeStyle='#214b68';ctx.lineWidth=3;ctx.beginPath();ctx.arc(...end,21,0,Math.PI*2);ctx.stroke();ctx.restore()}}
  }
 },[mode,active]);
 return <canvas ref={canvas} width={1200} height={820} role="img" aria-label={'Competition wall with yellow holds and cyan volumes. Four start markings and numbered scoring holds. Selected score: '+active}/>;
}
export function MultiZoneScoring(){
 const [mode,setMode]=useState<'host'|'usac'>('host'),[target,setTarget]=useState(15),[attempt,setAttempt]=useState(3);
 const values=mode==='host'?[5,10,15,20,25]:[5,10,25];
 const active=values.includes(target)?target:values[values.length-1];
 const score=mode==='usac'?Math.max(0,active-.1*(attempt-1)).toFixed(1):active.toString();
 return <section className="multi-zone"><h3>Multi-Zone / Progressive Point Scoring</h3><p>Some competitions assign a point value to several holds within a single boulder. A numbered sign beside a hold tells you how many points it is worth, not how difficult the climb is. This scoring method can be used in different competition formats.</p>
 <div className="multi-tabs"><button aria-pressed={mode==='host'} onClick={()=>{setMode('host');setTarget(15)}}>Example Host Rules</button><button aria-pressed={mode==='usac'} onClick={()=>{setMode('usac');setTarget(10)}}>USA Climbing (2026–27)</button></div>
 <div className="multi-zone-grid"><div className="multi-wall"><ScoringWall mode={mode} active={active}/><p className="multi-wall-note">In this example, yellow holds and cyan volumes are permitted.</p></div><div><h4>{mode==='host'?'Example: 5 / 10 / 15 / 20 / 25':'Low Zone / Zone / Top'}</h4><p>{mode==='host'?'The host may use 5, 10, 15, 20, and 25 points, or different values. In this example, if you reach the 15-point hold, you earn 15 points, not 5 + 10 + 15. Ask how tries and ties affect scores.':'Under 2026–27 USA Climbing Annex C, 5 points may be awarded for a Low Zone when used, 10 for Zone, and 25 for Top. Subtract 0.1 for each failed try before reaching that scoring hold. Use the highest score you earned.'}</p><label>Highest Scoring Hold<select value={active} onChange={e=>setTarget(Number(e.target.value))}>{values.map(v=><option key={v} value={v}>{v} {v===25?'(Top)':'Points'}</option>)}</select></label><label>Attempt Number<select value={attempt} onChange={e=>setAttempt(Number(e.target.value))}>{[1,2,3,4,5,6,7,8,9,10].map(v=><option key={v}>{v}</option>)}</select></label><div className="score-result"><strong>{score}</strong><span>{mode==='host'?'Points before any deductions required by the host':'Points after attempt deduction'}</span></div></div></div>
 <ul><li>Get steady on the marked start before climbing. Begin each new attempt at the start, not at the last scoring hold reached.</li><li>Control the scoring hold with a hand according to the event's rules. Touching it while falling may not count. Secure the lower scoring holds as you go when possible; if you skip them and fall, you may miss out on points.</li><li>Hold the marked finish as required. Record your attempts and the highest score the judge awards.</li><li>Do not add the values of each placard together unless the host specifically says to add scores together.</li></ul><p className="region-reference"><a href={official} target="_blank" rel="noreferrer">USA Climbing Rulebook, Annex C §5.1 and §10 <ExternalLink size={13}/></a> · <a href="https://www.cruxclimbingcenter.com/south-austin/batcitybash/" target="_blank" rel="noreferrer">Example of a host's 5/10/15/25 multi-zone format</a>.</p></section>
}
