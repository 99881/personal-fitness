import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {monthLayout,buildCalendar,monthStats,setText,pendingItems} from "../web/calendar.js";

const source=fs.readFileSync(new URL("../web/app.js",import.meta.url),"utf8");
const calls=[];
const scope=vm.createContext({AbortSignal,gh:async url=>{
 calls.push(url);
 return calls.length===1?[single,...Array(99).fill(foreign)]:[batch,pr,other];
}});
const api=vm.runInContext(source.slice(source.indexOf("function submittedRecordKey"),source.indexOf("async function excludeSubmittedRecords"))+
 ";({submittedRecordKey,issueTrainingRecords,readTrainingIssues})",scope);

function issue(number,data){
 return {number,title:"[训练打卡] test",user:{login:"99881"},body:"\x60\x60\x60json\n"+JSON.stringify(data)+"\n\x60\x60\x60"};
}
const rec={schema:1,date:"2024-02-29",plan:"练习",group:"D1v254",exercises:[
 {name:"推胸",unit:"次",sets:[{index:1,actual:10,weightKg:10},{index:2,actual:9,weightKg:10}]},
 {name:"跳过",sets:[]}
]};
const extra={...rec,group:"D3",plan:"核心",exercises:[{name:"侧桥",unit:"秒",replaces:"支撑",
 sets:[{side:"左",index:1,actual:20},{side:"右",index:1,actual:21},{side:"左",index:2,actual:18}]}]};
const single=issue(10,rec),pr={...single,pull_request:{}},other={...single,title:"other"},foreign={...single,user:{login:"other"}};
const batch=issue(9,{schema:2,kind:"training-log-batch",records:[
 {...rec,createdAt:"different"},extra,{...rec,date:"2024-02-30"},null,
 {...rec,date:"2024-02-20",exercises:[{name:"空",sets:[]}]},
 {...rec,date:"2024-02-21",exercises:[null]},
 {date:"2024-02-25",group:"D7",plan:"休息",exercises:[]},
 {...rec,date:"2024-03-01"}
]});
const issues=await api.readTrainingIssues();
assert.equal(calls.length,2);
assert.match(calls[1],/&page=2$/);
assert.deepEqual(Array.from(issues,i=>i.number),[10,9]);
const days=buildCalendar([...issues,pr,other,foreign],api.issueTrainingRecords,api.submittedRecordKey);
assert.equal(days.size,3);
assert.deepEqual(monthStats(days,"2024-02"),{days:1,sessions:2,rounds:3,partial:1});
assert.deepEqual(monthStats(days,"2024-03"),{days:1,sessions:1,rounds:2,partial:0});
assert.deepEqual(monthStats(days,"2024-04"),{days:0,sessions:0,rounds:0,partial:0});
const first=days.get("2024-02-29");
assert.equal(first[0].issue,10);
assert.equal(first[0].kind,"upper");
assert.equal(first[1].exercises[0].replaces,"支撑");
assert.equal(days.get("2024-02-25")[0].kind,"rest");
assert.deepEqual(monthLayout("2024-02"),{month:"2024-02",start:3,days:29});
assert.equal(monthLayout("2025-01",-1).month,"2024-12");
assert.equal(monthLayout("2024-12",1).month,"2025-01");
assert.equal(setText({weightKg:15,actual:9},"次"),"15 kg × 9次");
assert.equal(setText({side:"右",weightKg:null,actual:20},"秒"),"右20秒");
for(const [weightUnit,label] of [["lb","lb"],["level","档"],["unknown","单位未标"]]){
 assert.equal(setText({weightValue:8,weightUnit,actual:12},"次"),"8 "+label+" × 12次");
}
scope.gh=async()=>({});
await assert.rejects(api.readTrainingIssues(),/历史记录响应异常/);
console.log("PASS: pagination, filtering, duplicates, civil dates, rest, bilateral rounds, units, replacements and invalid records");

const synced={record:{...rec,createdAt:"later"}};
const changed={record:{...rec,exercises:[{name:"推胸",unit:"次",sets:[{index:1,actual:9}]}]}};
const pending={record:{...rec,date:"2024-02-28"}};
const another={record:{...extra,date:"2024-02-28"}};
const nextMonth={record:{...extra,date:"2024-03-04"}};
const merged=buildCalendar([single],api.issueTrainingRecords,api.submittedRecordKey,
 [synced,changed,pending,another,pending,nextMonth]);
assert.deepEqual(merged.get("2024-02-29").map(s=>s.source),["both","review"]);
assert.equal(merged.get("2024-02-29")[0].issue,10);
assert.deepEqual(pendingItems(merged,"2024-02-29"),[]);
assert.deepEqual(pendingItems(merged,"2024-02-28"),[pending,another]);
assert.deepEqual(pendingItems(merged,"2024-02"),[pending,another]);
assert.deepEqual(pendingItems(merged,"2024-03"),[nextMonth]);
assert.deepEqual(monthStats(merged,"2024-02"),{days:2,sessions:3,rounds:5,partial:1});
const offline=buildCalendar([],api.issueTrainingRecords,api.submittedRecordKey,[pending],false);
assert.equal(offline.get("2024-02-28")[0].source,"unknown");
assert.deepEqual(pendingItems(offline,"2024-02"),[]);
console.log("PASS: local and GitHub merge, same-course differences, per-day/month copy scope and offline status");
