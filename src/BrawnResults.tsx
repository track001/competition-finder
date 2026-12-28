import {useState} from 'react';
import {CalendarDays,FileText,ExternalLink,PlayCircle,Trophy,Download} from 'lucide-react';

const eventPage='https://springsclimbingcenter.com/battleofbrawn';
const video='di7EF7pGIgk';
const results=[
 {title:'Citizens Results',detail:'Full original score sheet (6 pages).',file:'2026-citizens-results.pdf',source:'https://drive.google.com/file/d/1HzHNlmjQN6QKky1OSp_IhdYlYANsxpba/view'},
 {title:'Open Qualifier Results',detail:'Men’s and women’s score sheets; PDF copy of SCC’s published images.',file:'2026-open-qualifiers-results.pdf',source:'https://springsclimbingcenter.com/2026-brawn-open-qualifier-results'},
 {title:'Open Finals Results',detail:'Final standings; PDF copy of SCC’s published score sheet.',file:'2026-open-finals-results.pdf',source:'https://images.squarespace-cdn.com/content/v1/5473b8c0e4b0bf373db4f0f5/fb0b60c8-9c55-45af-9154-464ecd13d09c/OPEN%2BFINALS%2BSCORES.png'}
];
export function BrawnResults(){
 const [watch,setWatch]=useState(false);
 return <section id="battle-of-brawn" className="brawn-archive" aria-labelledby="brawn-title">
 <div className="brawn-heading"><Trophy size={28}/><div><h3 id="brawn-title">Battle of Brawn V</h3><p><CalendarDays size={15}/> Friday, November 6 – Saturday, November 7, 2026</p></div><a href={eventPage} target="_blank" rel="noreferrer">Official Event Page <ExternalLink size={14}/></a></div>
 <p>SCC hosts its annual Citizens and Open (Pro) bouldering competition in the fall, usually late October through November. The 2027 dates have not been announced. Review the 2026 results and watch the Open finals to see how athletes approach competition problems.</p>
 <div className="brawn-results">{results.map(r=><article key={r.file}><FileText size={23}/><h4>{r.title}</h4><p>{r.detail}</p><div><a href={'./brawn/'+r.file} target="_blank" rel="noreferrer">View PDF <ExternalLink size={14}/></a><a href={'./brawn/'+r.file} download>Download <Download size={14}/></a><a href={r.source} target="_blank" rel="noreferrer">Original <ExternalLink size={14}/></a></div></article>)}</div>
 <div className="brawn-video"><div className="brawn-video-frame">{watch?<iframe src={'https://www.youtube-nocookie.com/embed/'+video+'?start=17&playsinline=1&autoplay=1'} title="Battle of Brawn V Open Finals livestream replay" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button className="brawn-play" onClick={()=>setWatch(true)}><PlayCircle size={52}/><strong>Watch the Open Finals Replay</strong><span>November 7, 2026</span></button>}</div><p>Official finals livestream replay. While you watch, notice how each athlete reads the problem, changes their plan between attempts, and uses their time.</p><a href={'https://www.youtube.com/watch?v='+video} target="_blank" rel="noreferrer">Watch on YouTube <ExternalLink size={14}/></a>{watch&&<button className="brawn-close-video" onClick={()=>setWatch(false)}>Close player</button>}</div>
 </section>
}
