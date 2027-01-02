import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {optionsFor,resolveChoices} from '../web/alternatives.js';
const read=p=>fs.readFileSync(new URL('../web/'+p,import.meta.url),'utf8');
const source=read('app.js'), snapshot=JSON.parse(read('plan-snapshot.json'));
const storage=new Map();
const context=vm.createContext({
 document:{getElementById:()=>({})},resolveChoices,optionsFor,localStorage:{getItem:k=>storage.get(k)},
 fetch:async()=>({ok:true,json:async()=>snapshot})
});
for (const [start,end] of [['const $=','const today='],['const prefix=','const fields='],['function recordShape','function listLocal']]){
 vm.runInContext(source.slice(source.indexOf(start),source.indexOf(end)),context);
}
const {daily,plans,picturesFor,decodeLocalRecord,storageGroup}=vm.runInContext('({daily,plans,picturesFor,decodeLocalRecord,storageGroup})',context);
let cards=0,variants=0;
for(let d=1;d<=6;d++){
 const g='D'+d, stage=d===6?'3':'4', md=snapshot['plans/'+plans[g]].text;
 const originals=daily(md,g,false,stage).exercises;
 const ids=originals.map(()=>null);
 assert.throws(()=>resolveChoices(g,originals,[],picturesFor));
 if(d===5){
  const twice=ids.slice();twice[1]=twice[2]='hack';
  assert.throws(()=>resolveChoices(g,originals,twice,picturesFor),/重复/);
 }
 for(const [i,original] of originals.entries()){
  const options=optionsFor(g,original);
  assert.ok(options.length,original.name);
  assert.equal(new Set(options.map(o=>o.id)).size,options.length);
  assert.equal(optionsFor(g+'v2510',original).length,0);
  cards++;
  for(const alt of options){
   variants++;
   const substitutions=ids.slice();substitutions[i]=alt.id;
   const chosen=resolveChoices(g,originals,substitutions,picturesFor);
   const e=chosen[i];
   if(alt.id==='long'){
    assert.equal(e.target,'15–30秒 × 1 组');
    assert.equal(e.low,15);
    assert.equal(e.unit,'秒');
   }
   assert.equal(e.replaces,original.name);
   assert.equal(e.sets,original.sets);
   assert.equal(e.optional,original.optional);
   assert.equal(e.alternative,original.alternative);
   assert.ok(e.loadHint&&e.tip&&e.equipment);
   const values=[];
   for(const item of chosen){
    for(let n=0;n<item.sets*(item.bilateral?2:1);n++){
     if(item.weighted)values.push('5');
     values.push(String(item.low),true);
    }
    values.push('PRIVATE');
   }
   values.push(...Array(8).fill('PRIVATE'));
   const signature=JSON.stringify(chosen.map(item=>[item.name,item.target,item.sets*(item.bilateral?2:1),item.weighted]));
   const key='fitness:v2:2027-01-09:'+storageGroup(g)+':'+stage;
   const entry={signature:'units:'+signature,substitutions,weightUnits:chosen.map(item=>item.weighted?'lb':null),values,title:'test'};
   storage.set(key,JSON.stringify(entry));
   const rec=await decodeLocalRecord(key);
   const actual=rec.exercises[i];
   assert.equal(actual.name,alt.name);
   assert.equal(actual.replaces,original.name);
   assert.equal(actual.sets.length,original.sets*(e.bilateral?2:1));
   assert.equal(actual.sets[0].weightUnit,e.weighted?'lb':undefined);
   assert.doesNotMatch(JSON.stringify(rec),/PRIVATE/);
   substitutions[i]='unknown';
   storage.set(key,JSON.stringify(entry));
   await assert.rejects(decodeLocalRecord(key),/备选/);
  }
 }
}
assert.equal(cards,39);
console.log('PASS:',cards,'exercise cards,',variants,'substitutions, validated exports and legacy separation');
