import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),source=read('web/app.js');
class Element{
 constructor(tag='div'){this.tagName=tag;this.textContent='';this.children=[];this.dataset={};this.checked=false;this.hidden=false;this.attributes={}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attributes[k]=v}
 scrollIntoView(){}
}
const store=new Map(),controls=Object.fromEntries(['batchAll','batchClear','batchSubmit','batchStatus','batchDraft','day','localList'].map(k=>[k,new Element()]));
controls.day.value='2026-12-31';const posts=[];let confirmation=true,publicIssues=[],historyReads=0,clipboard='';
const storage=new Proxy({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},{ownKeys:()=>[...store.keys()],getOwnPropertyDescriptor:()=>({enumerable:true,configurable:true})});
const context=vm.createContext({document:{getElementById:id=>controls[id],createElement:tag=>new Element(tag)},localStorage:storage,navigator:{clipboard:{writeText:async text=>clipboard=text}},fetch:async(url,opt={})=>{if(opt.method==='POST'){posts.push(JSON.parse(opt.body));return {ok:true,json:async()=>({number:999,html_url:'https://example.test/issue/999'})}}if(url.startsWith('https://api.github.com/')){historyReads++;return {ok:true,json:async()=>publicIssues}}return {ok:true,json:async()=>JSON.parse(read('web/'+url.replace('./','').split('?')[0]))}},console,TextDecoder,Uint8Array,Map,Set,AbortSignal,URL,setTimeout,clearTimeout,Date,confirm:()=>confirmation});
vm.runInContext(source.slice(source.indexOf('const $='),source.indexOf('const today=')),context);
vm.runInContext(source.slice(source.indexOf('const prefix='),source.indexOf('const fields=')),context);
vm.runInContext(source.slice(source.indexOf('function recordShape'),source.indexOf('$("todayTab").onclick')),context);
const api=vm.runInContext('({readPlan,parse,storageGroup,decodeLocalRecord,buildLocalBatch,submitLocalBatch,listLocal,confirmPendingCompletion,getChoices:()=>localBatchChoices,excludeSubmittedRecords,submittedRecordKey,issueTrainingRecords})',context);
async function fixture(date,group,stage){
 const f=await api.readPlan('plans/'+vm.runInContext('plans',context)[group],group),data=api.parse(f.text,group,false,stage),values=[];
 for(const e of data.exercises){for(const side of e.bilateral?['左','右']:[''])for(let n=1;n<=e.sets;n++){
  if(e.weighted)values.push(n===1?'12.5':'');values.push(n===1?String(e.low):'',n===1);
 }values.push('PRIVATE_EXERCISE_FEELING')}
 values.push(...Array(7).fill('PRIVATE_BODY_FEEDBACK'),'PRIVATE_NOTE');
 const entry={title:data.title,signature:JSON.stringify(Array.from(data.exercises,e=>[e.name,e.target,e.sets*(e.bilateral?2:1),e.weighted])),values};
 const key='fitness:v2:'+date+':'+api.storageGroup(group)+':'+stage;store.set(key,JSON.stringify(entry));return {key,entry};
}
const a=await fixture('2026-12-30','D3v2510','3'),b=await fixture('2026-12-31','D4','4'),c=await fixture('2026-12-23','D3v257','4');
const before=JSON.stringify([...store]);
const batch=await api.buildLocalBatch([b.key,a.key,c.key,a.key]);
assert.equal(batch.count,3);assert.match(batch.title,/补交 2026-12-23～2026-12-31（3条）/);
assert.doesNotMatch(batch.body,/PRIVATE_|signature|"values"/,'Private fields must never enter a public body');
const payload=JSON.parse(batch.body.split('```json\n')[1].split('\n```')[0]);
assert.deepEqual(payload.records.map(r=>r.date),['2026-12-23','2026-12-30','2026-12-31']);
assert.equal(payload.records[0].exercises[2].name,'坐姿双向卷腹机','Frozen machine record must use its old plan');
assert.equal(payload.records[1].stage,'入门原记录');assert.equal(payload.records[1].exercises.length,6);
assert.equal(payload.records[1].exercises[0].sets[0].weightKg,12.5);
assert.equal(payload.records[1].exercises[3].sets.length,2,'Keep both original sides');
assert.deepEqual(payload.records[1].exercises[3].sets.map(s=>s.side),['左','右']);
assert.equal(payload.records[1].exercises[4].sets[0].actual,30);assert.equal(payload.records[1].exercises[4].unit,'秒');
assert.equal(payload.records[2].stage,'常规');assert.equal(JSON.stringify([...store]),before,'Reading batch must never mutate local records');
await assert.rejects(api.buildLocalBatch([]),/请先勾选/);
const bad=JSON.parse(JSON.stringify(a.entry));bad.signature='[]';store.set(a.key,JSON.stringify(bad));await assert.rejects(api.buildLocalBatch([b.key,a.key]),/版本或组次不匹配/);assert.equal(posts.length,0,'Invalid batches must not partially post');
store.set(a.key,JSON.stringify(a.entry));const badWeight=JSON.parse(JSON.stringify(a.entry));badWeight.values[0]='-1';store.set(a.key,JSON.stringify(badWeight));await assert.rejects(api.decodeLocalRecord(a.key),/次数或重量无效/);
store.set(a.key,JSON.stringify(a.entry));const noDone=JSON.parse(JSON.stringify(a.entry));noDone.values=noDone.values.map(v=>typeof v==='boolean'?false:v);store.set(a.key,JSON.stringify(noDone));await assert.rejects(api.decodeLocalRecord(a.key),/日期已选中/);
store.set(a.key,JSON.stringify(a.entry));const truncated=JSON.parse(JSON.stringify(a.entry));truncated.values.pop();store.set(a.key,JSON.stringify(truncated));await assert.rejects(api.decodeLocalRecord(a.key),/反馈字段不匹配/);
store.set(a.key,JSON.stringify(a.entry));
api.listLocal();const selected=api.getChoices().find(c=>c.dataset.key===a.key);selected.checked=true;selected.onchange();assert.match(controls.batchSubmit.textContent,/1条/);api.listLocal();assert.equal(api.getChoices().find(c=>c.dataset.key===a.key).checked,true,'Returning to history must preserve selected dates');
await api.submitLocalBatch();assert.equal(posts.length,0,'Token-free path must generate a draft without attempting an anonymous POST');assert.equal(controls.batchDraft.hidden,false);assert.match(controls.batchStatus.textContent,/尚未提交/);
const descendants=node=>[node,...(node?.children||[]).flatMap(child=>descendants(child))];
const copyAssistant=controls.batchDraft.children.find(n=>n.tagName==='button');await copyAssistant.onclick();assert.match(clipboard,/请将以下训练记录补交/);assert.doesNotMatch(clipboard,/PRIVATE_/);
const link=descendants(controls.batchDraft).find(n=>n?.tagName==='a');assert.ok(link);const url=new URL(link.href);assert.equal(url.host,'github.com');assert.equal(url.pathname,'/99881/personal-fitness/issues/new');assert.match(link.textContent,/无需 Token|粘贴正文/);
vm.runInContext('token="test-only-token";batchSubmitted=false',context);await api.submitLocalBatch();assert.equal(posts.length,1);assert.match(controls.batchStatus.textContent,/已补交 1 条记录至 GitHub Issue #999/);assert.doesNotMatch(posts[0].body,/PRIVATE_/);
await api.submitLocalBatch();assert.equal(posts.length,1,'Success must not double-submit without a new selection');
vm.runInContext('token="";batchSubmitted=false',context);
store.set(a.key,JSON.stringify(noDone));api.listLocal();api.getChoices().forEach(c=>c.checked=[a.key,b.key].includes(c.dataset.key));
await api.submitLocalBatch();assert.match(controls.batchStatus.textContent,/日期已选中/);assert.equal(controls.batchDraft.hidden,false);
const mark=controls.batchDraft.children.find(n=>n.tagName==='button'&&n.textContent.startsWith('确认这'));
assert.ok(mark,'Filled but unmarked groups need an explicit confirmation action');
confirmation=false;await mark.onclick();assert.equal(store.get(a.key),JSON.stringify(noDone),'Cancel must never mark completion');confirmation=true;
const skip=controls.batchDraft.children.find(n=>n.tagName==='button'&&n.textContent.startsWith('跳过这条'));
assert.ok(skip);await skip.onclick();assert.match(controls.batchStatus.textContent,/1 条记录的合并草稿/);assert.equal(api.getChoices().find(c=>c.dataset.key===a.key).checked,false,'Skip only the uncompleted record');
api.getChoices().forEach(c=>c.checked=c.dataset.key===a.key);await api.submitLocalBatch();
const markAgain=controls.batchDraft.children.find(n=>n.tagName==='button'&&n.textContent.startsWith('确认这'));await markAgain.onclick();
const marked=JSON.parse(store.get(a.key));assert.equal(marked.values.filter(v=>v===true).length,8,'Confirm only groups with actual valid entered values, including both sides');
assert.equal(marked.signature,noDone.signature);assert.equal(marked.values.at(-1),'PRIVATE_NOTE');assert.ok([...store].some(([k,v])=>k.startsWith('fitness:completion-backup:')&&v===JSON.stringify(noDone)),'Keep original before confirmation');
assert.match(controls.batchStatus.textContent,/合并草稿/);
const empty=JSON.parse(JSON.stringify(noDone));empty.values=empty.values.map(v=>typeof v==='string'&&/^[-\d.]+$/.test(v)?'':v);store.set(a.key,JSON.stringify(empty));let problem;
try{await api.decodeLocalRecord(a.key)}catch(e){problem=e}assert.equal(problem.pending.length,0,'Placeholders/empty actual fields must never become completions');
api.getChoices().forEach(c=>c.checked=c.dataset.key===a.key);await api.submitLocalBatch();assert.ok(!controls.batchDraft.children.some(n=>n.tagName==='button'&&n.textContent.startsWith('确认这')));
store.set(a.key,JSON.stringify(noDone));try{await api.decodeLocalRecord(a.key)}catch(e){problem=e}store.set(a.key,JSON.stringify(empty));assert.throws(()=>api.confirmPendingCompletion(problem),/已发生变化/,'Never confirm a stale snapshot');
assert.equal(posts.length,1,'Recovery UI must not post without the normal final submission flow');
store.set(a.key,JSON.stringify(a.entry));store.set(b.key,JSON.stringify(b.entry));
const recordA=await api.decodeLocalRecord(a.key),recordB=await api.decodeLocalRecord(b.key);
const published={number:1,html_url:'https://example.test/issues/1',user:{login:'99881'},title:'[训练打卡] 已补交',body:'```json\n'+JSON.stringify({kind:'training-log-batch',records:[recordA]})+'\n```'};
publicIssues=[published];
const checked=await api.excludeSubmittedRecords([recordA,recordB]);assert.equal(checked.existing.length,1);assert.equal(checked.records.length,1);assert.equal(checked.records[0].date,recordB.date);
assert.equal(api.issueTrainingRecords({...published,user:{login:'someone-else'}}).length,0,'Only the owner training logs confirm submission');
const withTimestamp={...recordA,createdAt:'different'};assert.equal(api.submittedRecordKey(recordA),api.submittedRecordKey(withTimestamp),'Submission time is not a change to the workout');
const changed=JSON.parse(JSON.stringify(recordA));changed.exercises[0].sets[0].actual++;assert.notEqual(api.submittedRecordKey(recordA),api.submittedRecordKey(changed),'Changed actual data must remain submittable');
api.listLocal();api.getChoices().forEach(c=>c.checked=c.dataset.key===a.key);vm.runInContext('batchSubmitted=false',context);await api.submitLocalBatch();assert.match(controls.batchStatus.textContent,/已在 GitHub/);assert.equal(controls.batchDraft.hidden,true);assert.equal(posts.length,1,'Already submitted batch must not post again');
api.getChoices().forEach(c=>c.checked=[a.key,b.key].includes(c.dataset.key));api.getChoices()[0].onchange();await api.submitLocalBatch();assert.match(controls.batchStatus.textContent,/已跳过 1 条/);assert.match(controls.batchStatus.textContent,/已生成 1 条/);const freshBody=descendants(controls.batchDraft).find(n=>n?.tagName==='textarea').value;assert.match(freshBody,/2026-12-31/);assert.doesNotMatch(freshBody,/2026-12-30/,'Draft includes only the pending date');
publicIssues=[];

console.log('PASS: saved-row UI selection, retained selection, empty-record recovery, explicit-only completion, skip, stale guard, backups; batch sorting/dedup; exact historical stages, sides and weights; privacy; invalid/empty record rejection; token-free draft; authorized single POST; double-click guard; local records unchanged');

const currentWed = await fixture('2026-12-30','D3','4');
const originalWed = await fixture('2026-12-30','D3v2510','4');
const legacySat = await fixture('2026-12-26','D6v2510','3');
const currentSat = await fixture('2026-12-26','D6','3');
const newer = await api.decodeLocalRecord(currentWed.key);
const older = await api.decodeLocalRecord(originalWed.key);
assert.notEqual(currentWed.key,originalWed.key);
assert.equal(older.exercises[2].name,'俄罗斯转体（双脚落地）');
assert.equal(newer.exercises[2].name,'坐姿Pallof抗旋转');
assert.deepEqual(Array.from(newer.exercises[2].sets,s=>[s.side,s.weightKg]),[['左',12.5],['右',12.5]]);
assert.equal((await api.decodeLocalRecord(legacySat.key)).exercises.length,7);
assert.equal((await api.decodeLocalRecord(currentSat.key)).exercises.length,5);
assert.equal(posts.length,1);
console.log("PASS: same-date old and new Wednesday and Saturday records stay separate");

// One unit per exercise, including both sides. Missing units denote the old kg layout.
const unitEntry=structuredClone(currentWed.entry);
unitEntry.signature='units:'+unitEntry.signature;
unitEntry.weightUnits=[null,'unknown','level',null,null,null];
store.set(currentWed.key,JSON.stringify(unitEntry));
const mixed=await api.decodeLocalRecord(currentWed.key);
assert.equal(mixed.exercises[1].sets[0].weightUnit,'unknown');
assert.equal(mixed.exercises[1].sets[0].weightValue,12.5);
assert.deepEqual(Array.from(mixed.exercises[2].sets,s=>[s.side,s.weightUnit,s.weightValue,'weightKg' in s]),[['左','level',12.5,false],['右','level',12.5,false]]);
assert.notEqual(api.submittedRecordKey(mixed),api.submittedRecordKey(newer));
unitEntry.weightUnits[2]='lb';
store.set(currentWed.key,JSON.stringify(unitEntry));
const pounds=await api.decodeLocalRecord(currentWed.key);
assert.notEqual(api.submittedRecordKey(mixed),api.submittedRecordKey(pounds));
unitEntry.values=unitEntry.values.map(v=>v===true?false:v);
store.set(currentWed.key,JSON.stringify(unitEntry));
await assert.rejects(api.decodeLocalRecord(currentWed.key),err=>err.pending.some(s=>s.weightUnit==='lb'&&s.weightValue===12.5));
unitEntry.weightUnits[2]='unsupported';
store.set(currentWed.key,JSON.stringify(unitEntry));
await assert.rejects(api.decodeLocalRecord(currentWed.key),/负重单位无效/);
console.log('PASS: unit-aware pending sets, batch, duplicates and malformed unit rejection');
