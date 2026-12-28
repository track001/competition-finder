import {useState,useRef,useEffect} from 'react';
import {CalendarDays,FileText,ExternalLink,PlayCircle,Trophy,Download,Maximize2,X,ChevronLeft,ChevronRight,ZoomIn,ZoomOut} from 'lucide-react';

const eventPage='https://springsclimbingcenter.com/battleofbrawn';
const video='di7EF7pGIgk';
const results=[
 {title:'Citizens Results',detail:'Full original score sheet (6 pages).',file:'2026-citizens-results.pdf',pages:[[1391,1800],[1391,1800],[1391,1800],[1391,1800],[1391,1800],[1391,1800]],source:'https://drive.google.com/file/d/1HzHNlmjQN6QKky1OSp_IhdYlYANsxpba/view'},
 {title:'Open Qualifier Results',detail:'Men’s and women’s score sheets; PDF copy of SCC’s published images.',file:'2026-open-qualifiers-results.pdf',pages:[[1800,1671],[1800,1019]],source:'https://springsclimbingcenter.com/2026-brawn-open-qualifier-results'},
 {title:'Open Finals Results',detail:'Final standings; PDF copy of SCC’s published score sheet.',file:'2026-open-finals-results.pdf',pages:[[1800,488]],source:'https://images.squarespace-cdn.com/content/v1/5473b8c0e4b0bf373db4f0f5/fb0b60c8-9c55-45af-9154-464ecd13d09c/OPEN%2BFINALS%2BSCORES.png'}
];
function ResultPreview({result:r}:{result:typeof results[number]}){
 const [page,setPage]=useState(0),[zoom,setZoom]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),body=useRef<HTMLDivElement>(null),expand=useRef<HTMLButtonElement>(null);
 const url=(i:number)=>'./brawn/previews/'+r.file.replace('.pdf','')+'-'+(i+1)+'.webp';
 const pdf='./brawn/'+r.file;
 useEffect(()=>{const previous=document.body.style.overflow;return()=>{if(dialog.current?.open)document.body.style.overflow=previous}},[]);
 function show(){setZoom(false);dialog.current?.showModal();document.body.style.overflow='hidden'}
 function close(){dialog.current?.close()}
 function onClose(){document.body.style.overflow='';setZoom(false);expand.current?.focus({preventScroll:true})}
 function move(i:number){setPage(i);body.current?.scrollTo(0,0)}
 const pager=(label:string)=><div className="result-pager" aria-label={label}><button type="button" aria-label="Previous PDF page" disabled={page===0} onClick={()=>move(page-1)}><ChevronLeft size={19}/></button><span aria-live="polite">Page {page+1} of {r.pages.length}</span><button type="button" aria-label="Next PDF page" disabled={page===r.pages.length-1} onClick={()=>move(page+1)}><ChevronRight size={19}/></button></div>;
 const images=(expanded:boolean)=>r.pages.map(([w,h],i)=><img key={i} src={url(i)} width={w} height={h} alt={r.title+', page '+(i+1)} loading="eager" decoding="async" hidden={i!==page} className={expanded?'expanded-result-image':'result-page-image'}/>);
 return <article className="result-card"><div className="result-heading"><FileText size={21}/><h4>{r.title}</h4></div><p>{r.detail}</p><div className="result-preview-stage">{images(false)}</div>
 {pager('Preview page navigation')}<button type="button" ref={expand} className="result-expand" onClick={show}><Maximize2 size={16}/> Expand Preview</button>
 <div className="result-links"><a href={pdf} target="_blank" rel="noreferrer">View PDF <ExternalLink size={14}/></a><a href={pdf} download>Download <Download size={14}/></a><a href={r.source} target="_blank" rel="noreferrer">Original <ExternalLink size={14}/></a></div>
 <dialog className="result-dialog" ref={dialog} onClose={onClose} aria-label={r.title+' expanded preview'}><div className="result-dialog-head"><div><h4>{r.title}</h4><p>Use the page arrows or zoom in to read the results.</p></div><button type="button" className="result-close" onClick={close} aria-label="Close PDF preview"><X size={21}/> Close</button></div><div className="result-dialog-tools">{pager('Expanded page navigation')}<button type="button" onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut size={17}/>:<ZoomIn size={17}/>} {zoom?'Fit width':'Zoom in'}</button><a href={pdf} download><Download size={17}/> PDF</a></div><div ref={body} className={'result-dialog-page '+(zoom?'result-zoomed':'')}>{images(true)}</div></dialog>
 </article>
}
export function BrawnResults(){
 const [watch,setWatch]=useState(false);
 return <section id="battle-of-brawn" className="brawn-archive" aria-labelledby="brawn-title">
 <div className="brawn-heading"><Trophy size={28}/><div><h3 id="brawn-title">Battle of Brawn V</h3><p><CalendarDays size={15}/> Friday, November 6 to Saturday, November 7, 2026</p></div><a href={eventPage} target="_blank" rel="noreferrer">Official Event Page <ExternalLink size={14}/></a></div>
 <p>SCC hosts its annual Citizens and Open (Pro) bouldering competition in the fall, usually late October through November. The 2027 dates have not been announced. Review the 2026 results and watch the Open finals to see how athletes approach competition problems.</p>
 <div className="brawn-results">{results.map(r=><ResultPreview key={r.file} result={r}/>)}</div>
 <div className="brawn-video"><div className="brawn-video-frame">{watch?<iframe src={'https://www.youtube-nocookie.com/embed/'+video+'?start=17&playsinline=1&autoplay=1'} title="Battle of Brawn V Open Finals livestream replay" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button className="brawn-play" onClick={()=>setWatch(true)}><PlayCircle size={52}/><strong>Watch the Open Finals Replay</strong><span>November 7, 2026</span></button>}</div><p>Official finals livestream replay. While you watch, notice how each athlete reads the problem, changes their plan between attempts, and uses their time.</p><a href={'https://www.youtube.com/watch?v='+video} target="_blank" rel="noreferrer">Watch on YouTube <ExternalLink size={14}/></a>{watch&&<button className="brawn-close-video" onClick={()=>setWatch(false)}>Close player</button>}</div>
 </section>
}
