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

export function buildCalendar(issues,parseIssue,keyOf,local=[],verified=true){
 const days=new Map(),seen=new Map();
 function add(r,issue,item){
  if(!r||!validDay(r.date)||!Array.isArray(r.exercises))return;
  const key=keyOf(r);
  if(!key)return;
  if(seen.has(key)){
   const existing=seen.get(key);
   if(item&&existing.source==="cloud")existing.source="both";
   return;
  }
  const exercises=r.exercises.map(summarizeExercise).filter(Boolean);
  const group=String(r.group||"");
  if(!exercises.length && !/^D7(?:v\d+)?$/.test(group) && group!=="R")return;
  const totals=exercises.reduce((v,e)=>({rounds:v.rounds+e.rounds,partial:v.partial+e.partial}),{rounds:0,partial:0});
  const sessions=days.get(r.date)||[];
  const samePlan=item&&sessions.some(s=>!s.local&&
   (s.group===group||(r.planSha&&r.planSha===s.planSha)));
  const source=!item?"cloud":samePlan?"review":verified?"pending":"unknown";
  const session={...totals,group,plan:typeof r.plan==="string"?r.plan:group,kind:category(group,exercises),
   exercises,issue,planSha:r.planSha,source,local:item};
  seen.set(key,session);
  sessions.push(session);
  days.set(r.date,sessions);
 }
 // Cloud comes first so a matching local record never obscures the original link.
 for(const issue of issues)for(const r of parseIssue(issue))add(r,issue.number,null);
 for(const item of local)add(item.record,null,item);
 return days;
}

export function pendingItems(days,period){
 return [...days].filter(([date])=>date===period||date.slice(0,7)===period)
  .flatMap(([,sessions])=>sessions.filter(r=>r.source==="pending").map(r=>r.local));
}

const sourceNames={cloud:"已提交",both:"本机已同步",pending:"本机待提交",review:"本机有差异",unknown:"本机待联网核对"};
function daySource(sessions){
 return ["review","unknown","pending","both","cloud"].find(source=>sessions.some(r=>r.source===source));
}

export function monthStats(days,month){
 const summary={days:0,sessions:0,rounds:0,partial:0};
 for(const [date,records] of days){
  if(date.slice(0,7)!==month)continue;
  const active=records.filter(r=>r.exercises.length&&r.source!=="review");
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

export function createCalendar(host,make,today,onRefresh,copyText){
 let data=new Map(),verified=false,selected="",latest="",loaded=false,generation=0;
 const header=make("div",null,"calHeader");
 const button=(text,label,action,cls="calLink")=>{
  const el=make("button",text,cls);
  el.type="button";el.setAttribute("aria-label",label);el.onclick=action;
  return el;
 };
 const sync=button("刷新","刷新本机与云端记录",onRefresh);
 header.append(make("h2","健身日历"),sync);
 const message=make("p",null,"calStatus");
 message.setAttribute("role","status");
 const body=make("div");
 host.replaceChildren(header,message,body);

 function copyControl(label,items,review=false){
  const box=make("div",null,"calCopy");
  const feedback=make("p");
  feedback.setAttribute("role","status");
  const action=button(label,label,async()=>{
   if(sync.disabled){feedback.textContent="正在同步，请稍后再试。";return}
   let text;
   try{text=copyText(items,review)}catch(e){
    feedback.textContent=e.message==="记录过长"?"记录较长，请按天复制。":"本机记录已变化或无法读取，请先刷新。";
    return;
   }
   action.disabled=true;
   box.replaceChildren(action,feedback);
   try{
    await navigator.clipboard.writeText(text);
    feedback.textContent=review?"已复制，请粘贴给助手核对差异。":"已复制 "+items.length+" 条。请发给助手补交，提交成功后点刷新。";
   }catch{
    const field=make("textarea");
    field.value=text;field.readOnly=true;field.rows=4;
    field.setAttribute("aria-label","手动复制训练记录");
    box.append(field);field.focus();field.select();
    feedback.textContent="浏览器未允许自动复制，请长按选中的文字复制，再发给助手。";
   }finally{action.disabled=false}
  },"calAction");
  box.append(action,feedback);
  return box;
 }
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
  const legend=make("div",null,"calLegend");
  for(const [source,label] of [["cloud","已提交"],["both","本机已同步"],["pending","本机待交"],["review","待核对"]]){
   const tag=make("span",label);tag.dataset.source=source;legend.append(tag);
  }
  const grid=make("div",null,"calGrid");
  grid.setAttribute("role","group");grid.setAttribute("aria-label","选择日期");
  week.forEach(d=>grid.append(make("span",d,"weekday")));
  for(let i=0;i<info.start;i++)grid.append(make("span"));
  for(let i=1;i<=info.days;i++){
   const date=month+"-"+pad(i), sessions=data.get(date)||[];
   const types=new Set(sessions.map(r=>r.kind)),kind=types.size>1?"mixed":sessions[0]?.kind;
   const tag=kind?categories[kind]:"";
   const source=daySource(sessions);
   const cell=button(null,date+" "+(tag?tag+" "+sourceNames[source]:"暂无记录"),()=>{
    go(date);
    body.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
   },"calDay");
   cell.dataset.date=date;
   if(kind){cell.dataset.kind=kind;cell.dataset.source=source}
   cell.setAttribute("aria-pressed",String(date===selected));
   if(date===now)cell.setAttribute("aria-current","date");
   cell.append(make("span",i),make("small",tag));
   grid.append(cell);
  }
  const tools=make("div",null,"calTools");
  tools.append(button("今天","跳到今天",()=>go(today())));
  const outstanding=[...data].filter(([,records])=>records.some(r=>r.source==="pending")).map(([d])=>d).sort();
  if(outstanding.length)tools.append(button("找待交","跳到下一个待交日期",()=>go(outstanding.find(d=>d>selected)||outstanding[0])));
  if(latest)tools.append(button("最近打卡","跳到最近一次打卡",()=>go(latest)));
  const detail=make("section",null,"calDetail");
  detail.setAttribute("aria-live","polite");
  const date=new Date(selected);
  detail.append(make("h3",(date.getUTCMonth()+1)+"月"+date.getUTCDate()+"日 · 周"+week[(date.getUTCDay()+6)%7]));
  const sessions=data.get(selected)||[];
  if(!sessions.length)detail.append(make("p",verified?"当天暂无训练记录。":"当天暂无可显示记录，云端尚未核对。"));
  const pending=pendingItems(data,selected);
  if(pending.length)detail.append(copyControl("复制当天待交记录给助手（"+pending.length+" 条）",pending));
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
   const badge=make("small",sourceNames[r.source],"calBadge");
   badge.dataset.source=r.source;
   article.append(badge,title);
   if(r.source==="review"){
    article.append(make("p","与已提交的同课记录不同，统计以云端为准。请核对后再决定是否补交。"));
    article.append(copyControl("复制本机记录给助手核对",[r.local],true));
   }
   if(r.source==="unknown")article.append(make("p","暂时无法确认是否已提交，联网刷新后可复制补交。"));
   if(r.exercises.length)article.append(make("p",r.exercises.length+" 个动作 · "+r.rounds+" 组"+(r.partial?" · 另有 "+r.partial+" 组仅记录单侧":"")));
   for(const e of r.exercises){
    const row=make("div",null,"calExercise");
    row.append(make("span",e.name),make("span",exerciseText(e)));
    if(e.replaces)row.append(make("small","替换了"+e.replaces));
    article.append(row);
   }
   detail.append(article);
  }
  const hint=make("p","仅统计已勾选的组，左右齐全算一组。复制不含身体反馈、感受或备注。复制后请发给助手，成功提交后再刷新。","calHint");
  body.replaceChildren(nav,metrics,legend,grid,tools,detail);
  const monthItems=pendingItems(data,month);
  if(monthItems.length>pending.length)body.append(copyControl("复制本月全部待交记录（"+monthItems.length+" 条）",monthItems));
  body.append(hint);
 }
 return async function refresh(loadDays){
  const request=++generation;
  sync.disabled=true;message.textContent="正在读取 GitHub 打卡…";
  try{
   const fresh=await loadDays();
   if(request!==generation)return;
   data=fresh.days;verified=fresh.verified;
   const dates=[...data.keys()].sort();
   const recent=dates.at(-1)||"";
   if(!loaded || (recent && recent>latest))selected=recent||today();
   loaded=true;latest=recent;
   render();
   const count=[...data.values()].flat().filter(r=>r.source==="pending").length;
   message.textContent=(verified?"已核对 GitHub · "+dates.length+" 天有记录 · "+count+" 条待交。":"未连上 GitHub，显示本机和上次读取的记录，提交状态待核对。")+fresh.notice;
  }catch{
   if(request!==generation)return;
   message.textContent=loaded?"刷新失败，保留上次结果。请稍后再试。":"未能读取 GitHub，请稍后刷新。本机记录仍可查看。";
  }finally{
   if(request===generation)sync.disabled=false;
  }
 };
}
