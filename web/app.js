import {createCalendar,buildCalendar} from "./calendar.js?v=2.7.1";
import {optionsFor,resolveChoices} from "./alternatives.js?v=2.6.2";
import {appendCoach} from "./progression.js?v=2.6.2";
import {appendVideos,stopVideos} from "./exercise-videos.js?v=2.5.8";
const $=id=>document.getElementById(id);
const API="https://api.github.com/repos/99881/personal-fitness", plans={A:"A-lower-body.md",B:"B-core-upper-body.md",C:"C-office.md",G:"2026-12-16-gym-upper.md"};

// One active seven-day plan. All historic keys resolve to frozen definitions.
const gymGroups=[1,2,3,4,5].map(n=>"D"+n);
const weekGroups=[1,2,3,4,5,6,7].map(n=>"D"+n);
const legacyGroups=[...weekGroups,"D8"];
// A one-off, date-locked replacement. Keep the permanent D5 definition and key intact.
const specialDate="2027-01-01",specialGroup="D5home20270101";
plans[specialGroup]="home-2027-01-01.md";
const activeGroup=g=>weekGroups.includes(g)||g===specialGroup;
for(const g of legacyGroups){
 const n=g.slice(1),path=(n==="6"||n==="7"?"day":"gym")+n+".md";
 if(g!=="D8")plans[g]=path;
 plans[g+"v17"]=path;plans[g+"v18"]=path;if(g!=="D8")plans[g+"v19"]=path;if(g==="D2"||g==="D3"||g==="D5")plans[g+"v20"]=path;if(g==="D2"||g==="D5")plans[g+"v22"]=path;if(g==="D1"||g==="D4"||g==="D6")plans[g+"v23"]=path;if(g==="D2")plans[g+"v251"]=path;if(g==="D3")plans[g+"v253"]=path;if(["D1","D2","D4","D5"].includes(g))plans[g+"v254"]=path;if(g==="D3"){plans[g+"v255"]=path;plans[g+"v256"]=path;plans[g+"v257"]=path;}
}
for(const n of [1,2,3,4,5,8])plans["D"+n+"prev"]=(n===2||n===5?"lower":"day")+n+".md";
for(const n of [2,5])plans["D"+n+"old"]="day"+n+".md";
// V2.5.10 used three different storage suffixes for the same weekly snapshot.
const previousKeys={D1:"D1v255",D2:"D2v255",D3:"D3v258",D4:"D4v255",D5:"D5v255",D6:"D6v24"};
const previousGroup=g=>g+"v2510";
const archived2510=g=>/^D[1-6]v2510$/.test(g);
for(const g of Object.keys(previousKeys))plans[previousGroup(g)]=plans[g];
const isArchive=g=>!activeGroup(g)&&g!=="overview";
const hasPhase=g=>/^D[1-5]v2510$/.test(g)||/^D[1-5]$/.test(g)||/^D[1-5](old|prev|v17|v18)$/.test(g)||/^D[1245]v19$/.test(g)||/^D[235]v20$/.test(g)||/^D[25]v22$/.test(g)||/^D[14]v23$/.test(g)||g==="D2v251"||g==="D3v253"||g==="D3v255"||g==="D3v256"||g==="D3v257"||/^D[1245]v254$/.test(g)||g==="D6v18";
// Stage selection was removed. Only an explicitly opened saved record can use its original stage.
let recordContext=null;
const defaultStage=g=>hasPhase(g)?"4":"3";
function stageFor(g){return hasPhase(g)&&recordContext?.group===g&&recordContext.date===$("day").value?recordContext.stage:defaultStage(g)}
const archive257=g=>g==="D3v257";
const archive256=g=>g==="D3v256";
const archive255=g=>g==="D3v255";
const archive18=g=>/v18$/.test(g);const archive19=g=>/v19$/.test(g);const archive20=g=>/v20$/.test(g);const archive22=g=>/v22$/.test(g);const archive23=g=>/^D[146]v23$/.test(g);const archive251=g=>g==="D2v251";const archive253=g=>g==="D3v253";const archive254=g=>/^D[1245]v254$/.test(g);const revised255=g=>["D1","D2","D4","D5"].includes(g);
const groupLabels={D1:"周一 · 胸部优先",D2:"周二 · 下肢 A",D3:"周三 · 核心专项",D4:"周四 · 背肩优先",D5:"周五 · 下肢 B",D6:"周六 · 居家二选一",D7:"周日 · 完全休息"};
function selectGroup(g,stage=null){
 const s=$("group"),temp=s.querySelector("option[data-archive]");
 const temporary=s.querySelector("option[data-temp]");
 if($("day").value===specialDate){
  if(!temporary){const opt=make("option","1月1日 · 临时居家臀腿");opt.value=specialGroup;opt.dataset.temp="1";s.append(opt)}
 }else{
  if(temporary)temporary.remove();
  if(g===specialGroup)g=defaultGroup()
 }
 if(temp&&temp.value!==g)temp.remove();
 if(!Array.from(s.options).some(o=>o.value===g)){
  const opt=make("option",g==="D8v18"?"首次下肢试练":"历史计划 · "+g);opt.value=g;opt.dataset.archive="1";s.append(opt)
 }
 s.value=g;
 recordContext=hasPhase(g)&&["3","4"].includes(stage)?{date:$("day").value,group:g,stage}:null;
}
const pictures={
 "腹部卷曲主项（双向机／绳索择一）":["dual-abdominal-crunch.svg"],
 "轻量腹部卷曲主项（择一）":["dual-abdominal-crunch.svg"],
 "简化死虫式（脚跟点地）":["dead-bug-heel-tap.svg"],
 "坐姿双向卷腹机":["dual-abdominal-crunch.svg"],
 "轻量双向卷腹机":["dual-abdominal-crunch.svg"],
 "垫上屈膝反向卷腹":["core-floor-reverse.png"],
 "俄罗斯转体（双脚落地）":["russian-twist-feet-down.svg"],
 "轻量绳索卷腹":["seated-crunch-0.jpg","seated-crunch-1.jpg"],
 "轻徒手反向卷腹":["core-floor-reverse.png"],
 "坐姿绳索负重卷腹":["seated-crunch-0.jpg","seated-crunch-1.jpg"],
 "双杠肘撑举膝":["core-vkr.png"],
 "平凳反向卷腹":["core-bench-reverse.png"],
 "绳索斜向下拉（高到低伐木式）":["standing-woodchop-0.jpg","standing-woodchop-1.jpg"],
 "腹部轻伸展（低幅俯卧）":["core-gentle-ab.png"],
 "站姿髋屈肌伸展":["core-hip-flexor.png"],
 "站姿侧腰伸展":["core-side-stretch.png"],
 "自重深蹲":["squat-0.jpg","squat-1.jpg"],
 "单腿臀桥（双腿可替代）":["home-single-bridge.svg"],
 "自重髋铰链":["home-hip-hinge.svg"],
 "扶椅分腿蹲":["home-chair-split.svg"],
 "仰卧反向卷腹":["reverse-crunch-0.jpg","reverse-crunch-1.jpg"],
 "平板支撑":["plank-hold.jpg"],
 "器械夹胸":["pec-deck-0.jpg","pec-deck-1.jpg"],
 "器械侧平举":["machine-lateral-raise.svg"],
 "史密斯臀推":["smith-hip-thrust.svg"],
 "器械提踵（腿举机或史密斯）":["legpress-calf-0.jpg","legpress-calf-1.jpg"],
 "史密斯架平地站姿提踵":["smith-calf-floor.svg"],
 "坐姿髋外展（外扩）":["hip-abductor-0.jpg","hip-abductor-1.jpg"],
 "坐姿髋内收（内夹）":["hip-adductor-0.jpg","hip-adductor-1.jpg"],
 "史密斯罗马尼亚硬拉":["smith-rdl.svg"],
 "坐姿绳索卷腹":["seated-crunch-0.jpg","seated-crunch-1.jpg"],
 "低位绳索抗侧屈保持":["cable-anti-side.svg"],
 "低位绳索单臂侧平举":["low-raise.svg"],
 "高位绳索直臂下压":["high-press.svg"],
 "器械臀推":["hip-drive.svg"],
 "坐姿髋外展":["hip-out.svg"],
 "坐姿推胸": [
  "form-0-0.jpg",
  "form-0-1.jpg"
 ],
 "坐姿划船": [
  "form-1-0.jpg",
  "gym-upper-3.jpg"
 ],
 "高位下拉": [
  "form-2-0.jpg",
  "gym-upper-2.jpg"
 ],
 "侧平举": [
  "form-3-0.jpg",
  "gym-upper-5.jpg"
 ],
 "绳索弯举": [
  "form-4-0.jpg",
  "form-4-1.jpg"
 ],
 "绳索下压": [
  "form-5-0.jpg",
  "form-5-1.jpg"
 ],
 "腿举": [
  "form-6-0.jpg",
  "form-6-1.jpg"
 ],
 "坐姿腿弯举": [
  "form-7-0.jpg",
  "form-7-1.jpg"
 ],
 "坐姿提踵": [
  "form-8-0.jpg",
  "form-8-1.jpg"
 ],
 "坐姿肩推": [
  "form-10-0.jpg",
  "form-10-1.jpg"
 ],
 "反向飞鸟": [
  "form-11-0.jpg",
  "form-11-1.jpg"
 ],
 "侧桥": [
  "form-12-0.jpg",
  "form-12-1.jpg"
 ],
 "腿伸展": [
  "form-13-0.jpg",
  "form-13-1.jpg"
 ],
 "轻量腿举": [
  "form-6-0.jpg",
  "form-6-1.jpg"
 ],
 "双腿臀桥": [
  "bridge-0.jpg",
  "bridge-1.jpg"
 ],
 "死虫式": [
  "dead-form.svg"
 ],
 "简化死虫式": [
  "arms-form.svg"
 ],
 "鸟狗式": [
  "bird-form.svg"
 ],
 "扶架分腿蹲": [
  "split-form.svg"
 ],
 "扶架单腿站": [
  "balance-form.svg"
 ],
 "扶墙站姿提踵": [
  "calf-form.svg"
 ],
 "墙面滑手": [
  "wall-form.svg"
 ],
 "小幅左右并步": [
  "step-form.svg"
 ],
 "原地低抬腿走": [
  "march-form.svg"
 ],
 "坐姿踝泵": [
  "ankle-form.svg"
 ],
 "坐姿髋旋转": [
  "hip-form.svg"
 ],
 "坐姿胸椎转动": [
  "twist-form.svg"
 ],
 "坐姿Pallof抗旋转": [
  "press-form.svg"
 ]
};
function picturesFor(name){
 return (pictures[name]||[]).map(file=>"../assets/exercises/"+file);
}
function warmup(host,group,valid){
 if(!/^D[1-6]$/.test(group)&&group!==specialGroup)return;
 const names=group===specialGroup?["坐姿踝泵","原地低抬腿走"]:{D1:["墙面滑手","坐姿推胸"],D2:["坐姿踝泵","腿举"],D3:["坐姿胸椎转动","坐姿绳索卷腹"],D4:["墙面滑手","高位下拉"],D5:["坐姿踝泵","轻量腿举","史密斯罗马尼亚硬拉"],D6:["坐姿踝泵","原地低抬腿走"],D7:["坐姿胸椎转动","墙面滑手"],D8:["坐姿踝泵","腿举"]}[group];
 const box=make("details",null,"card");
 box.append(make("summary",group==="D7"?"可选活动示范":"热身示范 · 轻松试做，不计正式组"));
 box.ontoggle=()=>{
  if(!box.open||box.children.length>1)return;
  for(const name of names){
   const h=make("div",null,"images");
   box.append(make("p",name),h);
   picturesFor(name).forEach(u=>image(u,h,0,valid,name));appendVideos(box,name)
  }
 };
 host.append(box)
}
const isOptionalRole=role=>role==="可选核心"||role==="可选加练";
function daily(md,g,preview,recordStage=null){
 const stage=Number(recordStage??(preview&&!isArchive(g)?defaultStage(g):stageFor(g))), exercises=[];
 for(const line of md.split("\n")){
   if(!/^\|\d+\|/.test(line))continue;
   const a=line.split("|").slice(1,-1);
   const sets=+a[stage];
   if(!preview&&!sets)continue;
   const unit=a[2].endsWith("秒")?"秒":"次";
   exercises.push({name:a[1],equipment:a[13]||"",loadHint:a[12]||"",minRir:Number(a[10])||null,advance:a[11]&&a[11]!=="—"?a[11]:"",target:(isOptionalRole(a[8])?"可选 · ":"")+a[2]+(preview?(isArchive(g)?" · 适应期 "+a[3]+" 组 / 稳定期 "+a[4]+" 组":" · "+sets+" 组"):" × "+sets+" 组"),sets,unit,low:+a[2].match(/\d+/)[0],tip:a[7],rest:a[5]+"秒",role:a[8]||"",optional:isOptionalRole(a[8]),alternative:a[8]==="二选一核心",muscle:a[9]||"",weighted:a[6]==="是",bilateral:a[2].includes("每侧"),images:picturesFor(a[1])});
 }
 return {title:md.split("\n")[0].slice(2),group:g,exercises};
}
let token="", plan=null, rows=[], run=0, dirty=false, busy=false, editRevision=0, timers=[], urls=[];
function status(s){
 const el=$("status");el.textContent=s;
 if(s)el.scrollIntoView({block:"nearest"});
}
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function decode(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)))}
async function gh(path,opt={}){if(opt.method&&opt.method!=="GET"&&!token)throw Error("写入需要授权");const r=await fetch(API+path,{signal:AbortSignal.timeout(15000),...opt,cache:"no-store",headers:{Accept:"application/vnd.github+json",...(token?{Authorization:"Bearer "+token}:{}),...(opt.body?{"Content-Type":"application/json"}:{})}});if(!r.ok){const hint=r.status===401?"当前授权无效，可清除授权后复制给助手补交":r.status===403||r.status===429?"请求受限或权限不足，可先保存到本机并复制给助手补交":"请求未完成，请检查网络；本机记录保留";throw Error("GitHub 请求失败："+r.status+"；"+hint)}return r.json()}
const bundles=new Map();
function bundle(archive=false){
 const file=archive===true?"plan-history.json":archive?"plan-history"+archive+".json":"plan-snapshot.json";
 if(!bundles.has(file))bundles.set(file,fetch("./"+file+"?v=2.6.2",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("计划未能加载，请刷新重试");return r.json()}).catch(e=>{bundles.delete(file);throw e}));
 return bundles.get(file);
}
async function readPlan(p,g){
 const archive=isArchive(g);
 const revision=archived2510(g)?2510:Number(g.match(/v(18|19|20|22|23|251|253|254|255|256|257)$/)?.[1])||archive;
 const f=(await bundle(revision))[p];
 if(!f)throw Error("未找到计划");
 return {...f,source:archive?"历史记录计划":g===specialGroup?"2027-01-01 临时居家计划":"V2.7.1 训练安排"};
}
async function readText(p){const f=await gh("/contents/"+p.split("/").map(encodeURIComponent).join("/")+"?ref=main");return {text:decode(f.content),sha:f.sha}}
function category(e){return make("p",e.role+" · "+e.muscle,"category"+(e.role==="独立核心"||e.optional?" core":""))}
function appendProgression(card,e){
 if(e.equipment)card.append(make("p","器械 · "+e.equipment,"muscle"));
 if(e.loadHint)card.append(make("p",(e.weighted?"选重 · ":"难度 · ")+e.loadHint,"loadHint"));
 if(e.minRir)card.append(make("p","连续两次各组到上限，末组 RIR ≥ "+e.minRir+"，动作稳定且次晨恢复正常，再考虑加最小档。","notice"));
 if(e.advance)card.append(make("p",e.advance,"notice"));
}
function showGuide(md){
 const host=$("guide");host.replaceChildren();
 const lead=md.split("|")[0].split("\n").slice(1).map(s=>s.trim()).filter(Boolean);
 if(lead.length){const time=lead[1]?.split("｜")[0];host.append(make("p",(time?time+" · ":"")+lead[0]))}
 if(lead.length>1){const more=make("details");more.append(make("summary","用时、热身与注意事项"));for(const v of lead.slice(1))more.append(make("p",v));host.append(more)}
}
function parse(md,g,preview=false,recordStage=null){if(g.startsWith("D"))return daily(md,g,preview,recordStage);const title=md.split("\n")[0].replace(/^#\s*/,""),parts=md.split(/^###\s+\d+\.\s+/m).slice(1),exercises=[];for(const line of md.split("\n")){if(!line.startsWith("|"))continue;const a=line.split("|").slice(1,-1).map(s=>s.trim());let name,target,tip,rest;if(g==="C"){if(a.length!==3||a[0]==="动作"||/^[-: ]+$/.test(a[0]))continue;[name,target,tip]=a;rest="60秒"}else{if(!/^\d+$/.test(a[0]))continue;[,name,target]=a;tip=["A","G"].includes(g)?a[4]:a[3];rest=["A","G"].includes(g)?a[3]:"60秒"}const m=target.match(/(\d+)(?:[～–-](\d+))?\s*(秒|分钟|次)/);if(!m)throw Error("无法解析："+name);const unit=m[3]==="次"?"次":"秒",low=Number(m[1])*(m[3]==="分钟"?60:1);let sets=Number(target.match(/[×x]\s*(\d+)\s*组/)?.[1]||1);if(g==="C"&&unit==="秒"&&!target.includes("组"))sets=Number(target.match(/[×x]\s*(\d+)/)?.[1]||1);const images=[...(parts[exercises.length]||"").matchAll(/<img\s+src="([^"]+)"/g)].map(x=>x[1]).filter(x=>x.startsWith("../assets/exercises/")||x.startsWith("https://"));exercises.push({name,target,tip,rest,unit,low,sets,bilateral:/每[腿侧]/.test(target),weighted:g==="G",images})}if(!exercises.length)throw Error("训练计划未识别");return{title,group:g,exercises}}
function clear(){stopVideos();timers.forEach(clearInterval);timers=[];urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
function progress(){
 if(rows.some(r=>r.e.alternative)){
  const a=rows.filter(r=>!r.e.alternative).flatMap(r=>r.sets),b=rows.filter(r=>r.e.alternative).flatMap(r=>r.sets);
  const ad=a.filter(s=>s.done).length,bd=b.filter(s=>s.done).length;
  $("progress").max=100;$("progress").value=Math.max(a.length?ad/a.length:0,b.length?bd/b.length:0)*100;
  $("count").textContent="A恢复 "+ad+"/"+a.length+" · B核心 "+bd+"/"+b.length;return
 }
 const all=rows.filter(r=>!r.e.optional).flatMap(r=>r.sets),extra=rows.filter(r=>r.e.optional).flatMap(r=>r.sets);$("progress").max=all.length||1;$("progress").value=all.filter(s=>s.done).length;$("count").textContent=$("progress").value+"/"+all.length+(rows.some(r=>r.e.bilateral)?" 条已记录（左右分开）":" 组已记录")+(extra.length?" · 可选 "+extra.filter(s=>s.done).length+"/"+extra.length:"")}
function timer(host,seconds,label){const row=make("div",null,"row"),out=make("span",null,"timer"),start=make("button",label,"secondary"),stop=make("button","停止","secondary");let id;const show=n=>out.textContent=Math.floor(n/60)+":"+String(n%60).padStart(2,"0");show(seconds);start.onclick=()=>{clearInterval(id);const end=Date.now()+seconds*1000;show(seconds);id=setInterval(()=>{const n=Math.max(0,Math.ceil((end-Date.now())/1000));show(n);if(!n){clearInterval(id);out.textContent="完成"}},200);timers.push(id)};stop.onclick=()=>{clearInterval(id);show(seconds)};row.append(out,start,stop);host.append(row)}
function image(u,host,epoch,valid=()=>epoch===run,name="动作"){if(!valid())return;const im=make("img");im.alt=name+"示范 "+(host.children.length+1);im.loading="lazy";im.referrerPolicy="no-referrer";let fallback="";if(u.startsWith("../assets/exercises/")){const n=u.split("/").pop();if(!/^[\w.-]+\.(jpg|png|svg)$/.test(n))return;im.src="./assets/exercises/"+encodeURIComponent(n);fallback="https://raw.githubusercontent.com/99881/personal-fitness/main/assets/exercises/"+encodeURIComponent(n)}else if(u.startsWith("https://"))im.src=u;else return;im.onerror=()=>{if(fallback){const next=fallback;fallback="";im.src=next;return}const link=make("a","图片暂不可用，查看原始图片");link.href=u.startsWith("../")?"https://github.com/99881/personal-fitness/blob/main/"+u.slice(3):u;link.target="_blank";link.rel="noopener noreferrer";(im.closest("a")||im).replaceWith(link)};if(pictures[name]){
 const link=make("a");link.href=im.src;link.target="_blank";link.rel="noopener noreferrer";link.title="查看大图";
 link.append(im);host.append(link);
 if(u.endsWith(".svg"))host.classList.add("wide-image");
 }else host.append(im)}
// Only the current Tuesday guide uses four labelled, mobile-readable sections.
function appendTips(host,e,group){
 const parts=(revised255(group)||group==="D3"||archived2510(group)||archive257(group)||archive256(group)||archive255(group)||archive251(group)||archive254(group))?e.tip.split("｜"):[];
 if(parts.length!==4||!parts.every((part,i)=>part.startsWith(["准备：","动作：","发力：","常见错误："][i]))){host.append(make("p",e.tip));return}
 for(const part of parts){
  const sep=part.indexOf("："),p=make("p",null,"action-tip");
  p.append(make("strong",part.slice(0,sep+1)),document.createTextNode(part.slice(sep+1)));
  host.append(p)
 }
}
// Wednesday warmup/cooldown are authored in the same plan, but only numeric rows are formal sets.
function appendCoreAlternative(host,name,valid){
 if(!["腹部卷曲主项（双向机／绳索择一）","轻量腹部卷曲主项（择一）"].includes(name))return;
 const box=make("details",null,"demo"),photos=make("div",null,"images");
 box.append(make("summary","备用：坐姿绳索卷腹（与双向机二选一）"),make("p","使用稳固长凳背对高滑轮、绳端固定肩旁，呼气让肋骨向骨盆卷曲，不牵颈。两种版本共用本项组数，备注实际版本与机型，换机不比较重量。"));
 picturesFor("坐姿绳索卷腹").forEach(u=>image(u,photos,0,valid,"坐姿绳索卷腹"));
 box.append(photos);host.append(box)
}
function coreStage(host,md,kind,valid){
 const data=md.split("\n").filter(line=>new RegExp("^\\|"+kind+"[1-9]\\d*\\|").test(line)).map(line=>line.split("|").slice(1,-1));
 if(!data.length)return;
 const warm=kind==="热身",box=make("section",null,"card coreStage");
 box.append(make("h3",warm?"① 热身激活 · 8–10分钟":"③ 放松拉伸 · 5–10分钟"),make("p",warm?"轻松激活，不计正式组；以下动作无需打卡。":"仅舒缓牵拉，疼痛停止，不计正式组。","notice"));
 for(const a of data){
  const item=make("section",null,"phaseExercise");
  item.append(make("h3",a[1]),make("div",a[2]+" × "+(a[3]===a[4]?a[3]:a[3]+"–"+a[4])+" 组","target"));
  if(a[13])item.append(make("p","器械 · "+a[13],"muscle"));
  appendTips(item,{tip:a[7]},"D3");
  appendVideos(item,a[1]);
  const photos=make("div",null,"images");picturesFor(a[1]).forEach(u=>image(u,photos,0,valid,a[1]));photos.querySelectorAll("img").forEach(im=>im.loading="eager");if(photos.children.length===1)photos.classList.add("wide-image");item.append(photos);appendCoreAlternative(item,a[1],valid);box.append(item)
 }
 host.append(box)
}
function coreFormalHeader(host,exercises){
 const divider=make("section",null,"card coreFormal");
 const rounds=exercises.reduce((sum,e)=>sum+e.sets,0);
 const slots=exercises.reduce((sum,e)=>sum+e.sets*(e.bilateral?2:1),0);
 divider.append(make("h3","② 正式核心训练"),make("p",rounds+"组（左右分开"+slots+"条），双侧完成算1组。卷腹双向机或绳索择一，热身和放松不计进度。"));
 host.append(divider);
}
// Four revised upper/lower days: add visible stage headers, never add checkboxes to warmup/cooldown.
function revisedStage(host,group,kind){
 const lower=["D2","D5"].includes(group), totals={D1:18,D2:17,D4:19,D5:16};
 const box=make("section",null,"card");
 if(kind==="warm"){
  const names={D1:"墙面滑手、轻量推胸1–2组",D2:"坐姿踝泵、腿举轻重量2组",D4:"墙面滑手、轻量下拉1–2组",D5:"坐姿踝泵、轻量腿举、史密斯硬拉空杆/轻载1–2组"};
  box.append(make("h3","① 热身激活 · "+(lower?"8–10":"7–10")+"分钟"),make("p",names[group]+"；轻松试做，不计正式组。"));
 }else if(kind==="formal"){
  box.append(make("h3","② 正式训练 · 常规"+totals[group]+"组"),make("p","按顺序训练；可选加练不计正式进度。首周/恢复不足可减组，不压缩主项休息。"));
 }else{
  box.append(make("h3","③ 放松 · 约5分钟"),make("p","轻松走动、自然呼吸，"+(lower?"臀腿":"胸背肩")+"舒适范围轻柔放松，不强拉、有痛停止。训练实际量及重量按组记录；放松不计正式组。"));
 }
 host.append(box);
}
const weightLabels={kg:"kg",lb:"lb",level:"档",unknown:"未标"};
const unitNames={kg:"公斤 (kg)",lb:"磅 (lb)",level:"档位",unknown:"单位未知"};
const validWeight=value=>value===null||Number.isFinite(value)&&value>=0&&value<=1000;
function exportWeight(value,unit){
 if(value===null||unit==="kg")return {weightKg:value};
 return {weightValue:value,weightUnit:unit};
}
// Keep the positional values array unchanged. Older clients reject unit-aware
// signatures instead of interpreting machine levels or pounds as kilograms.
function savedUnits(entry,sig,exercises){
 const units=entry.weightUnits;
 if(units===undefined&&entry.signature===sig)return exercises.map(e=>e.weighted?"kg":null);
 if(entry.signature!=="units:"+sig||!Array.isArray(units)||units.length!==exercises.length||
    exercises.some((e,i)=>e.weighted?typeof units[i]!=="string"||!Object.hasOwn(unitNames,units[i]):units[i]!==null))
  throw Error("动作版本或组次不匹配，或负重单位无效，请检查原记录");
 return units;
}
function addWeightPicker(card,e){
 const label=make("label","负重单位","weightPicker"),select=make("select",null,"weightUnit");
 select.setAttribute("aria-label",e.name+"负重单位");
 for(const [value,text] of Object.entries(unitNames)){
  const opt=make("option",text);opt.value=value;select.append(opt);
 }
 const inputs=[],hint=make("small","","weightHint");
 label.append(select);card.append(label,hint);
 function sync(){
  const unit=select.value;
  hint.textContent=unit==="unknown"?"照填器械显示的数字，保留原值。":"本动作各组共用，切换单位只改标记，不换算数字。";
  for(const {input,badge,title} of inputs){
   badge.textContent=weightLabels[unit];
   input.setAttribute("aria-label",title+"负重（"+unitNames[unit]+"）");
  }
 }
 select.onchange=sync;
 return {select,inputs,sync};
}

// One alternative replaces one whole exercise for this date. Buttons are not saved fields.
function appendAlternatives(card,group,original,chosen,onChoose){
 const options=optionsFor(group,original);
 if(!options.length)return;
 const box=make("details",null,"alternatives");
 box.append(make("summary",chosen.replaces?"已替换 · 原动作："+original.name:"器械忙？备选方案（"+options.length+"）"));
 box.append(make("p",onChoose?"先换顺序，仍需等待再选一项。仅替换今天，不加组。先选动作再填数据，不熟悉或有痛就跳过。":"今日训练页可切换，按原组数择一完成。换机重新试重，不熟悉或有痛就跳过。"));
 function action(section,label,id){
  if(!onChoose)return;
  const button=make("button",label,"secondary");
  button.type="button";
  button.onclick=()=>onChoose(id,notice);
  section.append(button);
 }
 const notice=make("p",null,"swapError");
 notice.setAttribute("role","alert");
 if(chosen.replaces)action(box,"恢复 "+original.name,null);
 for(const item of options){
  const e=resolveChoices(group,[original],[item.id],picturesFor)[0];
  const section=make("section");
  section.append(make("strong",e.name),make("p",e.target+" · "+e.equipment));
  if(e.warning)section.append(make("p",e.warning,"notice"));
  section.append(make("p",e.tip),make("p",e.loadHint,"loadHint"));
  if(item.id===chosen.id)section.append(make("strong","当前使用"));
  else action(section,"改用 "+item.name,item.id);
  box.append(section);
 }
 box.append(notice);
 card.append(box);
}
function updateCoach(){
 const host=$("guide");
 host.querySelector(".coach")?.remove();
 if(gymGroups.includes(plan.group))appendCoach(host,plan.exercises,make);
}
function changeExercise(index,id,notice){
 const row=rows[index];
 function reject(reason){
  notice.textContent=reason;
  notice.scrollIntoView({block:"nearest"});
 }
 if(locked||busy||$("local").disabled)return reject("当前记录暂不可修改，请稍后再试。");
 if(row.effort.selectedIndex>0||Array.from(row.card.querySelectorAll("input")).some(el=>el.type==="checkbox"?el.checked:el.value!==""||el.validity.badInput))
  return reject("这项已有数据，请先核对。若要换动作，请清空本项重量、实际量和勾选，并将感受改为未记录。其他动作不受影响。");
 const ids=plan.exercises.map(e=>e.replaces?e.id:null);
 ids[index]=id;
 let updated;
 try{updated=resolveChoices(plan.group,plan.originals,ids,picturesFor)}
 catch(error){return reject(error.message)}
 stopVideos();
 plan.exercises[index]=updated[index];
 const next=exerciseRow(index,updated[index],run);
 row.card.replaceWith(next.card);
 rows[index]=next;
 const before=rows[index-1]?.card.querySelector(".nextExercise");
 if(before)before.textContent=nextLabel(updated[index]);
 updateCoach();
 editRevision++;dirty=true;$("draft").hidden=true;$("submit").disabled=false;
 progress();saveLocal();
 next.card.scrollIntoView({block:"start"});
}
function nextLabel(e){return "下一项"+(e.optional?"（可跳过）":"")+" · "+e.name}
function draw(){const epoch=run;rows=[];$("exercises").replaceChildren();if(plan.group==="D3"){coreStage($("exercises"),plan.guideText,"热身",()=>epoch===run);coreFormalHeader($("exercises"),plan.exercises)}else if(revised255(plan.group)){revisedStage($("exercises"),plan.group,"warm");warmup($("exercises"),plan.group,()=>epoch===run);revisedStage($("exercises"),plan.group,"formal")}else warmup($("exercises"),plan.group,()=>epoch===run);for(const [i,e] of plan.exercises.entries()){
 if(plan.group==="D6"&&(i===0||e.alternative&&!plan.exercises[i-1]?.alternative)){
  const divider=make("section",null,"card");divider.append(make("h3",e.alternative?"B · 徒手核心（恢复良好才选）":"A · 默认低冲击恢复（与B二选一）"),make("p",e.alternative?"死虫式、侧桥各2组，共4组（左右8条），不和A叠加；未恢复直接休息。":"仅无明显不适时选择；平路快走可替代原地走与并步，不必完成B。恢复不足直接休息。"));if(!e.alternative)appendVideos(divider,"平路舒适快走");$("exercises").append(divider)
 }
 const row=exerciseRow(i,e,epoch);
 rows.push(row);$("exercises").append(row.card);
}if(plan.group==="D3")coreStage($("exercises"),plan.guideText,"拉伸",()=>epoch===run);else if(revised255(plan.group))revisedStage($("exercises"),plan.group,"cool");progress()}
function exerciseRow(i,e,epoch){
 const card=make("section",null,"card");card.classList.add("exercise");
 const numbered=gymGroups.includes(plan.group);
 card.append(make("h3",numbered?(i+1)+" · "+e.name:e.name));
 if(numbered){
  const next=plan.exercises[i+1];
  if(next)card.append(make("p",nextLabel(next),"category nextExercise"));
 }
 appendAlternatives(card,plan.group,plan.originals[i],e,(id,notice)=>changeExercise(i,id,notice));
 if(e.warning)card.append(make("p",e.warning,"notice"));
 if(numbered||plan.group==="D6")appendProgression(card,e);if(e.role)card.append(make("p",e.muscle,"muscle"));card.append(make("div",e.target,"target"));
if(e.optional)card.append(make("p","可选，不计主计划完成率：恢复良好且主课做完仍有时间才练；否则跳过。","notice"));
if(plan.group==="D5"&&e.name==="史密斯罗马尼亚硬拉")card.append(make("p","须现场教练确认导轨限位和动作；未掌握就略过，技术优先。","notice"));
if(["D2","D5"].includes(plan.group)&&e.name==="史密斯臀推")card.append(make("p","长凳固定、髋褶护垫和安全限位均需教练确认；首次轻载，不靠腰过伸。","notice"));
if(["D2","D5"].includes(plan.group)&&e.name==="腿伸展")card.append(make("p","连续两次腿训及次晨无不适才加入；否则跳过。","notice"));
const demo=make("details",null,"demo"),demoLabel=make("summary");
const current=activeGroup(plan.group);
demo.open=current;
const updateDemoLabel=()=>demoLabel.textContent=(e.images.length?"动作示范图与要点":"动作要点")+(demo.open?"（可收起）":"（展开）");
updateDemoLabel();demo.ontoggle=updateDemoLabel;
demo.append(demoLabel);appendTips(demo,e,plan.group);
const calfChoice=e.name==="器械提踵（腿举机或史密斯）";
if(e.images.length){if(calfChoice)demo.append(make("p","首选：腿举机提踵（确认安全后）","category"));
 const h=make("div",null,"images");e.images.forEach(u=>image(u,h,epoch,undefined,e.name));if(current)h.querySelectorAll("img").forEach(im=>im.loading="eager");if(plan.group==="D3"&&h.children.length===1)h.classList.add("wide-image");demo.append(h)}appendCoreAlternative(demo,e.name,()=>epoch===run);
if(calfChoice){
 demo.append(make("p","备用：史密斯架平地站姿提踵（只做其中一种）","category"));
 const h=make("div",null,"images");picturesFor("史密斯架平地站姿提踵").forEach(u=>image(u,h,epoch,undefined,"史密斯架平地站姿提踵"));if(current)h.querySelectorAll("img").forEach(im=>im.loading="eager");demo.append(h);
}
if(plan.group===specialGroup&&e.name==="单腿臀桥（双腿可替代）"){
 demo.append(make("p","备用：双腿臀桥（仅做其中一种，组数共用）","category"));
 const h=make("div",null,"images");picturesFor("双腿臀桥").forEach(u=>image(u,h,epoch,undefined,"双腿臀桥"));h.querySelectorAll("img").forEach(im=>im.loading="eager");demo.append(h)
}
if(current)appendVideos(card,e.name);card.append(demo);const t=make("div",null,"timers");if(e.unit==="秒")timer(t,e.low,"动作计时");if(e.rest!=="0秒")timer(t,Number(e.rest?.match(/\d+/)?.[0]||60),"组间休息");if(t.children.length)card.append(t);
const picker=e.weighted?addWeightPicker(card,e):null;
const sets=[];for(const side of e.bilateral?["左","右"]:[""]){for(let i=1;i<=e.sets;i++){const s={side,index:i,actual:null,weightValue:null,done:false};sets.push(s);const r=make("div",null,"setrow"),n=make("input"),c=make("input");n.type="number";n.min="1";n.max="3600";n.inputMode="numeric";n.placeholder=String(e.low);n.setAttribute("aria-label",e.name+side+"第"+i+"组实际完成量");c.type="checkbox";c.setAttribute("aria-label",e.name+side+"第"+i+"组已完成");n.oninput=()=>{dirty=true;s.actual=n.value===""?null:Number(n.value);if(!Number.isInteger(s.actual)||s.actual<1||s.actual>3600){c.checked=false;s.done=false}progress()};const warning=make("small","");warning.setAttribute("role","alert");
c.onchange=()=>{dirty=true;warning.textContent="";
if(c.checked&&n.value===""&&!n.validity.badInput){n.value=String(e.low);n.oninput()}
if(c.checked&&(!Number.isInteger(s.actual)||s.actual<1||s.actual>3600||(e.weighted&&(s.badWeight||!validWeight(s.weightValue))))){c.checked=false;warning.textContent=e.weighted?"未勾选，请检查本组负重数值（0–1000）和实际量（1–3600 整数）":"未勾选，请输入 1–3600 的整数"}s.done=c.checked;progress()};r.append(make("span",side+" 第"+i+"组"));if(e.weighted){r.classList.add("weighted");const w=make("input");w.type="number";w.min="0";w.max="1000";w.step="any";w.inputMode="decimal";w.placeholder="选填";const badge=make("span");
picker.inputs.push({input:w,badge,title:e.name+side+"第"+i+"组"});
w.oninput=()=>{dirty=true;s.weightValue=w.value===""?null:Number(w.value);s.badWeight=w.validity.badInput;if(s.badWeight||!validWeight(s.weightValue)){c.checked=false;s.done=false}progress()};r.append(w,badge)}r.append(n,make("span",e.unit),c);card.append(r,warning)}}picker?.sync();const effort=make("select");for(const v of ["未记录","轻松","适中","吃力","接近力竭","出现不适","无此器械"]){const o=make("option",v);effort.append(o)}effort.onchange=()=>dirty=true;const l=make("label","训练感受");l.append(effort);const felt=make("details",null,"felt");felt.append(make("summary","感受（选填）"),l);card.append(felt);
 return {e,sets,effort,picker,card};
}
async function load(){const epoch=++run;clear();plan=null;rows=[];$("local").disabled=true;$("draft").hidden=true;$("exercises").replaceChildren();$("submit").disabled=true;progress();const g=$("group").value;try{if(g===specialGroup&&$("day").value!==specialDate)throw Error("此临时计划仅适用于2027-01-01");$("guide").textContent="";if(g==="R")plan={group:g,title:"休息 / 其他运动",exercises:[]};else{const f=await readPlan("plans/"+plans[g],g);if(epoch!==run)return;plan=parse(f.text,g);if(g==="D3")plan.guideText=f.text;if(g.startsWith("D"))showGuide(f.text);plan.sha=f.sha;plan.source=f.source}if(epoch!==run)return;$("version").textContent=plan.title;$("chosenDate").textContent=$("day").value;$("archiveNotice").hidden=!isArchive(g)&&!recordContext;$("archiveText").textContent=recordContext?"正在打开原"+(stageFor(g)==="3"?"入门":"常规")+"记录，组次按保存时的定义读取。":"正在打开历史计划，原有记录继续使用当时的定义。";$("metrics").hidden=plan.exercises.length===0;$("feedbackPanel").open=false;plan.originals=plan.exercises.slice();draw();restore();updateCoach();showPriorDay();$("local").disabled=false;$("submit").disabled=false;status("")}catch(e){if(epoch===run)status(e.message)}}
const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
function defaultGroup(){if($("day").value===specialDate)return specialGroup;const w=new Date($("day").value+"T00:00:00Z").getUTCDay();return "D"+(w||7)}
$("day").value=today();selectGroup(defaultGroup());
for(const name of ["膝盖","脚踝","大腿前侧","大腿后侧","小腿","臀部","颈部"]){const l=make("label",name),s=make("select");s.dataset.name=name;for(const v of ["未记录","正常","轻微酸胀","明显疲劳","不适","疼痛","接近抽筋"])s.append(make("option",v));s.onchange=()=>dirty=true;l.append(s);$("feedback").append(l)}
$("note").oninput=()=>dirty=true;
$("login").onsubmit=async e=>{e.preventDefault();token=$("token").value.trim();$("token").value="";try{const r=await gh("");if(!r.permissions?.push)throw Error("此令牌没有仓库写入权限，请检查授权");$("connection").textContent="已授权直接提交";$("auth").open=false;status("已授权；提交前请确认记录公开。")}catch(e){token="";status(e.message)}};
$("logout").onclick=()=>{token="";$("connection").textContent="公开浏览 · GitHub 登录提交";status("已清除令牌，仍可正常查看及打卡")};
$("group").onchange=()=>{if(dirty&&!confirm("切换将清空当前动作记录，继续？")){selectGroup(plan?.group||defaultGroup());return}dirty=false;selectGroup($("group").value);load()};
let currentDate=$("day").value;
$("day").onchange=()=>{
 if(!$("day").value||dirty&&!confirm("存在未保存内容，仍要切换日期？")){$("day").value=currentDate;return}
 currentDate=$("day").value;dirty=false;selectGroup(defaultGroup());load()
};
const prefix="fitness:v2:";
// Never restore older set arrays into the changed weekday exercises.
const priorKeys={D2old:"D2",D5old:"D5",D2prev:"D2machine",D5prev:"D5machine",D1prev:"D1",D3prev:"D3",D4prev:"D4",D8prev:"D8"};
for(const g of legacyGroups){priorKeys[g+"v17"]=(gymGroups.includes(g)||g==="D8")?g+"gym17":g;priorKeys[g+"v18"]=g+"v18"}
const changedGroups=["D2","D3","D5"];
for(const g of changedGroups)priorKeys[g+"v19"]=g+"v19";
const hipUpdates=["D2","D5"];
for(const g of hipUpdates){priorKeys[g+"v20"]=g+"v20";priorKeys[g+"v22"]=g+"v22";}
priorKeys["D3v20"]="D3v20";
priorKeys["D1v19"]="D1v19";priorKeys["D4v19"]="D4v19";

for(const g of ["D1","D4"])priorKeys[g+"v23"]=g+"v23";
priorKeys["D6v23"]="D6v19";
// The old Tuesday v23 array contains calf raises; do not restore into the new hip-thrust row.
priorKeys["D2v251"]="D2v23";
// Keep the former Wednesday Pallof/side hold definitions in the frozen V2.5.3 snapshot.
priorKeys["D3v253"]="D3v23";
// Freeze V2.5.4 exercise order and set counts for four revised days. The other three retain their keys.
Object.assign(priorKeys,{D1v254:"D1v24",D2v254:"D2v252",D4v254:"D4v24",D5v254:"D5v23"});
priorKeys["D3v255"]="D3v254";
priorKeys["D3v256"]="D3v256";
priorKeys["D3v257"]="D3v257";
for(const [g,key] of Object.entries(previousKeys))priorKeys[previousGroup(g)]=key;
const currentKeys={D7:"D7v19"};
for(const g of Object.keys(previousKeys))currentKeys[g]=g+"v260";
const storageGroup=g=>priorKeys[g]||currentKeys[g]||g;
const keyToGroup=new Map(Object.entries({...priorKeys,...currentKeys}).map(([group,key])=>[key,group]));
const displayGroup=key=>keyToGroup.get(key)||key;
const localKey=()=>prefix+[$("day").value,storageGroup(plan.group),stageFor(plan.group)].join(":");
const fields=()=>Array.from(document.querySelectorAll("#exercises input,#exercises select:not(.weightUnit),#feedback select,#note"));
const signature=()=>JSON.stringify(rows.map(r=>[r.e.name,r.e.target,r.sets.length,r.e.weighted]));
let locked=false;
function saveLocal(){
 if(locked){status($("saved").textContent);return}if(!plan||$("local").disabled)return;
 try{
  const values=fields().map(el=>el.type==="checkbox"?el.checked:el.value);
  const weightUnits=rows.map(r=>r.e.weighted?r.picker?.select.value??"kg":null);
  const entry={signature:signature(),values,title:plan.title};
  if(rows.some(r=>r.e.replaces))entry.substitutions=rows.map(r=>r.e.replaces?r.e.id:null);
  if(weightUnits.some(u=>u&&u!=="kg")){
   entry.signature="units:"+entry.signature;
   entry.weightUnits=weightUnits;
  }
  localStorage.setItem(localKey(),JSON.stringify(entry));
  dirty=false;$("saved").textContent="已保存到本机 · "+new Date().toLocaleTimeString();
 }catch{dirty=true;$("saved").textContent="保存失败，请检查浏览器存储空间或隐私设置，暂勿刷新。"}
}
function restore(){
 locked=false;currentDate=$("day").value;$("saved").textContent="";
 $("note").value="";$("feedback").querySelectorAll("select").forEach(el=>el.selectedIndex=0);
 try{
  sessionStorage.setItem(prefix+"last260",JSON.stringify([currentDate,plan.group,recordContext?.stage||null]));
 }catch{}
 try{
  const raw=localStorage.getItem(localKey());
  if(raw===null)return;
  const entry=JSON.parse(raw);
  if(entry.substitutions!==undefined){
   const exercises=resolveChoices(plan.group,plan.originals,entry.substitutions,picturesFor);
   const sig=JSON.stringify(exercises.map(e=>[e.name,e.target,e.sets*(e.bilateral?2:1),e.weighted]));
   savedUnits(entry,sig,exercises);
   plan.exercises=exercises;
   draw();
  }
  const controls=fields();
  if(!recordShape(entry)||entry.values.length!==controls.length||controls.some((el,i)=>typeof entry.values[i]!== (el.type==="checkbox"?"boolean":"string")))throw Error();
  const units=savedUnits(entry,signature(),rows.map(r=>r.e));
  rows.forEach(({picker},i)=>{if(picker){picker.select.value=units[i];picker.sync()}});
  controls.forEach((el,i)=>{
   if(el.type==="checkbox"){el.checked=entry.values[i];el.onchange()}
   else {el.value=entry.values[i];if(el.type==="number")el.oninput()}
  });
  dirty=false;$("saved").textContent="已恢复本机记录";
 }catch{locked=true;$("saved").textContent="无法读取原记录，已暂停保存以免覆盖。请检查浏览器存储或计划版本。";status($("saved").textContent)}
}
// If this date already has a saved V2.5.4 (or preceding) version, retain it and link to it.
function showPriorDay(){
 document.getElementById("priorDayNotice")?.remove();
 if(!plan||!previousKeys[plan.group])return;
 const oldGroups=[plan.group,previousGroup(plan.group),...(plan.group==="D6"?["D6v23"]:plan.group==="D3"?["D3v257","D3v256","D3v255"]:[plan.group+"v254"])], date=$("day").value;
 const available=[];
 for(const oldGroup of oldGroups)for(const stage of ["3","4"]){try{
  if(oldGroup===plan.group&&stage===stageFor(plan.group))continue;
  const raw=localStorage.getItem(prefix+[date,storageGroup(oldGroup),stage].join(":"));
  if(raw!==null&&recordShape(JSON.parse(raw)))available.push({oldGroup,stage});
 }catch{}}
 if(!available.length)return;
 const box=make("div",null,"notice");box.id="priorDayNotice";
 box.append(make("p","该日期另有已保存的记录，按原来的动作和组次保留；分别保存，不覆盖。"));
 for(const {oldGroup,stage} of available){const version=oldGroup===plan.group?"本期计划":archived2510(oldGroup)?"V2.5.10":oldGroup==="D3v257"?"V2.5.7":oldGroup==="D3v256"?"V2.5.6":oldGroup==="D3v255"?"V2.5.4/5":"V2.5.4及以前";const btn=make("button","打开当天原记录 · "+version+" · "+(!hasPhase(oldGroup)?"固定":stage==="3"?"入门":"常规"),"secondary");btn.type="button";btn.onclick=()=>{if(dirty&&!confirm("存在未保存修改，仍要打开旧版？"))return;dirty=false;selectGroup(oldGroup,stage);load();window.scrollTo(0,0)};box.append(btn)}
 $("archiveNotice").after(box)
}
$("local").onclick=saveLocal;
for(const event of ["input","change"])$("today").addEventListener(event,e=>{
 if(!e.target.matches("#exercises input,#exercises select,#feedback select,#note"))return;
 editRevision++;$("draft").hidden=true;if(!busy&&plan)$("submit").disabled=false;
 saveLocal()
});
function recordShape(entry){
 return entry!==null&&typeof entry==="object"&&!Array.isArray(entry)&&typeof entry.title==="string"&&typeof entry.signature==="string"&&Array.isArray(entry.values)&&entry.values.every(v=>typeof v==="string"||typeof v==="boolean");
}
let batchBusy=false,batchSubmitted=false,localBatchChoices=[];
function localRecordMeta(key,entry){
 const parts=key.split(":"),[, ,date,rawGroup,stage]=parts,group=displayGroup(rawGroup);
 if(!key.startsWith(prefix)||parts.length!==5||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!["3","4"].includes(stage)||!(plans[group]||group==="R")||(group===specialGroup&&(date!==specialDate||stage!=="3"))||!recordShape(entry))throw Error("记录格式无法识别，原数据保留");
 return {date,rawGroup,group,stage};
}
async function decodeLocalRecord(key){
 const raw=localStorage.getItem(key),entry=JSON.parse(raw),meta=localRecordMeta(key,entry),{date,group,stage,rawGroup}=meta;
 const f=group==="R"?{sha:null}:await readPlan("plans/"+plans[group],group);
 const data=group==="R"?{title:entry.title,exercises:[]}:parse(f.text,group,false,stage);
 if(entry.substitutions!==undefined)data.exercises=resolveChoices(group,data.exercises,entry.substitutions,picturesFor);
 const sig=JSON.stringify(data.exercises.map(e=>[e.name,e.target,e.sets*(e.bilateral?2:1),e.weighted]));
 let units;
 try{units=savedUnits(entry,sig,data.exercises)}catch(err){throw Error(date+"："+err.message)}
 let cursor=0;const pending=[];
 const stringValue=()=>{const v=entry.values[cursor++];if(typeof v!=="string")throw Error(date+"：保存字段不完整");return v};
 const exercises=data.exercises.map((e,i)=>{
  const sets=[];
  for(const side of e.bilateral?["左","右"]:[""])for(let index=1;index<=e.sets;index++){
   const weight=e.weighted?stringValue():null,actualText=stringValue(),valueIndex=cursor,done=entry.values[cursor++];
   if(typeof done!=="boolean")throw Error(date+"：勾选字段不完整");
   const actual=Number(actualText),weightValue=weight===null||weight.trim()===""?null:Number(weight);
   if(!done){
    if(actualText.trim()!==""&&Number.isInteger(actual)&&actual>=1&&actual<=3600&&validWeight(weightValue))pending.push({valueIndex,name:e.name,side,index,actual,unit:e.unit,weightValue,weightUnit:units[i]});
    continue;
   }
   if(!Number.isInteger(actual)||actual<1||actual>3600||!validWeight(weightValue))throw Error(date+"：已勾选组的实际次数或重量无效");
   sets.push({side,index,actual,...(e.weighted?exportWeight(weightValue,units[i]):{})});
  }
  stringValue(); // Exercise feeling stays private.
  return {name:e.name,...(e.replaces?{replaces:e.replaces}:{}),target:e.target,unit:e.unit,sets};
 });
 // Seven body-feedback fields and one note are validated, never included in the public payload.
 if(entry.values.length-cursor!==8||entry.values.slice(cursor).some(v=>typeof v!=="string"))throw Error(date+"：身体反馈字段不匹配，请先查看原记录");
 if(data.exercises.length&&!exercises.some(e=>e.sets.length)){
  const problem=Error(date+"：补交日期已选中，但该日没有勾选“已完成”的组次");
  Object.assign(problem,{code:"NO_COMPLETED_SETS",key,raw,date,pending});throw problem;
 }
 return {schema:1,date,group,plan:data.title,planSha:f.sha||null,planVersion:rawGroup,stage:hasPhase(group)?stage==="3"?"入门原记录":"常规":"固定组数",exercises};
}
async function buildLocalBatch(keys){
 if(!keys.length)throw Error("请先勾选要补交的本机记录");
 const records=await Promise.all([...new Set(keys)].map(decodeLocalRecord));
 return packageLocalRecords(records);
}
function packageLocalRecords(records){
 records.sort((a,b)=>a.date.localeCompare(b.date)||a.group.localeCompare(b.group)||a.stage.localeCompare(b.stage));
 const first=records[0].date,last=records.at(-1).date;
 const title="[训练打卡] 补交 "+first+(first===last?"":"～"+last)+"（"+records.length+"条）";
 const fence=String.fromCharCode(96).repeat(3);
 const payload={schema:2,kind:"training-log-batch",submittedAt:new Date().toISOString(),records};
 return {title,body:"手机端批量补交训练记录（仅已勾选组；身体反馈、感受和备注留在本机）\n\n"+fence+"json\n"+JSON.stringify(payload)+"\n"+fence,count:records.length,records};
}
function updateBatchControls(){
 const count=localBatchChoices.filter(c=>c.checked).length;
 $("batchSubmit").textContent="合并补交（"+count+"条）";
 $("batchSubmit").disabled=batchBusy||batchSubmitted||!count;
 $("batchAll").disabled=$("batchClear").disabled=batchBusy||!localBatchChoices.length;
 localBatchChoices.forEach(c=>c.disabled=batchBusy);
}
function resetBatchDraft(){batchSubmitted=false;$("batchDraft").hidden=true;$("batchDraft").replaceChildren();$("batchStatus").textContent="";updateBatchControls()}
function assistantSubmissionText(body){return "请将以下训练记录补交到 https://github.com/99881/personal-fitness ，先核对重复，保留原始数据。\n\n"+body}
function submittedRecordKey(record){
 try{
  if(typeof record.date!=="string"||!Array.isArray(record.exercises))return null;
  return JSON.stringify([record.date,record.planSha||record.plan,record.exercises.map(e=>[e.name,e.target,e.unit,e.sets.map(s=>[s.side||"",s.index,s.actual,s.weightValue??s.weightKg??null,s.weightValue!=null?s.weightUnit:"kg"]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1])])]);
 }catch{return null}
}
function isTrainingIssue(issue){
 return !issue.pull_request && issue.user?.login==="99881" && issue.title?.startsWith("[训练打卡]");
}
function issueTrainingRecords(issue){
 if(!isTrainingIssue(issue))return [];
 const records=[];
 for(const match of (issue.body||"").matchAll(/```json\s*([\s\S]*?)```/g)){try{const data=JSON.parse(match[1]);if(data.kind==="training-log-batch"&&Array.isArray(data.records))records.push(...data.records);else if(data.date&&data.exercises)records.push(data)}catch{}}
 return records;
}
async function readTrainingIssues(timeout=15000){
 const all=[];
 for(let page=1;;page++){
  const issues=await gh("/issues?state=all&creator=99881&sort=created&direction=desc&per_page=100&page="+page,{signal:AbortSignal.timeout(timeout)});
  if(!Array.isArray(issues))throw Error("历史记录响应异常");
  all.push(...issues.filter(isTrainingIssue));
  if(issues.length<100)return all;
 }
}
async function excludeSubmittedRecords(records){
 try{
  const found=new Map();
  for(const issue of await readTrainingIssues(4000))for(const record of issueTrainingRecords(issue)){
   const key=submittedRecordKey(record);
   if(key)found.set(key,issue);
  }
  const pending=[],existing=[];
  for(const record of records){const issue=found.get(submittedRecordKey(record));if(issue)existing.push({record,issue});else pending.push(record)}
  return {records:pending,existing,warning:""};
 }catch{return {records,existing:[],warning:"暂未能联网核对重复记录，请在最终提交前检查 GitHub 历史。"}}
}
function appendExistingLinks(host,existing){
 const seen=new Set();
 for(const {issue} of existing){if(seen.has(issue.html_url))continue;seen.add(issue.html_url);const a=make("a","查看已提交记录 #"+issue.number);a.href=issue.html_url;a.target="_blank";a.rel="noopener noreferrer";host.append(" ",a)}
}
function showBatchDraft(title,body){
 const host=$("batchDraft"),url=new URL("https://github.com/99881/personal-fitness/issues/new");
 url.searchParams.set("title",title);url.searchParams.set("body",body);
 const long=url.href.length>6000;if(long)url.searchParams.delete("body");
 const copyAssistant=make("button","复制给助手补交（无需 Token）"),self=make("details"),titleField=make("input"),bodyField=make("textarea"),copy=make("button","复制正文（自行提交用）","secondary"),link=make("a",long?"打开 GitHub，粘贴正文后提交":"打开 GitHub 确认提交（无需 Token）");
 copyAssistant.type="button";copyAssistant.onclick=async()=>{try{await navigator.clipboard.writeText(assistantSubmissionText(body));$("batchStatus").textContent="已复制，请粘贴发送到当前对话，助手可以代交；目前尚未提交到 GitHub。"}catch{self.open=true;bodyField.focus();bodyField.select();$("batchStatus").textContent="请手动复制选中的正文，发给助手补交。"}};
 titleField.value=title;titleField.readOnly=true;titleField.setAttribute("aria-label","合并补交标题");
 bodyField.value=body;bodyField.readOnly=true;bodyField.rows=7;bodyField.setAttribute("aria-label","合并补交正文");
 copy.type="button";copy.onclick=async()=>{try{await navigator.clipboard.writeText(body);$("batchStatus").textContent="正文已复制；请在 GitHub 中完成提交。"}catch{bodyField.focus();bodyField.select();$("batchStatus").textContent="请手动复制已选中的正文，再打开 GitHub 提交。"}};
 link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";
 self.append(make("summary","自行提交到 GitHub（可选）"),make("p",long?"记录较长：复制正文，打开 GitHub 后粘贴并点提交。":"打开 GitHub 后确认记录并点提交。"),titleField,bodyField,copy,link);
 host.replaceChildren(make("h3","补交草稿已整理"),make("p","复制后粘贴发送到当前对话，助手可代交；也可展开下方选项自行提交。生成或复制草稿都还没有入库。"),copyAssistant,self);
 host.hidden=false;host.scrollIntoView({behavior:"smooth",block:"start"});
}
function openLocalRecord(key){
 if(dirty&&!confirm("放弃未保存的修改？"))return;
 try{
  const entry=JSON.parse(localStorage.getItem(key)),{date,group,stage}=localRecordMeta(key,entry);
  dirty=false;$("day").value=date;selectGroup(group,stage);switchView("today");load();window.scrollTo(0,0);
 }catch(e){$("batchStatus").textContent=e.message}
}
function confirmPendingCompletion(problem){
 if(problem.code!=="NO_COMPLETED_SETS"||!problem.pending.length)throw Error("没有可补记的实际组次");
 if(localStorage.getItem(problem.key)!==problem.raw)throw Error("该记录已发生变化，请重新点“合并补交”核对");
 const entry=JSON.parse(problem.raw);
 for(const set of problem.pending){if(entry.values[set.valueIndex]!==false)throw Error("原勾选状态已变化，请重新核对");entry.values[set.valueIndex]=true}
 // Keep an original copy before the user's explicit completion confirmation is saved.
 localStorage.setItem("fitness:completion-backup:"+problem.key+":"+Date.now(),problem.raw);
 localStorage.setItem(problem.key,JSON.stringify(entry));
}
function showBatchRecordProblem(problem,keys){
 const host=$("batchDraft"),open=make("button","查看并核对这天的记录","secondary");open.type="button";open.onclick=()=>openLocalRecord(problem.key);
 host.replaceChildren(make("h3",problem.date+" · 需要核对完成状态"),make("p","你已选中补交日期；这里检查的是当天每一组的“已完成”勾选。"));
 if(problem.pending.length){
  host.append(make("p","找到 "+problem.pending.length+" 组已填写的有效实际量，但还没勾选完成。请核对下列组次后再补记。"));
  const details=make("details"),list=make("ul");details.append(make("summary","查看已填写的 "+problem.pending.length+" 组"));
  for(const set of problem.pending)list.append(make("li",set.name+(set.side?" · "+set.side:"")+" · 第"+set.index+"组："+set.actual+set.unit+(set.weightValue===null?"":"，"+set.weightValue+" "+unitNames[set.weightUnit])));
  details.append(list);host.append(details);
  const mark=make("button","确认这 "+problem.pending.length+" 组确实完成并补记");mark.type="button";
  mark.onclick=()=>{
   if(!confirm("确认 "+problem.date+" 上面列出的 "+problem.pending.length+" 组确实已完成？只为这些已填写有效实际量的组补上完成勾选，其他组保留原样。"))return;
   try{confirmPendingCompletion(problem);resetBatchDraft();return submitLocalBatch()}catch(e){$("batchStatus").textContent=e.message+"；原记录仍可查看。"}
  };host.append(mark);
 }else host.append(make("p","没有可直接补记的有效实际组次。输入框里的灰色建议次数不算实际填写，请打开原记录核对。"));
 host.append(open);
 const remaining=keys.filter(k=>k!==problem.key);
 if(remaining.length){const skip=make("button","跳过这条，补交其余 "+remaining.length+" 条","secondary");skip.type="button";skip.onclick=()=>{localBatchChoices.forEach(c=>{if(c.dataset.key===problem.key)c.checked=false});resetBatchDraft();return submitLocalBatch()};host.append(skip)}
 host.hidden=false;host.scrollIntoView({behavior:"smooth",block:"start"});
}
async function submitLocalBatch(){
 if(batchBusy||batchSubmitted)return;
 const keys=localBatchChoices.filter(c=>c.checked).map(c=>c.dataset.key);
 batchBusy=true;updateBatchControls();$("batchStatus").textContent="正在整理所选记录…";$("batchDraft").hidden=true;
 try{
  let batch=await buildLocalBatch(keys);
  $("batchStatus").textContent="正在核对是否已经补交…";
  const checked=await excludeSubmittedRecords(batch.records),skipped=checked.existing.length?"已跳过 "+checked.existing.length+" 条完全相同的已提交记录。":"";
  if(!checked.records.length){batchSubmitted=true;$("batchStatus").textContent="所选 "+batch.count+" 条记录已在 GitHub，无需重复补交。";appendExistingLinks($("batchStatus"),checked.existing);return}
  if(checked.existing.length)batch=packageLocalRecords(checked.records);
  if(!token){showBatchDraft(batch.title,batch.body);$("batchStatus").textContent=skipped+"已生成 "+batch.count+" 条记录的合并草稿，尚未提交。"+checked.warning;appendExistingLinks($("batchStatus"),checked.existing);return}
  if(!confirm("将公开补交所选 "+batch.count+" 条训练记录，合并为一个 GitHub Issue。仅含日期、动作、已勾选组次和重量。继续？")){$("batchStatus").textContent="已取消，原记录保留。";return}
  $("batchStatus").textContent="正在提交到 GitHub…";
  const issue=await gh("/issues",{method:"POST",body:JSON.stringify({title:batch.title,body:batch.body})});
  batchSubmitted=true;
  if(typeof refreshHistory==="function")refreshHistory();
  const link=make("a","查看 GitHub 原记录");link.href=issue.html_url;link.target="_blank";link.rel="noopener noreferrer";
  $("batchStatus").textContent=skipped+"已补交 "+batch.count+" 条记录至 GitHub Issue #"+issue.number+" ";$("batchStatus").append(link);
 }catch(e){
  $("batchStatus").textContent=e.message+(e.code==="NO_COMPLETED_SETS"?"。请在下面核对、补记或跳过。":"；原本机记录保留。若提交时网络中断，请先检查 GitHub 历史再重试。");
  if(e.code==="NO_COMPLETED_SETS")showBatchRecordProblem(e,keys);
 }
 finally{batchBusy=false;updateBatchControls()}
}
$("batchAll").onclick=()=>{localBatchChoices.forEach(c=>c.checked=true);resetBatchDraft()};
$("batchClear").onclick=()=>{localBatchChoices.forEach(c=>c.checked=false);resetBatchDraft()};
$("batchSubmit").onclick=submitLocalBatch;
function listLocal(){
 const selected=new Set(localBatchChoices.filter(c=>c.checked).map(c=>c.dataset.key));
 const host=$("localList");host.replaceChildren();localBatchChoices=[];resetBatchDraft();
 try{
  let skipped=0;
  for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort().reverse()){
   try{
    const parts=key.split(":"),[, ,date,g,stage]=parts,group=displayGroup(g);
    const entry=JSON.parse(localStorage.getItem(key));
    if(parts.length!==5||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!["3","4"].includes(stage)||!(plans[group]||group==="R")||(group===specialGroup&&(date!==specialDate||stage!=="3"))||!recordShape(entry))throw Error();
    const versionHint=archived2510(group)?" · 旧版 V2.5.10":g.endsWith("v260")?" · 计划 V2.6.0":group==="D2v251"?" · 旧版含提踵":archive254(group)?" · 旧版 V2.5.4 及以前":group==="D3v253"?" · 旧版核心10轮":g==="D3v254"?" · 旧版核心（平凳/伐木式）":g==="D3v256"?" · 旧版核心（垫上/俄罗斯转体）":g==="D3v257"?" · 旧版核心（双向卷腹机）":"";
    const b=make("button",date+" · "+entry.title+versionHint+(hasPhase(group)&&stage==="3"?" · 原入门记录":""),"secondary");
    b.onclick=()=>openLocalRecord(key);
    const choice=make("input"),row=make("div",null,"localRecordRow");choice.type="checkbox";choice.checked=selected.has(key);choice.dataset.key=key;choice.setAttribute("aria-label","选择补交 "+date+" "+entry.title+(hasPhase(group)&&stage==="3"?" 原入门记录":""));choice.onchange=resetBatchDraft;localBatchChoices.push(choice);row.append(choice,b);host.append(row)
   }catch{skipped++}
  }
  if(!host.children.length)host.append(make("p","暂无可显示的本机记录"));
  if(skipped)host.append(make("p","有 "+skipped+" 条记录暂无法读取，原数据保留，其余记录仍可使用。","notice"));
 }catch{host.textContent="本机记录读取失败"}
 updateBatchControls();
}
$("todayTab").onclick=()=>switchView("today");
// Only the validated submission payload is passed to the calendar. Raw local
// entries (including private feedback) are retained inside the stale check.
async function calendarLocals(){
 let keys;
 try{keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&k.split(":").length===5)}
 catch{return {items:[],notice:"无法读取本机存储。"}}
 let skipped=0,unchecked=0;
 const items=await Promise.all(keys.map(async key=>{
  try{
   const raw=localStorage.getItem(key);
   const record=await decodeLocalRecord(key);
   return {record,isCurrent:()=>localStorage.getItem(key)===raw};
  }catch(e){
   if(e.code==="NO_COMPLETED_SETS")unchecked++;
   else skipped++;
   return null;
  }
 }));
 const notice=(unchecked?unchecked+" 条本机记录未勾选完成组，未计入。":"")+
  (skipped?skipped+" 条本机记录无法解析，请在下方核对。":"");
 return {items:items.filter(Boolean),notice};
}
function calendarCopyText(items,review){
 if(!items.length||items.some(item=>!item.isCurrent()))throw Error("记录已变更");
 const batch=packageLocalRecords(items.map(item=>item.record));
 if(batch.body.length>65000)throw Error("记录过长");
 if(review)return "请在 https://github.com/99881/personal-fitness 核对以下本机记录与已提交记录的差异，先不要重复提交或修改原记录。\n\n"+batch.body;
 return assistantSubmissionText(batch.body);
}
const renderCalendar=createCalendar($("calendar"),make,today,refreshHistory,calendarCopyText);
let lastCalendarIssues=[];
let historyRequest=0;
function refreshHistory(){
 const request=++historyRequest,host=$("historyList");
 return renderCalendar(async()=>{
  const [local,remote]=await Promise.all([calendarLocals(),readTrainingIssues().catch(()=>null)]);
  if(request!==historyRequest)return;
  if(remote)lastCalendarIssues=remote;
  const issues=lastCalendarIssues;
  const days=buildCalendar(issues,issueTrainingRecords,submittedRecordKey,local.items,!!remote);
  const result={days,verified:!!remote,notice:local.notice};
  if(!remote)return result;
  host.replaceChildren();
  for(const issue of issues){
   const d=make("details"),s=make("summary",issue.title+" #"+issue.number),a=make("a","GitHub 原记录");
   a.href=issue.html_url;a.target="_blank";a.rel="noopener noreferrer";
   d.append(s,make("pre",issue.body||""),a);host.append(d);
  }
  if(!issues.length)host.append(make("p","暂无手机打卡"));
  return result;
 });
}
function showHistory(){
 switchView("history");
 listLocal();
 window.scrollTo(0,0);
 refreshHistory();
}
$("historyTab").onclick=showHistory;
$("submit").onclick=async()=>{
 if(busy||!plan)return;
 const date=$("day").value;if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){status("请选择日期");return}
 const exercises=rows.map(r=>({name:r.e.name,...(r.e.replaces?{replaces:r.e.replaces}:{}),target:r.e.target,unit:r.e.unit,sets:r.sets.filter(s=>s.done).map(s=>({side:s.side,index:s.index,actual:s.actual,...(r.e.weighted?exportWeight(s.weightValue,r.picker.select.value):{})}))}));
 if(exercises.some(e=>e.sets.some(s=>!Number.isInteger(s.actual)||s.actual<1||s.actual>3600||!validWeight(s.weightValue??s.weightKg??null)))){status("已勾选组的实际量或重量无效，请检查后重试。");return}
 if(rows.length&&plan.group!=="D7"&&!exercises.some(e=>e.sets.length)){status("这天还没有勾选“已完成”的组。日期已选择，请核对每组实际量后勾选完成；灰色建议次数不算实际记录。");return}
 const rec={schema:1,date,group:plan.group,plan:plan.title,planSha:plan.sha||null,exercises,createdAt:new Date().toISOString()},title="[训练打卡] "+date+" "+plan.group;
 const fence=String.fromCharCode(96).repeat(3),body="手机端训练记录\n\n"+fence+"json\n"+JSON.stringify(rec)+"\n"+fence;
 const revision=editRevision,epoch=run;let posted=false;busy=true;$("draft").hidden=true;$("submit").disabled=true;
 try{
  saveLocal();status("正在核对是否已提交…");
  const checked=await excludeSubmittedRecords([rec]);
  if(!checked.records.length){posted=true;status(date+" 的这份记录已在 GitHub，无需重复提交。");appendExistingLinks($("status"),checked.existing);return}
  if(!token){
   const url=new URL("https://github.com/99881/personal-fitness/issues/new");url.searchParams.set("title",title);url.searchParams.set("body",body);
   const draft=$("draft");draft.hidden=false;$("draftTitle").value=title;$("draftBody").value=body;
   if(url.href.length>6000)url.searchParams.delete("body");
   $("draftHint").textContent="无需 Token：复制给助手后发送到当前对话，可由助手代交。自行提交时复制正文，打开 GitHub 确认提交。生成草稿尚未入库。";
   $("draftLink").href=url.href;status("已生成草稿，尚未提交。"+checked.warning);draft.scrollIntoView({behavior:"smooth",block:"start"});return;
  }
  if(!confirm("提交 "+date+" "+rec.group+" 的已勾选组次和重量到公开 GitHub？"+checked.warning)){status("已取消提交，本机记录保留。");return}
  status("正在提交到 GitHub…");const issue=await gh("/issues",{method:"POST",body:JSON.stringify({title,body})});posted=true;
  status("已保存至 GitHub Issue #"+issue.number+" · "+date);const a=make("a","查看记录");a.href=issue.html_url;$("status").append(" ",a);
 }catch(e){status(e.message+"；请先检查 GitHub 历史，确认未提交后再重试。")}
 finally{busy=false;if(epoch===run)$("submit").disabled=posted&&revision===editRevision}
};
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});

$("assistantCopy").onclick=async()=>{try{await navigator.clipboard.writeText(assistantSubmissionText($("draftBody").value));status("已复制，请粘贴发送到当前对话，助手可以代交；目前尚未提交到 GitHub。")}catch{$("draftBody").focus();$("draftBody").select();status("请手动复制选中的正文，发给助手补交。")}};

$("copyDraft").onclick=async()=>{try{await navigator.clipboard.writeText($("draftBody").value);status("正文已复制；请在 GitHub 中提交。")}catch{$("draftBody").focus();$("draftBody").select();status("请手动复制选中的正文。")}};

let planEpoch=0;
function switchView(view){stopVideos();
 if((view!=="library"&&/^#plan-D[1-6]$/.test(location.hash))||(view!=="history"&&location.hash==="#calendar"))window.history.replaceState(null,"",location.pathname+location.search);
 for(const [section,tab] of [["today","todayTab"],["library","planTab"],["history","historyTab"]]){$(section).hidden=section!==view;$(tab).className=section===view?"":"secondary";$(tab).setAttribute("aria-selected",String(section===view))}}
function overviewText(host,md){let table=null;for(const line of md.split("\n")){const v=line.trim();if(!v){table=null;continue}if(v.startsWith("|")){if(/^[| :\-]+$/.test(v))continue;if(!table){table=make("div",null,"overview-table");host.append(table)}const cells=v.split("|").slice(1,-1).map(x=>x.trim());const row=make("div",null,"overview-row");cells.forEach(x=>row.append(make("span",x)));table.append(row)}else{table=null;host.append(make(v.startsWith("#")?"h3":"p",v.replace(/^#+\s*/,"")))}}}
async function showPlan(group){stopVideos();const seq=++planEpoch,host=$("planContent");host.replaceChildren(make("p","正在读取计划…"));for(const b of document.querySelectorAll("[data-group]"))b.className="secondary";try{const p=group==="overview"?"plans/overview.md":"plans/"+plans[group];const f=await readPlan(p,group);if(seq!==planEpoch)return;host.replaceChildren();const head=make("section",null,"card");head.append(make("h2",f.text.split("\n")[0].replace(/^#\s*/,"")),make("p",f.source));const original=make("a","查看仓库原版计划");original.href="https://github.com/99881/personal-fitness/blob/"+(archived2510(group)?"267da9d2d0744bb1508fe814a7ee43e5d91c6182":archive257(group)?"062c5ea2486dcefca7de261cf77b5767154f4cf9":archive256(group)?"31c0cadc0370715d3ea03e72a95100aac7aec1c7":archive255(group)?"529a19491085b86b3fe1cd15ccb03f7adc43f9a4":archive254(group)?"bfbddbf522781823239ece01c94744647893415f":archive253(group)?"6b7ffedbfef8b24371fe5ec7370d497395679dcc":archive251(group)?"3bc765affab69526eb2fc55658f605359b776688":archive23(group)?"084de627ec28a630f2274f083c11564ae0c5ee7c":archive22(group)?"472c08464791a3722cc2d481e3f3e9fefee05d3c":archive20(group)?"c8a62fc29a48815c6f1ed70d750557cac6d66660":archive19(group)?"5302b8f86ce7a0f4597b6efa1edb15b80888de13":archive18(group)?"0622de7a265351d4c7e7c909eb1411fab9425c91":isArchive(group)?"750960ac4f70ebebd3d5494613a5b664b2a00a72":"main")+"/"+p;original.target="_blank";original.rel="noopener noreferrer";head.append(original);host.append(head);if(group==="overview"){const c=make("section",null,"card");overviewText(c,f.text.split("\n").slice(1).join("\n"));host.append(c);return}const data=parse(f.text,group,true);const top=f.text.split("\n").slice(1).filter(l=>l.trim()&&!l.startsWith("|"));const intro=top.slice(0,top.findIndex(l=>l.startsWith("## 动作图解"))<0?top.length:top.findIndex(l=>l.startsWith("## 动作图解")));if(intro.length){const c=make("section",null,"card");overviewText(c,intro.join("\n"));host.append(c)}if(group==="D6")appendVideos(head,"平路舒适快走");if(group==="D3"){coreStage(host,f.text,"热身",()=>seq===planEpoch);coreFormalHeader(host,data.exercises)}else if(revised255(group)){revisedStage(host,group,"warm");warmup(host,group,()=>seq===planEpoch);revisedStage(host,group,"formal")}else warmup(host,group,()=>seq===planEpoch);for(const [i,e] of data.exercises.entries()){const card=make("section",null,"card");if(e.role)card.append(category(e));card.append(make("h3",String(i+1).padStart(2,"0")+" · "+e.name),make("div",e.target,"target"));appendAlternatives(card,group,e,e);if(gymGroups.includes(group)||group==="D6")appendProgression(card,e);appendTips(card,e,group);card.append(make("p","组间休息："+(group==="B"?"60–120秒":e.rest)));const h=make("div",null,"images");e.images.forEach(u=>image(u,h,seq,()=>seq===planEpoch,e.name));if(weekGroups.includes(group))appendVideos(card,e.name);if(group==="D3"&&h.children.length===1)h.classList.add("wide-image");card.append(h);appendCoreAlternative(card,e.name,()=>seq===planEpoch);const note=f.text.split(/^###\s+\d+\.\s+/m)[i+1]||"";for(const l of note.split("\n")){if(l.startsWith("> "))card.append(make("p",l.slice(2)));const m=l.match(/^\[图片来源\]\((https:\/\/[^)]+)\)$/);if(m){const a=make("a","图片来源");a.href=m[1];a.target="_blank";a.rel="noopener noreferrer";card.append(a)}}host.append(card)}if(group==="D3")coreStage(host,f.text,"拉伸",()=>seq===planEpoch);else if(revised255(group))revisedStage(host,group,"cool");const btn=make("button","在选定日期使用此计划");btn.onclick=()=>{if(dirty&&!confirm("切换训练组会清空当前动作记录，继续？"))return;dirty=false;selectGroup(group);switchView("today");load();window.scrollTo(0,0)};host.append(btn)}catch(e){if(seq===planEpoch)host.replaceChildren(make("p","计划读取失败："+e.message))}}
async function showWeek(){stopVideos();
 const seq=++planEpoch,host=$("planContent");host.replaceChildren(make("p","正在读取本周计划…"));
 try{
  const data=await bundle();if(seq!==planEpoch)return;host.replaceChildren();
  const lead=make("section",null,"card weekLead");lead.append(make("h2","一周主计划"),make("p","上下肢各两次 · 周三核心专项 · 周末居家"),make("p","器械被占用时，在今日动作卡选备选。仅替换该日的这一项，不增加组数。"));host.append(lead);
  if((today()>="2026-12-28"&&today()<="2027-01-03")||$("day").value===specialDate){
   const temp=make("section",null,"card");temp.append(make("h3","1月1日 · 周五临时居家臀腿"),make("p","仅2027-01-01替代当天健身房训练，约30分钟；正常周五课程与记录保留。"));
   const btn=make("button","打开1月1日临时计划");btn.onclick=()=>{
    if(dirty&&!confirm("有未保存内容，仍要切换？"))return;
    dirty=false;$("day").value=specialDate;selectGroup(specialGroup);switchView("today");load();window.scrollTo(0,0)
   };temp.append(btn);host.append(temp)
  }
  for(const g of weekGroups){
   const md=data["plans/"+plans[g]].text,lines=md.split("\n").filter(v=>v.trim());
   const row=make("article",null,"weekRow");const h=make("div");h.append(make("h3",lines[0].slice(2)),make("p",lines[2]||"","weekTime"));
   const exercises=lines.filter(l=>/^\|\d+\|/.test(l)).map(l=>l.split("|").slice(1,-1));if(g==="D3")h.append(make("p","① 热身激活8–10分钟 · ② 正式"+exercises.reduce((sum,row)=>sum+Number(row[4]),0)+"组（双侧计1组） · ③ 放松拉伸5–10分钟。","category"));
   if(exercises.length){const ul=make("ul",null,"weekExercises");for(const a of exercises){const li=make("li");li.append(make("span",a[1]+(isOptionalRole(a[8])?"（可选）":a[8]==="二选一核心"?"（B核心）":g==="D6"?"（A恢复）":"")),make("span",(isOptionalRole(a[8])&&a[3]!==a[4]?a[3]+"–":"")+a[4]+"组"+" × "+a[2]));ul.append(li)}h.append(ul)}
   else h.append(make("p","休息，不补课。"));
   const btn=make("button","使用此课","secondary");btn.onclick=()=>{if(dirty&&!confirm("有未保存内容，仍要切换？"))return;dirty=false;selectGroup(g);switchView("today");load();window.scrollTo(0,0)};
   if(exercises.length){const a=make("a","动作详情、视频与备选","weekVideoNav");a.href="#plan-"+g;a.onclick=ev=>{if(location.hash===a.hash){ev.preventDefault();openVideoDay()}};h.append(a)}row.append(h,btn);host.append(row);
  }
  const details=make("details",null,"card");details.append(make("summary","8周进阶与下肢安全"));const overview=data["plans/overview.md"].text;overviewText(details,overview.slice(overview.indexOf("## 8周")));host.append(details)
 }catch(e){if(seq===planEpoch)host.replaceChildren(make("p","计划读取失败："+e.message))}
}
$("planTab").onclick=()=>{switchView("library");showWeek();window.scrollTo(0,0)};
for(const b of document.querySelectorAll("[data-group]"))b.onclick=()=>{switchView("library");showPlan(b.dataset.group);window.scrollTo(0,0)};
$("returnToday").onclick=()=>{selectGroup(defaultGroup());switchView("today");load();window.scrollTo(0,0)};
(async()=>{const q=new URLSearchParams(location.search);if(q.get("group")==="G"){$("day").value="2026-12-16";selectGroup("G")}else {
 let last;
 try{if(performance.getEntriesByType("navigation")[0]?.type==="reload")last=JSON.parse(sessionStorage.getItem(prefix+"last260"))}catch{}
 if(Array.isArray(last)&&last.length===3&&(plans[last[1]]||last[1]==="R")){$("day").value=last[0];selectGroup(last[1],last[2])}
 else if(q.get("date")===specialDate){$("day").value=specialDate;selectGroup(specialGroup)}
}await load();openVideoDay()})();
function openVideoDay(){if(location.hash==="#calendar"){showHistory();return}const m=location.hash.match(/^#plan-(D[1-6])$/);if(!m)return;switchView("library");showPlan(m[1]);window.scrollTo(0,0)}
window.addEventListener("hashchange",openVideoDay);

