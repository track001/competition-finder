import {useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import {CalendarDays,ExternalLink,MapPin,Navigation,Search,LocateFixed} from 'lucide-react';
import {gyms,colors,type GymSource} from './ColoradoSources';
import {VenueBadge,venueType,venueTypes,venueLabel} from './VenueTypes';
import {gymPoints,type GymPoint} from './ColoradoLocations';
import {BrandLogo} from './GymDirectory';
import {GymMapLinks} from './GymLinks';
import {eventDate,useToday,eventCountdown} from './EventDates';
import {type Event,disciplineLabel} from './events';
import {directions,type Origin} from './TravelOrigin';

type Location=GymSource & GymPoint;
const locations:Location[]=gyms.flatMap(g=>gymPoints[g.name]?[{...g,...gymPoints[g.name]}]:[]);
const presets={
 state:{name:'Colorado',bounds:[[36.95,-109.12],[41.05,-102.0]] as L.LatLngBoundsExpression},
 west:{name:'Western Slope',bounds:[[36.95,-109.1],[40.95,-106.25]] as L.LatLngBoundsExpression},
 front:{name:'Front Range',bounds:[[38.65,-105.65],[40.72,-104.55]] as L.LatLngBoundsExpression},
 metro:{name:'Denver & Boulder',bounds:[[39.28,-105.40],[40.10,-104.72]] as L.LatLngBoundsExpression},
 springs:{name:'Colorado Springs',bounds:[[38.72,-104.93],[39.06,-104.65]] as L.LatLngBoundsExpression}
};
type Preset=keyof typeof presets;
const venName=(name:string)=>{
 if(name==='CityROCK - Downtown')return 'CityROCK';
 if(name==='CityROCK - North')return 'CityROCK North';
 if(name.startsWith('Climbing Collective - '))return name.replace('Climbing Collective - ','')+' Climbing Collective';
 return name.replace(' - ',' ');
};
const forGym=(g:Location,events:Event[])=>events.filter(e=>e.venue===venName(g.name)).sort((a,b)=>a.date.localeCompare(b.date));
const gymColor=(g:Location)=>colors[g.chain||'Independent / other'];
const mapAttribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>';

function PinContent({g,comps,origin,onDetails}:{g:Location;comps:Event[];origin:Origin|null;onDetails:()=>void}){
 return <div className="gym-pin-preview"><div className="gym-pin-header"><BrandLogo key={g.name} name={g.name} small fallback/><div><strong>{g.name}</strong><span>{g.kind==='planned'?'Planned location':g.city+', CO'}</span><VenueBadge name={g.name}/></div></div><p><MapPin size={13}/>{g.address}</p><div className="gym-pin-count"><CalendarDays size={15}/><strong>{g.kind==='planned'?'Not open yet':comps.length?comps.length+' upcoming '+(comps.length===1?'competition':'competitions'):'No upcoming competition confirmed'}</strong></div>{comps[0]&&<a className="gym-pin-next" href={comps[0].source} target="_blank" rel="noreferrer">{comps[0].title}<small>{eventDate(comps[0])}</small>{comps[0].audience&&<small className="audience-flag">{comps[0].audience}</small>}</a>}
 {g.note&&venueType(g.name)!=='commercial'&&<small className="map-card-note">{g.note}</small>}<GymMapLinks name={venName(g.name)} sourceUrl={g.url} kind={g.kind} compact/>
 <div className="gym-pin-actions"><button type="button" onClick={onDetails}>Full gym details</button><a href={directions(g.address,origin)} target="_blank" rel="noreferrer"><Navigation size={13}/> Directions</a></div></div>;
}
export function ColoradoGymMap({events,origin,onGym}:{events:Event[];origin:Origin|null;onGym:(name:string)=>void}){
 const [query,setQuery]=useState(''),[brand,setBrand]=useState('all'),[onlyUpcoming,setOnlyUpcoming]=useState(false),[facility,setFacility]=useState('all'),[preset,setPreset]=useState<Preset>('state'),[selected,setSelected]=useState('Springs Climbing Center');
 const [ready,setReady]=useState(false),[tilesFailed,setTilesFailed]=useState(false),[popupTarget,setPopupTarget]=useState<HTMLElement|null>(null),[pan,setPan]=useState(false);
 const mapHost=useRef<HTMLDivElement>(null),details=useRef<HTMLElement>(null),mapRef=useRef<L.Map|null>(null),clusterRef=useRef<L.MarkerClusterGroup|null>(null),markersRef=useRef<Map<string,L.Marker>>(new Map()),popupRef=useRef<L.Popup|null>(null),mounted=useRef(false);
 const today=useToday();
 const filtered=useMemo(()=>locations.filter(g=>(facility==='all'||venueType(g.name)===facility)&&(brand==='all'||(g.chain||'Independent / other')===brand)&&(!onlyUpcoming||forGym(g,events).length>0)&&[g.name,g.address,g.city,g.chain].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[query,brand,onlyUpcoming,events,facility]);
 const active=filtered.find(g=>g.name===selected)||filtered[0];
 const comps=active?forGym(active,events):[];
 
 const tileStats=useRef({loaded:0,failed:0});
 const [mobile,setMobile]=useState(false);

 useEffect(()=>{
  const node=mapHost.current;if(!node)return;
  let observer:IntersectionObserver|null=null,resize:ResizeObserver|null=null,tileTimer:number|undefined;
  const init=()=>{
   if(!node||mapRef.current)return;
   mounted.current=true;
   const narrow=window.matchMedia('(pointer: coarse), (max-width: 740px)').matches;setMobile(narrow);
   const map=L.map(node,{scrollWheelZoom:false,zoomControl:true,dragging:!narrow,touchZoom:true,minZoom:5,maxZoom:19,keyboard:true,preferCanvas:true});
   mapRef.current=map;
   map.setMaxBounds([[35.8,-111],[42.2,-100.2]]);
   // A locally hosted county layer keeps the address map useful if street tiles are blocked.
   let fallback:L.GeoJSON|null=null;
   fetch('./maps/colorado-counties.geojson').then(r=>r.json()).then(data=>{
    if(!mounted.current||mapRef.current!==map||tileStats.current.loaded>0)return;
    fallback=L.geoJSON(data,{style:{color:'#b2c0bf',weight:1,fillColor:'#e6eee6',fillOpacity:.85},interactive:false});
    fallback.addTo(map);fallback.bringToBack();
   }).catch(()=>{});
   map.attributionControl.addAttribution('County fallback: <a href="https://tigerweb.geo.census.gov/" target="_blank" rel="noreferrer">U.S. Census TIGERweb</a>');
   const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:mapAttribution,maxZoom:19,maxNativeZoom:19,keepBuffer:1,updateWhenIdle:true});
   tiles.on('tileload',()=>{tileStats.current.loaded++;if(fallback){fallback.remove();fallback=null}if(mounted.current)setTilesFailed(false)});
   tiles.on('tileerror',()=>{tileStats.current.failed++;if(mounted.current&&tileStats.current.loaded===0)setTilesFailed(true)});
   tiles.addTo(map);
   tileTimer=window.setTimeout(()=>{if(mounted.current&&tileStats.current.loaded===0)setTilesFailed(true)},8500);
   L.polygon([[37,-109.05],[41,-109.05],[41,-102.05],[37,-102.05]],{color:'#526d82',weight:1.3,dashArray:'5 4',fill:false,interactive:false}).addTo(map);
   const cluster=L.markerClusterGroup({showCoverageOnHover:false,spiderfyOnMaxZoom:true,maxClusterRadius:(z:number)=>z<=8?47:z<=12?39:29,disableClusteringAtZoom:18,chunkedLoading:false,zoomToBoundsOnClick:true,iconCreateFunction:c=>{
    const children=c.getAllChildMarkers() as (L.Marker & {gymChainColor?:string})[];
    const counts=new Map<string,number>();children.forEach(m=>{const color=m.gymChainColor||'#53687f';counts.set(color,(counts.get(color)||0)+1)});
    let pos=0;const segments=[...counts].map(([c,n])=>{const start=pos;pos+=n/children.length*100;return c+' '+start+'% '+pos+'%'});
    return L.divIcon({className:'gym-location-cluster',html:'<div class="gym-cluster-ring" style="background:conic-gradient('+segments.join(',')+')"><b>'+children.length+'</b></div>',iconSize:[39,39],iconAnchor:[19,19]});
   }});
   clusterRef.current=cluster;map.addLayer(cluster);
   map.fitBounds(presets.state.bounds,{padding:[14,14],animate:false});L.control.scale({imperial:true,metric:false,position:'bottomleft'}).addTo(map);
   map.on('popupclose',()=>{popupRef.current=null;if(mounted.current)setPopupTarget(null)});
   resize=new ResizeObserver(()=>map.invalidateSize({pan:false,debounceMoveend:true}));resize.observe(node);
   setReady(true);
  };
  if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){init();observer?.disconnect()}},{rootMargin:'120px'});observer.observe(node)}else init();
  return()=>{mounted.current=false;observer?.disconnect();resize?.disconnect();if(tileTimer)window.clearTimeout(tileTimer);mapRef.current?.remove();mapRef.current=null;clusterRef.current=null;markersRef.current.clear();popupRef.current=null};
 },[]);

 function showPopup(g:Location,marker:L.Marker){
  const map=mapRef.current;if(!map)return;
  setSelected(g.name);
  map.closePopup();
  const element=document.createElement('div');
  element.className='gym-popup-root';
  const popup=L.popup({maxWidth:290,minWidth:200,maxHeight:275,autoPan:true,autoPanPadding:[18,25],className:'gym-leaflet-popup',closeButton:true}).setLatLng(marker.getLatLng()).setContent(element).openOn(map);
  popupRef.current=popup;setPopupTarget(element);
 }
 useEffect(()=>{
  if(!ready||!mapRef.current||!clusterRef.current)return;
  const map=mapRef.current,cluster=clusterRef.current;
  map.closePopup();cluster.clearLayers();markersRef.current.clear();
  filtered.forEach(g=>{
   const count=forGym(g,events).length;
   const marker=L.marker([g.lat,g.lon],{title:g.name,alt:g.name,keyboard:true,riseOnHover:true,icon:L.divIcon({className:'gym-address-marker'+(g.kind==='planned'?' planned-marker':'')+(count?' comp-marker':''),html:'<span class="gym-pin-dot" style="--pin-color:'+gymColor(g)+'">'+(count?'<span class="gym-pin-event-number">'+count+'</span>':'')+'</span>',iconSize:[32,32],iconAnchor:[16,16]})}) as L.Marker & {gymChainColor?:string};
   marker.gymChainColor=gymColor(g);
   const tooltip=document.createElement('span');tooltip.textContent=g.name;marker.bindTooltip(tooltip,{direction:'top',offset:[0,-12],opacity:1});
   marker.on('click',()=>showPopup(g,marker));
   marker.on('add',()=>{const el=marker.getElement();if(el){el.setAttribute('aria-label',g.name+', '+(g.kind==='planned'?'planned location':count+' upcoming competitions'));el.dataset.gymName=g.name}});
   markersRef.current.set(g.name,marker);cluster.addLayer(marker);
  });
  if(query.trim()||brand!=='all'||onlyUpcoming||facility!=='all'){if(filtered.length===1)map.setView([filtered[0].lat,filtered[0].lon],14,{animate:false});else if(filtered.length)map.fitBounds(L.latLngBounds(filtered.map(g=>L.latLng(g.lat,g.lon))),{padding:[40,40],maxZoom:13,animate:false})}
 },[ready,filtered,events,brand,query,onlyUpcoming,facility]);
 useEffect(()=>{if(popupTarget)popupRef.current?.update()},[popupTarget,selected]);
 function changePreset(next:Preset){setPreset(next);const m=mapRef.current;if(!m)return;m.closePopup();m.fitBounds(presets[next].bounds,{padding:[18,18],animate:false})}
 function selectGym(name:string){
  setSelected(name);const marker=markersRef.current.get(name),g=filtered.find(x=>x.name===name),m=mapRef.current;
  if(!marker||!g||!m||!clusterRef.current)return;
  m.closePopup();m.setView([g.lat,g.lon],15,{animate:false});clusterRef.current.zoomToShowLayer(marker,()=>showPopup(g,marker));
 }
 function scrollDetails(){mapRef.current?.closePopup();details.current?.scrollIntoView({behavior:'smooth',block:'nearest'});details.current?.focus({preventScroll:true})}
 function togglePan(){const m=mapRef.current;if(!m)return;const next=!pan;setPan(next);if(next)m.dragging.enable();else m.dragging.disable()}
 const count=filtered.length;
 return <section className="co-gym-map address-gym-map" id="colorado-gym-map" aria-labelledby="co-map-title">
  <div className="co-map-heading"><div><h3 id="co-map-title">Colorado Climbing Gym Map</h3><p>Find the actual gym location. Select a colored pin to see the address, upcoming competitions, and gym links.</p></div><span className="map-location-count"><MapPin size={17}/> {count} {count===1?'location':'locations'}</span></div>
  <div className="co-map-mode" aria-label="Map area">{Object.entries(presets).map(([key,p])=><button key={key} type="button" aria-pressed={preset===key} onClick={()=>changePreset(key as Preset)}>{p.name}</button>)}</div>
  <div className="co-map-legend" aria-label="Filter gyms by chain">{Object.entries(colors).map(([k,c])=><button key={k} type="button" className={brand===k?'selected':''} aria-pressed={brand===k} onClick={()=>setBrand(brand===k?'all':k)}><i style={{background:c}}/>{k}</button>)}{brand!=='all'&&<button type="button" onClick={()=>setBrand('all')}>Show all</button>}</div>
  <div className="map-search-row"><label className="search-field"><Search size={17}/><input aria-label="Search map gyms" placeholder="Search gym, city, or address" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="map-facility-filter">Facility type<select aria-label="Map facility type" value={facility} onChange={e=>setFacility(e.target.value)}><option value="all">All facilities</option>{venueTypes.map(v=><option key={v} value={v}>{venueLabel[v]}</option>)}</select></label><label className="map-event-filter"><input type="checkbox" checked={onlyUpcoming} onChange={e=>setOnlyUpcoming(e.target.checked)}/> With upcoming competitions</label></div>
  <div className="map-address-layout">
   <div className="map-visual-shell">
    <div ref={mapHost} className="gym-address-map" role="region" aria-label="Interactive map of Colorado climbing gym street addresses"/>
    {!ready&&<div className="gym-map-loading"><MapPin size={22}/> Loading gym map</div>}
    {tilesFailed&&<p className="map-tile-notice" role="status">Street map tiles are temporarily unavailable. The county map, address pins, and gym details remain available.</p>}
    <div className="map-visual-caption"><span>Colored pins identify chains. Numbers on clusters show nearby locations; select to zoom in.</span>{mobile&&<button type="button" onClick={togglePan} aria-pressed={pan}>{pan?'Allow page scrolling':'Enable map dragging'}</button>}</div>
   </div>
   <aside ref={details} className="map-gym-details" aria-label="Selected gym details" tabIndex={-1}>
    <label htmlFor="map-gym-select">Find a gym</label>
    <select id="map-gym-select" value={active?.name||''} onChange={e=>selectGym(e.target.value)} disabled={!count}>{!count&&<option value="">No matching gyms</option>}{filtered.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(g=><option key={g.name} value={g.name}>{g.name}</option>)}</select>
    {active?<div className="map-gym-card" key={active.name}>
     <div className="map-card-title"><BrandLogo key={active.name} name={active.name} fallback/><div><h4>{active.name}</h4><span><i style={{background:gymColor(active)}}/>{active.chain||(venueType(active.name)==='commercial'?'Independent gym':'Facility')}</span><VenueBadge name={active.name}/>{active.kind==='planned'&&<span className="map-planned-tag">Planned · Not open</span>}</div></div>
     <p className="map-card-address"><MapPin size={17}/>{active.address}</p>
     <div className="map-card-actions"><a href={directions(active.address,origin)} target="_blank" rel="noreferrer"><Navigation size={15}/> Directions</a><button type="button" onClick={()=>selectGym(active.name)}><LocateFixed size={15}/> Zoom to gym</button></div>
     {active.name==='UCCS SOLE Climbing Wall'&&<small className="map-geocode-note">Pin uses the campus address point; follow signs to Gallogly Recreation &amp; Wellness Center.</small>}{active.coordinateSource==='census-street'&&<small className="map-geocode-note">Pin estimated from the matched street address.</small>}
     <GymMapLinks name={venName(active.name)} sourceUrl={active.url} kind={active.kind}/>
     {active.note&&<p className="map-card-note">{active.note}</p>}
     <div className="map-upcoming"><h5><CalendarDays size={18}/> Upcoming competitions <span>{comps.length}</span></h5>
      {comps.length? <><div className="map-comp-list">{comps.map(e=><a key={e.id} href={e.source} target="_blank" rel="noreferrer" className="map-comp-item"><div><strong>{e.title}</strong><span>{eventDate(e)}</span><small>{e.kind} · {disciplineLabel(e.discipline)} · {e.fee}</small>{e.audience&&<small className="audience-flag">{e.audience}</small>}<small className="map-comp-countdown">{eventCountdown(e,today)}{e.qualification?' · Qualification required':''}</small></div><ExternalLink size={15}/></a>)}</div><button type="button" className="map-all-comps" onClick={()=>onGym(venName(active.name))}>View all in Competition Finder <ExternalLink size={14}/></button></>:<p>{active.kind==='planned'?'Competitions have not been announced.':active.name==='Springs Climbing Center'?'Battle of Brawn is generally held in the fall. 2027 dates have not been announced.':'No upcoming competition confirmed in the directory. Check the gym website or its event calendar for updates.'}</p>}
     </div>
    </div>:<p>No gyms match your filters. Try a different search or clear the chain filter.</p>}
   </aside>
  </div>
  {popupTarget&&active&&createPortal(<PinContent g={active} comps={comps} origin={origin} onDetails={scrollDetails}/>,popupTarget)}
  <p className="co-map-note">Pins use published gym street addresses. Most are Colorado address points; {locations.filter(g=>g.coordinateSource==='census-street').length} are street-address estimates where no state point was found. Snowmass uses the recreation center’s published map pin. They are not live GPS entrance locations. <a href="https://gis.colorado.gov/public/rest/services/Address_and_Parcel" target="_blank" rel="noreferrer">Colorado public addresses</a> accessed December 28, 2026. <a href="https://geocoding.geo.census.gov/" target="_blank" rel="noreferrer">U.S. Census geocoder</a>.</p>
 </section>;
}
