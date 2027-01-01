import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../web/app.js',import.meta.url),'utf8');
class Element{
 constructor(){this.textContent='';this.children=[];this.value='';this.hidden=false;this.dataset={}}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.children=n}
 scrollIntoView(){}
 setAttribute(){}
}
const ids=['batchAll','batchClear','batchSubmit','batchStatus','batchDraft','day','submit','status','draft','draftTitle','draftBody','draftHint','draftLink'];
const controls=Object.fromEntries(ids.map(id=>[id,new Element()]));controls.day.value='2026-12-28';
let publicIssues=[],posts=[],reads=0,confirmCalls=0,confirmAnswer=true,saves=0,onPost=null,failHistory=false;
const context=vm.createContext({document:{getElementById:id=>controls[id],createElement:()=>new Element()},console,TextDecoder,Uint8Array,Map,Set,AbortSignal,URL,setTimeout,clearTimeout,Date,saveLocal:()=>saves++,confirm:()=>{confirmCalls++;return confirmAnswer},fetch:async(url,opt={})=>{
 if(opt.method==='POST'){posts.push(JSON.parse(opt.body));if(onPost)onPost();return {ok:true,json:async()=>({number:7,html_url:'https://example.test/7'})}}
 reads++;if(failHistory)throw Error('offline');return {ok:true,json:async()=>publicIssues};
}});
vm.runInContext(source.slice(source.indexOf('const $='),source.indexOf('const today=')),context);
vm.runInContext(source.slice(source.indexOf('const prefix='),source.indexOf('const fields=')),context);
vm.runInContext(source.slice(source.indexOf('function recordShape'),source.indexOf('function listLocal')),context);
vm.runInContext(source.slice(source.indexOf('$("submit").onclick=async()=>'),source.indexOf('window.addEventListener("beforeunload"')),context);
const setup=()=>vm.runInContext('plan={group:"D1",title:"测试推胸课",sha:"abc"};rows=[{e:{name:"推胸",target:"10次 × 2组",unit:"次",weighted:true},picker:{select:{value:"kg"}},sets:[{side:"",index:1,actual:10,weightValue:20,done:true},{side:"",index:2,actual:8,weightValue:20,done:false}]}];token="";',context);
setup();const before=reads;await Promise.all([controls.submit.onclick(),controls.submit.onclick()]);
assert.equal(reads-before,1,'Busy guard must cover the async duplicate check');assert.equal(posts.length,0);assert.equal(confirmCalls,0,'Draft creation needs no extra public-write confirmation');assert.equal(saves,1);assert.equal(controls.draft.hidden,false);assert.match(controls.status.textContent,/尚未提交/);
const record=JSON.parse(controls.draftBody.value.split('```json\n')[1].split('\n```')[0]);assert.equal(record.exercises[0].sets.length,1);assert.equal(record.exercises[0].sets[0].weightKg,20);assert.ok(!('note' in record));
publicIssues=[{number:1,html_url:'https://example.test/1',title:'[训练打卡] 补交',user:{login:'99881'},body:'```json\n'+JSON.stringify({kind:'training-log-batch',records:[record]})+'\n```'}];
await controls.submit.onclick();assert.match(controls.status.textContent,/已在 GitHub/);assert.equal(controls.draft.hidden,true,'Old draft must disappear if the data is already published');assert.equal(posts.length,0);
publicIssues=[];vm.runInContext('token="test-only-token"',context);confirmAnswer=false;await controls.submit.onclick();assert.equal(posts.length,0);assert.match(controls.status.textContent,/已取消/);
confirmAnswer=true;onPost=()=>vm.runInContext('editRevision++',context);await controls.submit.onclick();assert.equal(posts.length,1);assert.match(controls.status.textContent,/已保存至 GitHub Issue #7/);assert.equal(controls.submit.disabled,false,'Edits made during submission must remain submittable');
onPost=null;await controls.submit.onclick();assert.equal(posts.length,2);assert.equal(controls.submit.disabled,true,'Unchanged successfully submitted data should disable repeat click');
setup();vm.runInContext('rows[0].sets[0].weightValue=-1',context);const beforeInvalid=reads;await controls.submit.onclick();assert.equal(reads,beforeInvalid);assert.match(controls.status.textContent,/实际量或重量无效/);
setup();vm.runInContext('rows[0].sets[0].done=false',context);await controls.submit.onclick();assert.match(controls.status.textContent,/日期已选择/);assert.equal(posts.length,2);
setup();failHistory=true;await controls.submit.onclick();assert.equal(controls.draft.hidden,false,'A failed duplicate lookup must not lose a usable draft');assert.match(controls.status.textContent,/暂未能联网核对重复/);
console.log('PASS: single-submit busy guard, no confirmation for draft, local save, duplicate detection across batch logs, stale-draft hiding, cancel, invalid values, edits during POST, offline draft');
setup();failHistory=false;
for(const unit of ['lb','unknown','level']){
 vm.runInContext('rows[0].picker.select.value="'+unit+'"',context);
 await controls.submit.onclick();
 const sent=JSON.parse(controls.draftBody.value.split('json\n')[1].split('\n')[0]);
 assert.deepEqual(sent.exercises[0].sets,[{side:'',index:1,actual:10,weightValue:20,weightUnit:unit}]);
}
console.log('PASS: non-kg single drafts preserve raw values');
