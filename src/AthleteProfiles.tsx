import {useEffect,useState} from 'react';
import {UserRound,Users,UserPlus,Trash2,LockKeyhole} from 'lucide-react';

export type AthleteProfile={id:number;nickname:string;birthdate:string;age:string;grade:string;birth:string};
type ProfileState={profiles:AthleteProfile[];activeId:number;remember:boolean};
const storageKey='compfinder-athletes-v1';
const blank=(id:number):AthleteProfile=>({id,nickname:'',birthdate:'',age:'',grade:'',birth:''});
const initial=():ProfileState=>({profiles:[blank(1)],activeId:1,remember:false});
export const profileName=(p:AthleteProfile)=>p.nickname.trim()||'Athlete '+p.id;
function loadProfiles():ProfileState{
 try{
  const data=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(data?.remember!==true||!Array.isArray(data.profiles))return initial();
  const seen=new Set<number>();
  const profiles:AthleteProfile[]=data.profiles.filter((p:unknown):p is AthleteProfile=>{
   if(!p||typeof p!=='object')return false;
   const a=p as AthleteProfile;
   if(!Number.isSafeInteger(a.id)||a.id<1||seen.has(a.id)||!['nickname','birthdate','age','grade','birth'].every(k=>typeof a[k as keyof AthleteProfile]==='string'))return false;
   seen.add(a.id);return true;
  }).map((p:AthleteProfile)=>({...blank(p.id),nickname:p.nickname.slice(0,40),birthdate:/^\d{4}-\d{2}-\d{2}$/.test(p.birthdate)?p.birthdate:'',age:p.age.slice(0,3),grade:p.grade.slice(0,2),birth:p.birth.slice(0,4)}));
  if(!profiles.length)return initial();
  return {profiles,activeId:profiles.some(p=>p.id===data.activeId)?data.activeId:profiles[0].id,remember:true};
 }catch{return initial()}
}
export function useAthleteProfiles(){
 const [state,setState]=useState<ProfileState>(loadProfiles);
 const [storageError,setStorageError]=useState('');
 useEffect(()=>{
  if(!state.remember)return;
  try{localStorage.setItem(storageKey,JSON.stringify(state));setStorageError('')}
  catch{setStorageError('This browser could not remember athlete profiles. You can still switch during this visit.')}
 },[state]);
 // Respect changes or removal made in another tab on the same device.
 useEffect(()=>{
  const sync=(e:StorageEvent)=>{
   if(e.key!==storageKey&&e.key!==null)return;
   if(!e.newValue){setState(s=>s.remember?initial():s);return}
   setState(s=>s.remember?loadProfiles():s);
  };
  window.addEventListener('storage',sync);return ()=>window.removeEventListener('storage',sync);
 },[]);
 const active=state.profiles.find(p=>p.id===state.activeId)??state.profiles[0];
 const patch=(changes:Partial<Omit<AthleteProfile,'id'>>)=>setState(s=>({...s,profiles:s.profiles.map(p=>p.id===s.activeId?{...p,...changes}:p)}));
 const select=(id:number)=>setState(s=>s.profiles.some(p=>p.id===id)?{...s,activeId:id}:s);
 const add=()=>setState(s=>{const id=Math.max(0,...s.profiles.map(p=>p.id))+1;return {...s,profiles:[...s.profiles,blank(id)],activeId:id}});
 const remove=()=>setState(s=>{const remaining=s.profiles.filter(p=>p.id!==s.activeId);return {...s,profiles:remaining.length?remaining:[blank(1)],activeId:remaining[0]?.id??1}});
 function clearStorage(){try{localStorage.removeItem(storageKey);setStorageError('')}catch{setStorageError('This browser could not clear stored profiles. Clear the site’s browser data if needed.')}}
 const remember=(value:boolean)=>{if(!value)clearStorage();setState(s=>({...s,remember:value}))};
 const forgetAll=()=>{clearStorage();setState(initial())};
 return {profiles:state.profiles,active,remembered:state.remember,storageError,patch,select,add,remove,remember,forgetAll};
}
export function AthleteSwitcher({profiles,activeId,onSelect,compact=false,onAdd,onRemove,nickname,onNickname,remembered,onRemember,storageError,onForgetAll}:{profiles:AthleteProfile[];activeId:number;onSelect:(id:number)=>void;compact?:boolean;onAdd?:()=>void;onRemove?:()=>void;nickname?:string;onNickname?:(v:string)=>void;remembered?:boolean;onRemember?:(v:boolean)=>void;storageError?:string;onForgetAll?:()=>void}){
 const active=profiles.find(p=>p.id===activeId)??profiles[0];
 return <div className={'athlete-switcher'+(compact?' athlete-switcher-compact':'')}>
  <div className="athlete-switch-header"><Users size={21}/><div><strong>{compact?'Showing competitions for':'Your Athletes'}</strong>{!compact&&<p>Add each athlete once, then switch between their competition lists.</p>}</div>{!compact&&<span className="athlete-count">{profiles.length} {profiles.length===1?'athlete':'athletes'}</span>}</div>
  <div className="athlete-switch-actions"><label className="athlete-select-label"><span>{compact?'Switch athlete':'Select athlete'}</span><select aria-label={compact?'Switch athlete in competition filters':'Select athlete in calculator'} value={activeId} onChange={e=>onSelect(Number(e.target.value))}>{profiles.map(p=><option key={p.id} value={p.id}>{profileName(p)}</option>)}</select></label>{compact?<a href="#youth-age-calculator" className="athlete-manage-link">Manage athletes</a>:<button type="button" className="athlete-add" onClick={onAdd}><UserPlus size={18}/> Add Athlete</button>}</div>
  {!compact&&<><div className="athlete-name-row"><label><UserRound size={15}/> Nickname (optional)<input aria-label="Athlete nickname" value={nickname??''} placeholder={'Athlete '+active.id} maxLength={40} autoComplete="off" onChange={e=>onNickname?.(e.target.value)}/></label>{profiles.length>1&&<button className="athlete-remove" type="button" onClick={onRemove} aria-label="Remove selected athlete"><Trash2 size={16}/> Remove</button>}</div>
  <div className="athlete-privacy"><label><input type="checkbox" checked={!!remembered} onChange={e=>onRemember?.(e.target.checked)}/><span>Remember athletes on this device</span></label><p><LockKeyhole size={14}/> {remembered?'Profiles are saved in this browser only. Anyone using this browser can see them.':'Profiles are kept for this visit only unless you choose to remember them.'} No sign-in or cloud storage.</p>{remembered&&<button type="button" className="athlete-forget" onClick={onForgetAll}>Forget all athletes on this device</button>}{storageError&&<p role="alert">{storageError}</p>}</div></>}
 </div>
}
