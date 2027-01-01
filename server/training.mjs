const text=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error('DATA');return v};
const num=v=>{if(!Number.isFinite(v)||v<0||v>1000)throw Error('DATA');return v};
function record(r){
 if(r?.schema!==1||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Array.isArray(r.exercises)||r.exercises.length>30)throw Error('DATA');
 const out={schema:1,date:r.date,group:text(r.group,60),plan:text(r.plan,200),planSha:r.planSha===null?null:text(r.planSha,40)};
 if(out.planSha!==null&&!/^[a-f0-9]{40}$/.test(out.planSha))throw Error('DATA');
 for(const key of ['planVersion','stage'])if(r[key]!==undefined)out[key]=text(r[key],60);
 out.exercises=r.exercises.map(e=>{
  if(!['次','秒'].includes(e.unit)||!Array.isArray(e.sets)||e.sets.length>30)throw Error('DATA');
  return {name:text(e.name,100),target:text(e.target,100),unit:e.unit,sets:e.sets.map(s=>{
   if(!['','左','右'].includes(s.side)||!Number.isInteger(s.index)||s.index<1||s.index>20||!Number.isInteger(s.actual)||s.actual<1||s.actual>3600)throw Error('DATA');
   const set={side:s.side,index:s.index,actual:s.actual};
   if(s.weightValue!==undefined){
    if(!['lb','level','unknown'].includes(s.weightUnit)||s.weightKg!=null)throw Error('DATA');
    set.weightValue=num(s.weightValue);set.weightUnit=s.weightUnit;
   }else if(s.weightKg!==undefined)set.weightKg=s.weightKg===null?null:num(s.weightKg);
   return set;
  })};
 });
 if(out.exercises.length&&!out.exercises.some(e=>e.sets.length))throw Error('DATA');
 return out;
}
export function trainingIssue(input){
 if(typeof input?.body!=='string'||Buffer.byteLength(input.body)>60000)throw Error('DATA');
 const matches=[...input.body.matchAll(/```json\s*([\s\S]*?)```/g)];if(matches.length!==1)throw Error('DATA');
 const raw=JSON.parse(matches[0][1]);let data,title;
 if(raw.kind==='training-log-batch'){
  if(raw.schema!==2||!Array.isArray(raw.records)||!raw.records.length||raw.records.length>31)throw Error('DATA');
  data={schema:2,kind:raw.kind,records:raw.records.map(record)};
  const dates=data.records.map(r=>r.date).sort();title='[训练打卡] 补交 '+dates[0]+'～'+dates.at(-1)+'（'+dates.length+'条）';
 }else{data=record(raw);title='[训练打卡] '+data.date+' '+data.group}
 return {title,body:'训练记录（仅已勾选组，身体反馈与备注留在本机）\n\n```json\n'+JSON.stringify(data)+'\n```'};
}
