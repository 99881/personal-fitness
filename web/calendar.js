// Record dates are already local civil dates. Use UTC only for weekday arithmetic.
const pad=n=>String(n).padStart(2,"0");
const dayText=d=>d.toISOString().slice(0,10);
const validDay=s=>typeof s==="string" && /^[1-9]\d{3}-\d\d-\d\d$/.test(s) &&
 Number.isFinite(Date.parse(s)) && dayText(new Date(s))===s;
const categories={
 upper:"上肢", lower:"下肢", core:"核心", recovery:"恢复", rest:"休息", other:"其他", mixed:"多项"
};
const units={kg:"kg",lb:"lb",level:"档",unknown:"单位未标"};
const week=["一","二","三","四","五","六","日"];

export function monthLayout(month,offset=0){
 const anchor=new Date(month+"-01T00:00:00Z");
 anchor.setUTCMonth(anchor.getUTCMonth()+offset);
 const first=dayText(anchor).slice(0,7),start=(anchor.getUTCDay()+6)%7;
 anchor.setUTCMonth(anchor.getUTCMonth()+1,0);
 return {month:first,start,days:anchor.getUTCDate()};
}

function category(group,exercises){
 if(!exercises.length)return group==="R"?"other":"rest";
 if(/^D[14]/.test(group))return "upper";
 if(/^D[25]/.test(group))return "lower";
 if(/^D3/.test(group))return "core";
 if(/^D6/.test(group))return exercises.some(e=>/死虫|侧桥|平板|卷腹/.test(e.name))?"core":"recovery";
 return "other";
}

// A set with two sides is one round. A missing side remains visible but isn't counted as a full round.
function summarizeExercise(e){
 if(!e || typeof e.name!=="string" || !Array.isArray(e.sets))return null;
 const entries=new Map();
 for(const s of e.sets){
  if(!s||!Number.isInteger(s.index)||s.index<1||!Number.isInteger(s.actual)||s.actual<1||s.actual>3600)continue;
  const side=s.side||"";
  if(!["","左","右"].includes(side))continue;
  entries.set(side+s.index,s);
 }
 if(!entries.size)return null;
 const sets=[...entries.values()].sort((a,b)=>a.index-b.index);
 let rounds=0,partial=0;
 for(const index of new Set(sets.map(s=>s.index))){
  if(entries.has(String(index))||(entries.has("左"+index)&&entries.has("右"+index)))rounds++;
  else partial++;
 }
 return {name:e.name,unit:e.unit==="秒"?"秒":"次",sets,rounds,partial,
  replaces:typeof e.replaces==="string"?e.replaces:""};
}

export function buildCalendar(issues,parseIssue,keyOf){
 const days=new Map(),seen=new Set();
 for(const issue of issues){
  for(const r of parseIssue(issue)){
   if(!r || !validDay(r.date)||!Array.isArray(r.exercises))continue;
   const key=keyOf(r);
   if(!key||seen.has(key))continue;
   const exercises=r.exercises.map(summarizeExercise).filter(Boolean);
   const group=String(r.group||"");
   if(!exercises.length && !/^D7(?:v\d+)?$/.test(group) && group!=="R")continue;
   seen.add(key);
   const totals=exercises.reduce((v,e)=>({rounds:v.rounds+e.rounds,partial:v.partial+e.partial}),{rounds:0,partial:0});
   const session={...totals,group,plan:typeof r.plan==="string"?r.plan:group,kind:category(group,exercises),
    exercises,issue:issue.number};
   if(!days.has(r.date))days.set(r.date,[]);
   days.get(r.date).push(session);
  }
 }
 return days;
}

export function monthStats(days,month){
 const summary={days:0,sessions:0,rounds:0,partial:0};
 for(const [date,records] of days){
  if(date.slice(0,7)!==month)continue;
  const active=records.filter(r=>r.exercises.length);
  if(active.length)summary.days++;
  summary.sessions+=active.length;
  for(const r of active){summary.rounds+=r.rounds;summary.partial+=r.partial}
 }
 return summary;
}

export function setText(s,unit){
 const weight=s.weightValue??s.weightKg;
 const code=s.weightValue!=null?s.weightUnit:"kg";
 const label=Object.hasOwn(units,code)?units[code]:units.unknown;
 const number=Number.isFinite(weight)&&weight>=0?weight+" "+label+" × ":"";
 return (s.side||"")+number+s.actual+unit;
}

function exerciseText(e){
 const texts=e.sets.map(s=>setText(s,e.unit));
 if(!e.sets[0].side && texts.length>1 && texts.every(t=>t===texts[0]))return texts[0]+" × "+texts.length+"组";
 return texts.join("，");
}

export function createCalendar(host,make,today,onRefresh){
 let data=new Map(),selected="",latest="",loaded=false,generation=0;
 const header=make("div",null,"calHeader");
 const button=(text,label,action,cls="calLink")=>{
  const el=make("button",text,cls);
  el.type="button";el.setAttribute("aria-label",label);el.onclick=action;
  return el;
 };
 const sync=button("刷新","刷新已提交的训练记录",onRefresh);
 header.append(make("h2","健身日历"),sync);
 const message=make("p",null,"calStatus");
 message.setAttribute("role","status");
 const body=make("div");
 host.replaceChildren(header,message,body);

 function render(){
  const month=selected.slice(0,7), info=monthLayout(month), stats=monthStats(data,month);
  const now=today();
  const nav=make("div",null,"calNav");
  function go(date){selected=date;render()}
  function shift(offset){
   const target=monthLayout(month,offset);
   const dates=[...data.keys()].filter(d=>d.startsWith(target.month+"-")).sort();
   go(dates.at(-1)||target.month+"-01");
   body.querySelector(offset<0?".calPrev":".calNext")?.focus({preventScroll:true});
  }
  const prev=button("‹","上个月",()=>shift(-1),"calPrev");
  const next=button("›","下个月",()=>shift(1),"calNext");
  prev.disabled=month==="1000-01";next.disabled=month==="9999-12";
  nav.append(prev,make("h3",month.slice(0,4)+"年"+Number(month.slice(5))+"月"),next);
  const metrics=make("div",null,"calMetrics");
  for(const [value,label] of [[stats.days,"训练日"],[stats.sessions,"训练次数"],[stats.rounds,"完成组数"]]){
   const metric=make("div");
   metric.append(make("strong",value),make("span",label));
   metrics.append(metric);
  }
  const grid=make("div",null,"calGrid");
  grid.setAttribute("role","group");grid.setAttribute("aria-label","选择日期");
  week.forEach(d=>grid.append(make("span",d,"weekday")));
  for(let i=0;i<info.start;i++)grid.append(make("span"));
  for(let i=1;i<=info.days;i++){
   const date=month+"-"+pad(i), sessions=data.get(date)||[];
   const types=new Set(sessions.map(r=>r.kind)),kind=types.size>1?"mixed":sessions[0]?.kind;
   const tag=kind?categories[kind]:"";
   const cell=button(null,date+" "+(tag||"无已提交记录"),()=>{
    go(date);
    body.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
   },"calDay");
   cell.dataset.date=date;
   if(kind)cell.dataset.kind=kind;
   cell.setAttribute("aria-pressed",String(date===selected));
   if(date===now)cell.setAttribute("aria-current","date");
   cell.append(make("span",i),make("small",tag));
   grid.append(cell);
  }
  const tools=make("div",null,"calTools");
  tools.append(button("今天","跳到今天",()=>go(today())));
  if(latest)tools.append(button("最近打卡","跳到最近一次打卡",()=>go(latest)));
  const detail=make("section",null,"calDetail");
  detail.setAttribute("aria-live","polite");
  const date=new Date(selected);
  detail.append(make("h3",(date.getUTCMonth()+1)+"月"+date.getUTCDate()+"日 · 周"+week[(date.getUTCDay()+6)%7]));
  const sessions=data.get(selected)||[];
  if(!sessions.length)detail.append(make("p","当天暂无已提交记录。"));
  for(const r of sessions){
   const article=make("article");
   const title=make("div",null,"calTitle");
   title.append(make("strong",r.plan));
   if(Number.isInteger(r.issue)){
    const link=make("a","原记录 #"+r.issue);
    link.href="https://github.com/99881/personal-fitness/issues/"+r.issue;
    link.target="_blank";link.rel="noopener noreferrer";
    title.append(link);
   }
   article.append(title);
   if(r.exercises.length)article.append(make("p",r.exercises.length+" 个动作 · "+r.rounds+" 组"+(r.partial?" · 另有 "+r.partial+" 组仅记录单侧":"")));
   for(const e of r.exercises){
    const row=make("div",null,"calExercise");
    row.append(make("span",e.name),make("span",exerciseText(e)));
    if(e.replaces)row.append(make("small","替换了"+e.replaces));
    article.append(row);
   }
   detail.append(article);
  }
  const hint=make("p","按实际训练日期统计。左右齐全算一组，已做的可选组也计入。仅保存在本机的记录不计入。","calHint");
  body.replaceChildren(nav,metrics,grid,tools,detail,hint);
 }
 return async function refresh(loadDays){
  const request=++generation;
  sync.disabled=true;message.textContent="正在读取 GitHub 打卡…";
  try{
   const fresh=await loadDays();
   if(request!==generation)return;
   data=fresh;
   const dates=[...data.keys()].sort();
   const recent=dates.at(-1)||"";
   if(!loaded || (recent && recent>latest))selected=recent||today();
   loaded=true;latest=recent;
   render();
   message.textContent=dates.length?"已同步 GitHub · 共 "+dates.length+" 个有记录的日期":"尚无已提交的训练记录。";
  }catch{
   if(request!==generation)return;
   message.textContent=loaded?"刷新失败，保留上次结果。请稍后再试。":"未能读取 GitHub，请稍后刷新。本机记录仍可查看。";
  }finally{
   if(request===generation)sync.disabled=false;
  }
 };
}
