import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const snapshot=JSON.parse(read('web/plan-snapshot.json'));
const controls={day:{value:'2026-12-31'},group:{value:'D3',querySelector:()=>null,options:[]}};
const context=vm.createContext({
 document:{getElementById:id=>controls[id]},
 fetch:async url=>({ok:true,json:async()=>JSON.parse(read('web/'+url.replace('./','').split('?')[0]))}),
 console,TextDecoder,Uint8Array,Map,Set,AbortSignal,URL,setTimeout,clearTimeout
});
import {evaluateLoad} from '../web/progression.js';
const source=read('web/app.js');
vm.runInContext(source.slice(source.indexOf('const $='),source.indexOf('const today=')),context);
vm.runInContext(source.slice(source.indexOf('const prefix='),source.indexOf('const fields=')),context);
const api=vm.runInContext('({readPlan,daily,storageGroup,displayGroup,hasPhase,picturesFor,plans,selectGroup,stageFor,localKey})',context);
controls.group.options=Object.keys(api.plans).map(value=>({value}));
const slotCount=data=>data.exercises.reduce((n,e)=>n+e.sets*(e.bilateral?2:1),0);
const roundCount=data=>data.exercises.reduce((n,e)=>n+e.sets,0);
const gitHash=text=>crypto.createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
const names = [
 ['坐姿推胸','高位下拉','器械夹胸','坐姿划船','器械侧平举','绳索下压','坐姿绳索卷腹'],
 ['腿举','史密斯臀推','腿伸展','坐姿腿弯举','坐姿髋外展（外扩）','坐姿髋内收（内夹）','器械提踵（腿举机或史密斯）'],
 ['双杠肘撑举膝','腹部卷曲主项（双向机／绳索择一）','坐姿Pallof抗旋转','简化死虫式（脚跟点地）','侧桥','平板支撑'],
 ['高位下拉','坐姿肩推','坐姿划船','坐姿推胸','反向飞鸟','器械侧平举','绳索弯举'],
 ['史密斯罗马尼亚硬拉','腿举','史密斯臀推','坐姿腿弯举','坐姿髋内收（内夹）','坐姿髋外展（外扩）','器械提踵（腿举机或史密斯）'],
 ['扶架单腿站','原地低抬腿走','小幅左右并步','死虫式','侧桥']
];
const thresholds = [[2,2,1,2,1,1,2],[2,2,2,1,1,1,1],[null,2,2,null,null,null],[2,2,2,2,1,1,1],[3,2,2,1,1,1,1]];
const frozen = JSON.parse(read('web/plan-history2510.json'));
const keys=['D1v255','D2v255','D3v258','D4v255','D5v255','D6v24'];
for (const [i,expected] of names.entries()) {
 const g='D'+(i+1), p='plans/'+api.plans[g], prev=g+'v2510';
 assert.equal(api.storageGroup(g),g+'v260');
 assert.equal(api.displayGroup(g+'v260'),g);
 assert.equal(api.storageGroup(prev),keys[i]);
 assert.equal(api.displayGroup(keys[i]),prev);
 assert.equal((await api.readPlan(p,prev)).sha,frozen[p].sha);
 assert.equal(snapshot[p].sha,gitHash(read(p)));
 const data=api.daily(snapshot[p].text,g,false);
 assert.deepEqual(Array.from(data.exercises,e=>e.name),expected);
 for (const e of data.exercises) {
  assert.ok(e.loadHint && e.equipment,e.name);
  assert.equal(!!e.minRir,e.weighted,e.name);
 }
 if(i<5) {
  assert.deepEqual(Array.from(data.exercises,e=>e.minRir),thresholds[i]);
  assert.equal(roundCount({exercises:data.exercises.filter(e=>!e.optional)}),[18,17,14,19,16][i]);
 }
 if(i===2){
  assert.equal(slotCount(data),20);
  assert.deepEqual(Array.from(data.exercises,e=>e.sets),[3,4,2,2,2,1]);
  assert.equal(data.exercises[2].bilateral,true);
  assert.ok(api.picturesFor(data.exercises[2].name).length);
  assert.ok(read('web/exercise-videos.js').includes(data.exercises[2].name));
 }
 if(i===5)assert.equal(slotCount({exercises:data.exercises.filter(e=>e.alternative)}),8);
}
for (const p of ['plans/day7.md','plans/home-2027-01-01.md']) assert.deepEqual(snapshot[p],frozen[p]);
for (const threshold of [1,2,3]){
 const ok={threshold,effort:String(threshold),performance:'top',recovery:'ok',previous:'yes',budget:'ok'};
 assert.match(evaluateLoad(ok),/可尝试/);
 for (const change of [{effort:String(threshold-1)},{effort:''},{budget:''},{previous:''},{recovery:'pain'},{recovery:'new'},{recovery:''},{performance:'low'},{performance:'range'}]) {
  assert.doesNotMatch(evaluateLoad({...ok,...change}),/可尝试/);
 }
}
console.log('PASS: order, equipment, loads, weekly totals, RIR decisions and old/new key mapping');
