import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const snapshot=JSON.parse(read('web/plan-snapshot.json'));
const old=JSON.parse(read('web/plan-history255.json'));
const previous=JSON.parse(read('web/plan-history256.json'));
const controls={phase:{value:'4'}};
const context=vm.createContext({
 document:{getElementById:id=>controls[id]},
 fetch:async url=>({ok:true,json:async()=>JSON.parse(read('web/'+url.replace('./','').split('?')[0]))}),
 console,TextDecoder,Uint8Array,Map,Set,AbortSignal,URL,setTimeout,clearTimeout
});
const source=read('web/app.js');
vm.runInContext(source.slice(source.indexOf('const $='),source.indexOf('const today=')),context);
vm.runInContext(source.slice(source.indexOf('const prefix='),source.indexOf('const fields=')),context);
const api=vm.runInContext('({readPlan,daily,storageGroup,displayGroup,hasPhase,picturesFor,plans})',context);

for(const key of Object.keys(old)){
 if(!['plans/gym3.md','plans/overview.md'].includes(key)) assert.deepEqual(snapshot[key],old[key],key+' must stay unchanged');
}
for(const key of ['plans/gym3.md','plans/overview.md']) assert.equal(snapshot[key].text.trim(),read(key).trim());
const current=await api.readPlan('plans/gym3.md','D3');
const archived=await api.readPlan('plans/gym3.md','D3v255');
const floorVersion=await api.readPlan('plans/gym3.md','D3v256');
assert.equal(floorVersion.text,previous['plans/gym3.md'].text);
assert.match(floorVersion.text,/\|3\|垫上屈膝反向卷腹\|/);
assert.doesNotMatch(floorVersion.text,/坐姿双向卷腹机/);
assert.equal(archived.text,old['plans/gym3.md'].text);
assert.match(archived.text,/平凳反向卷腹/);
assert.match(archived.text,/高到低伐木式/);
assert.doesNotMatch(current.text,/\|[34]\|平凳|\|4\|绳索斜向|\|3\|垫上屈膝反向卷腹/);
const now=api.daily(current.text,'D3',false);
const before=api.daily(archived.text,'D3v255',false);
assert.deepEqual(Array.from(now.exercises,e=>e.name),['坐姿绳索负重卷腹','双杠肘撑举膝','坐姿双向卷腹机','俄罗斯转体（双脚落地）']);
assert.equal(now.exercises[2].weighted,true,'Machine weight entry must be present');
assert.equal(now.exercises[2].low,10);
assert.equal(api.daily(floorVersion.text,'D3v256',false).exercises[2].weighted,false,'Old floor exercise must not gain a weight field');
assert.match(current.text,/\|热身2\|轻量双向卷腹机\|/);
assert.equal(now.exercises.reduce((n,e)=>n+e.sets*(e.bilateral?2:1),0),14);
assert.equal(before.exercises.reduce((n,e)=>n+e.sets*(e.bilateral?2:1),0),17);
assert.equal(now.exercises[3].bilateral,false,'Russian twist counts both sides together');
assert.equal(now.exercises[3].low,16);
assert.equal(now.exercises[3].weighted,false,'Start with bodyweight');
controls.phase.value='3';
assert.equal(api.daily(current.text,'D3',false).exercises.reduce((n,e)=>n+e.sets,0),8);
assert.equal(api.hasPhase('D3v255'),true);
assert.equal(api.hasPhase('D3v256'),true);
assert.equal(api.storageGroup('D3'),'D3v257');
assert.equal(api.storageGroup('D3v255'),'D3v254');
assert.equal(api.storageGroup('D3v256'),'D3v256');
assert.equal(api.displayGroup('D3v254'),'D3v255');
assert.equal(api.displayGroup('D3v256'),'D3v256');
assert.equal(api.displayGroup('D3v257'),'D3');
for(const [group,key] of Object.entries({D1:'D1v255',D2:'D2v255',D4:'D4v255',D5:'D5v255',D6:'D6v24',D7:'D7v19',D3v253:'D3v23',D3v20:'D3v20',D5home20270101:'D5home20270101'})) assert.equal(api.storageGroup(group),key);
assert.deepEqual(Array.from(api.picturesFor('垫上屈膝反向卷腹')),['../assets/exercises/core-floor-reverse.png']);
assert.deepEqual(Array.from(api.picturesFor('俄罗斯转体（双脚落地）')),['../assets/exercises/russian-twist-feet-down.svg']);
assert.deepEqual(Array.from(api.picturesFor('坐姿双向卷腹机')),['../assets/exercises/dual-abdominal-crunch.svg']);
assert.deepEqual(Array.from(api.picturesFor('轻量双向卷腹机')),['../assets/exercises/dual-abdominal-crunch.svg']);
assert.match(read('web/exercise-videos.js'),/"俄罗斯转体（双脚落地）":\["s0kT80JLCfA","NASM"\]/);
assert.match(read('web/exercise-videos.js'),/"垫上屈膝反向卷腹":"轻徒手反向卷腹"/);
assert.match(read('web/exercise-videos.js'),/"坐姿双向卷腹机":\["n7BVPqR-Hhc","Life Fitness \/ Hammer Strength 官方"\]/);
assert.equal((read('web/index.html').match(/V2\.5\.7/g)||[]).length,2);
console.log('PASS: machine input and warmup, three generations of Wednesday records, 14-vs-17 slots, unchanged other days, phase counts, and demos');
