import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const snapshot=JSON.parse(read('web/plan-history2510.json'));
assert.equal(crypto.createHash('sha1').update("blob "+Buffer.byteLength(read('web/plan-history2510.json'))+"\0").update(read('web/plan-history2510.json')).digest("hex"),'3c9171bf3ac0df2f12bf0fbeef6b59fe4783e98d');
const frozen=Object.fromEntries([255,256,257].map(v=>[v,JSON.parse(read(`web/plan-history${v}.json`))]));
const controls={day:{value:'2026-12-31'},group:{value:'D3',querySelector:()=>null,options:[]}};
const context=vm.createContext({
 document:{getElementById:id=>controls[id]},
 fetch:async url=>({ok:true,json:async()=>JSON.parse(read('web/'+url.replace('./','').split('?')[0]))}),
 console,TextDecoder,Uint8Array,Map,Set,AbortSignal,URL,setTimeout,clearTimeout
});
const source=read('web/app.js');
vm.runInContext(source.slice(source.indexOf('const $='),source.indexOf('const today=')),context);
vm.runInContext(source.slice(source.indexOf('const prefix='),source.indexOf('const fields=')),context);
const api=vm.runInContext('({readPlan,daily,storageGroup,displayGroup,hasPhase,picturesFor,plans,selectGroup,stageFor,localKey})',context);
controls.group.options=Object.keys(api.plans).map(value=>({value}));
const slotCount=data=>data.exercises.reduce((n,e)=>n+e.sets*(e.bilateral?2:1),0);
const roundCount=data=>data.exercises.reduce((n,e)=>n+e.sets,0);
const gitHash=text=>crypto.createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
assert.equal(gitHash(read('web/plan-history257.json')),'903fa298deaefc217e2e19be80873616fd0cd3af','V2.5.7 must be frozen byte-for-byte');
for(const [key,value] of Object.entries(frozen[257])){
 if(!['plans/gym3.md','plans/overview.md'].includes(key)) assert.deepEqual(snapshot[key],value,key+' must stay unchanged');
}
for(const key of ['plans/gym3.md','plans/overview.md']){

 assert.equal(snapshot[key].sha,gitHash(snapshot[key].text));
}
const current=await api.readPlan('plans/gym3.md','D3v2510');
const now=api.daily(current.text,'D3v2510',false);
const names=['腹部卷曲主项（双向机／绳索择一）','双杠肘撑举膝','俄罗斯转体（双脚落地）','简化死虫式（脚跟点地）','平板支撑','侧桥'];
assert.deepEqual(Array.from(now.exercises,e=>e.name),names);
assert.deepEqual(Array.from(now.exercises,e=>e.sets),[4,3,3,2,2,2]);
assert.equal(roundCount(now),16);
assert.equal(slotCount(now),20);
assert.deepEqual(Array.from(now.exercises,e=>e.weighted),[true,false,false,false,false,false]);
assert.equal(now.exercises[0].low,10);
assert.equal(now.exercises[2].bilateral,false,'Russian twist counts both sides together');
assert.equal(now.exercises[2].low,16);
assert.equal(now.exercises[3].bilateral,true);
assert.equal(now.exercises[3].low,6);
assert.equal(now.exercises[4].unit,'秒');
assert.equal(now.exercises[4].low,30);
assert.equal(now.exercises[5].bilateral,true);
assert.equal(now.exercises[5].unit,'秒');
assert.equal(now.exercises[5].low,20);
assert.match(current.text,/\|热身2\|轻量腹部卷曲主项（择一）\|/);
assert.doesNotMatch(current.text,/\|\d+\|坐姿绳索|\|\d+\|垫上屈膝/,'No duplicate cable or difficult reverse-crunch formal row');
for(const v of [255,256,257]){
 const group='D3v'+v, archived=await api.readPlan('plans/gym3.md',group);
 assert.equal(archived.text,frozen[v]['plans/gym3.md'].text);
 const data=api.daily(archived.text,group,false);
 assert.equal(data.exercises.length,4);
 assert.equal(slotCount(data),v===255?17:14);
 assert.equal(api.hasPhase(group),true);
 if(v===257){assert.equal(data.exercises[2].name,'坐姿双向卷腹机');assert.equal(data.exercises[2].weighted,true)}
 if(v===256){assert.equal(data.exercises[2].name,'垫上屈膝反向卷腹');assert.equal(data.exercises[2].weighted,false)}
 if(v===255){assert.match(archived.text,/平凳反向卷腹/);assert.match(archived.text,/高到低伐木式/)}
}
api.selectGroup('D3v2510','3');
const entry=api.daily(current.text,'D3v2510',false);
assert.deepEqual(Array.from(entry.exercises,e=>e.sets),[2,2,2,2,2,2]);
assert.equal(roundCount(entry),12);assert.equal(slotCount(entry),16);
assert.equal(api.storageGroup('D3v2510'),'D3v258');
for(const [group,key] of Object.entries({D1v2510:'D1v255',D2v2510:'D2v255',D4v2510:'D4v255',D5v2510:'D5v255',D6v2510:'D6v24',D7:'D7v19',D3v253:'D3v23',D3v20:'D3v20',D3v255:'D3v254',D3v256:'D3v256',D3v257:'D3v257',D5home20270101:'D5home20270101'})) assert.equal(api.storageGroup(group),key);
for(const [key,group] of Object.entries({D3v254:'D3v255',D3v256:'D3v256',D3v257:'D3v257',D3v258:'D3v2510'})) assert.equal(api.displayGroup(key),group);
for(const [name,file] of Object.entries({'垫上屈膝反向卷腹':'core-floor-reverse.png','俄罗斯转体（双脚落地）':'russian-twist-feet-down.svg','坐姿双向卷腹机':'dual-abdominal-crunch.svg','腹部卷曲主项（双向机／绳索择一）':'dual-abdominal-crunch.svg','简化死虫式（脚跟点地）':'dead-bug-heel-tap.svg'})) assert.deepEqual(Array.from(api.picturesFor(name)),['../assets/exercises/'+file]);
const mediaContext=vm.createContext({});
const media=read('web/exercise-videos.js');
vm.runInContext(media.slice(0,media.indexOf('export function ')),mediaContext);
const demo=vm.runInContext('({catalog,aliases,variants,directVideos,cue})',mediaContext);
for(const name of [...names,'轻量腹部卷曲主项（择一）']){
 const variants=demo.variants[name]||[[demo.aliases[name]||name]];
 for(const [actual] of variants) assert.ok(demo.catalog[actual],'Missing video: '+name+' -> '+actual);
}
assert.deepEqual(Array.from(demo.variants[names[0]],v=>v[0]),['坐姿双向卷腹机','坐姿绳索卷腹']);
assert.equal(demo.catalog[names[3]][0],'ms67sX3YUU0');
assert.match(demo.directVideos[names[3]][0],/keepitmovingpt\.com/);
assert.match(demo.cue[names[3]],/双臂上举后保持不动/);
assert.equal(demo.variants['侧桥'].length,2);
assert.equal((read('web/index.html').match(/V2\.6\.0/g)||[]).length,2);
console.log('PASS: frozen V2.5.10 six exercises; regular 16 rounds/20 slots; entry 12/16; cable alternative shares sets; exact demos; frozen historical records; other days unchanged');
