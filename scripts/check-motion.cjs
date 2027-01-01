// Geometric regression checks for the authored examples, not a physics model.
const {mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
const dir=mkdtempSync(join(tmpdir(),'comp-finder-motion-'));
try {
 const build=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','--outDir',dir,'--module','commonjs','--target','es2022','--skipLibCheck','src/ClimbingMotion.ts','src/CompetitionProblems.ts','src/RouteIntent.ts'],{stdio:'inherit'});
 assert.equal(build.status,0,'Motion test compilation');
 const {competitionProblems}=require(join(dir,'CompetitionProblems.js'));
 const {solveBody,interpolateClimb,changedContacts,bodyLengths}=require(join(dir,'ClimbingMotion.js'));
 let stable=0,transitions=0,samples=0,maxGap=0,maxCorrection=0,minJointDepth=Infinity;
 const distance=(x,y)=>Math.hypot(...x.map((v,i)=>v-y[i]));
 function check(f,label,expectedSupport){
  const q=solveBody(f);assert.ok(q,label+' body intent');
  const error=Math.max(...q.errors);maxGap=Math.max(maxGap,error);maxCorrection=Math.max(maxCorrection,q.displacement);
  assert.ok(error<.1,label+' unreachable contact: '+error);
  for(let i=0;i<4;i++){
   const [upper,lower]=i<2?[bodyLengths.upperArm,bodyLengths.forearm]:[bodyLengths.thigh,bodyLengths.shin];
   assert.ok(Math.abs(distance(q.roots[i],q.joints[i])-upper)<.1,label+' upper limb length');
   assert.ok(Math.abs(distance(q.joints[i],q.ends[i])-lower)<.1,label+' lower limb length');
   minJointDepth=Math.min(minJointDepth,q.joints[i][2]);
   assert.ok(q.joints[i][2]>=0,label+' joint intersects the modeled wall plane');
  }
  assert.ok(f.contacts.filter(c=>!c.free).length>=expectedSupport,label+' lost retained contacts');
 }
 for(const [id,p] of Object.entries(competitionProblems)){
  let routeSamples=0;
  assert.equal(p.starts.length,4,id+' four start marks');
  assert.ok(p.zoneIndex>0&&p.zoneIndex<p.frames.length-1,id+' middle zone');
  for(let i=0;i<p.frames.length;i++){
   const f=p.frames[i],label=id+'/'+i;stable++;check(f,label,4);
   if(i===p.zoneIndex)assert.ok(f.contacts.some(c=>c.limb.endsWith('H')&&c.note==='Control'),label+' zone hand contact');
   if(i===0)continue;
   transitions++;const a=p.frames[i-1],changed=changedContacts(a,f);
   assert.ok(f.body.support.every(l=>!changed.includes(l)),label+' retained contact moves');
   assert.ok(changed.length<2||changed.every(l=>f.body.order?.includes(l)),label+' missing movement order');
   if(f.body.dynamic)assert.equal(changed.length,2,label+' coordination pair');
   for(let t=1;t<20;t++){
    const v=interpolateClimb(a,f,t/20);
    check(v,label+' at '+t/20,f.body.dynamic?2:3);samples++;routeSamples++;
   }
  }
  console.log(id+': '+p.frames.length+' poses; '+routeSamples+' intermediate checks');
 }
 console.log(JSON.stringify({stable,transitions,samples,maxGap,maxCorrection,minJointDepth},null,2));
} finally {rmSync(dir,{recursive:true,force:true});}
