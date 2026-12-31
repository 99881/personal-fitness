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
const store=new Map(),controls=Object.fromEntries(['batchAll','batchClear','batchSubmit','batchStatus','batchDraft','day'].map(k=>[k,new Element()]));
controls.day.value='2026-12-31';const posts=[];
const context=vm.createContext({document:{getElementById:id=>controls[id],createElement:tag=>new Element(tag)},localStorage:{getItem:k=>store.get(k)??null},fetch:async(url,opt={})=>{if(opt.method==='POST'){posts.push(JSON.parse(opt.body));return {ok:true,json:async()=>({number:999,html_url:'https://example.test/issue/999'})}}return {ok:true,json:async()=>JSON.parse(read('web/'+url.replace('./','').split('?')[0]))}},console,TextDecoder,Uint8Array,Map,Set,AbortSignal,URL,setTimeout,clearTimeout,Date,confirm:()=>true});
vm.runInContext(source.slice(source.indexOf('const $='),source.indexOf('const today=')),context);
vm.runInContext(source.slice(source.indexOf('const prefix='),source.indexOf('const fields=')),context);
vm.runInContext(source.slice(source.indexOf('function recordShape'),source.indexOf('function listLocal')),context);
const api=vm.runInContext('({readPlan,parse,storageGroup,decodeLocalRecord,buildLocalBatch,submitLocalBatch})',context);
async function fixture(date,group,stage){
 const f=await api.readPlan('plans/'+vm.runInContext('plans',context)[group],group),data=api.parse(f.text,group,false,stage),values=[];
 for(const e of data.exercises){for(const side of e.bilateral?['左','右']:[''])for(let n=1;n<=e.sets;n++){
  if(e.weighted)values.push(n===1?'12.5':'');values.push(n===1?String(e.low):'',n===1);
 }values.push('PRIVATE_EXERCISE_FEELING')}
 values.push(...Array(7).fill('PRIVATE_BODY_FEEDBACK'),'PRIVATE_NOTE');
 const entry={title:data.title,signature:JSON.stringify(Array.from(data.exercises,e=>[e.name,e.target,e.sets*(e.bilateral?2:1),e.weighted])),values};
 const key='fitness:v2:'+date+':'+api.storageGroup(group)+':'+stage;store.set(key,JSON.stringify(entry));return {key,entry};
}
const a=await fixture('2026-12-30','D3','3'),b=await fixture('2026-12-31','D4','4'),c=await fixture('2026-12-23','D3v257','4');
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
store.set(a.key,JSON.stringify(a.entry));const noDone=JSON.parse(JSON.stringify(a.entry));noDone.values=noDone.values.map(v=>typeof v==='boolean'?false:v);store.set(a.key,JSON.stringify(noDone));await assert.rejects(api.decodeLocalRecord(a.key),/没有已勾选/);
store.set(a.key,JSON.stringify(a.entry));const truncated=JSON.parse(JSON.stringify(a.entry));truncated.values.pop();store.set(a.key,JSON.stringify(truncated));await assert.rejects(api.decodeLocalRecord(a.key),/反馈字段不匹配/);
store.set(a.key,JSON.stringify(a.entry));
context.selected=[{checked:true,dataset:{key:a.key}}];vm.runInContext('localBatchChoices=selected',context);
await api.submitLocalBatch();assert.equal(posts.length,0,'Token-free path must generate a draft without attempting an anonymous POST');assert.equal(controls.batchDraft.hidden,false);assert.match(controls.batchStatus.textContent,/尚未提交/);
const link=controls.batchDraft.children.find(n=>n.tagName==='a');assert.ok(link);const url=new URL(link.href);assert.equal(url.host,'github.com');assert.equal(url.pathname,'/99881/personal-fitness/issues/new');assert.match(link.textContent,/无需 Token|粘贴正文/);
vm.runInContext('token="test-only-token";batchSubmitted=false',context);await api.submitLocalBatch();assert.equal(posts.length,1);assert.match(controls.batchStatus.textContent,/已补交 1 条记录至 GitHub Issue #999/);assert.doesNotMatch(posts[0].body,/PRIVATE_/);
await api.submitLocalBatch();assert.equal(posts.length,1,'Success must not double-submit without a new selection');
console.log('PASS: batch sorting/dedup; exact historical stages, sides and weights; privacy; invalid/empty record rejection; token-free draft; authorized single POST; double-click guard; local records unchanged');
