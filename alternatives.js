// Stable identifiers are stored per original exercise. Never reuse a key for a different movement.
// Unless specified, retain the original sets, rep range, side layout, rest and optional status.
const option = (id, name, equipment, tip, changes = {}) => ({id, name, equipment, tip, ...changes});
const body = {weighted:false, minRir:null};
const pair = "从轻哑铃试起，记录单只重量。两侧同重，以较弱侧的规范次数为准。";
const safety = "确认器械限位和动作后先空载试做，空载仍不稳就跳过。";
const knee = "连续两次腿训及次晨膝部无不适才做。先用轻阻力，疼痛立即停。";
const hack = option("hack","哈克深蹲","带靠垫与安全挡位的哈克深蹲机","肩背贴垫，脚跟踩稳，膝盖沿脚尖方向移动，控制深度，推起不锁膝。",
 {loadHint:safety, minRir:2, muscle:"股四头肌、臀部"});
const choices = {
 "坐姿推胸":[
  option("press","坐姿推胸（其他机型）","另一台坐姿推胸机，优先独立臂","调至握把对胸中，双肩贴靠垫。左侧开始落后就一起停，不强推。"),
  option("db","哑铃平板卧推","平凳和一对哑铃","先请教练确认起落和保护方法。双脚踩稳，手腕保持中立，两手同步推起。",{loadHint:pair})],
 "高位下拉":[
  option("split","独立臂高位下拉","独立双臂下拉机","固定大腿，双肘向体侧下拉，不靠后仰借力。",{loadHint:"从轻档开始，独立挂片时两边等重，记录单侧外加重量。"}),
  option("assist","辅助引体向上（记辅助量）","带配重和跪垫的辅助引体机","先确认上下器械的方法，控制跪垫回程，不摆动。",{minRir:null,loadHint:"记录辅助量，辅助越大越容易。先用足够辅助，连续两次稳定达标后才考虑减少一档辅助。"})],
 "器械夹胸":[
  option("fly","站姿绳索夹胸","双侧滑轮和单柄，滑轮调至胸高","前后站稳，肘微屈，手柄在胸前靠拢，肩部不前顶。",{loadHint:"双侧同用轻档，记录单侧重量，不强拉至身后。"}),
  option("pad","肘垫式夹胸","带前臂垫的蝴蝶机","手臂贴垫，用双肘向胸前合拢，慢慢回放。")],
 "坐姿划船":[
  option("supported","胸托划船","带胸垫的划船机","胸口贴垫，双肘向后拉至躯干旁，不耸肩。"),
  option("low","低位绳索划船","低滑轮、脚踏和对握把","双脚踩稳，把手拉向腹部，回程不弓腰。")],
 "器械侧平举":[
  option("db","哑铃侧平举","一对轻哑铃","肘微屈，双臂向侧面抬至舒适高度，控制回放，不甩动。",{loadHint:pair}),
  option("band","弹力带侧平举","完好的轻阻力长带","双脚踩稳带中段，双手等长握带，小幅侧抬，不耸肩。",{...body,loadHint:"选轻阻力，能慢放且不借力。带型记在私人备注中。"})],
 "绳索下压":[
  option("bar","直杆下压","龙门架高位滑轮和短直杆","上臂贴身，只伸肘，腕部不折。"),
  option("machine","坐姿肱三头肌伸展","肱三头肌伸展机","肘与转轴对齐，上臂稳贴垫，伸肘不猛锁。")],
 "坐姿绳索卷腹":[
  option("machine","坐姿双向卷腹机","双向卷腹机","用腹部带动胸廓与骨盆靠近，不用腿猛顶。",{loadHint:"仅在时间和恢复充足时练。先试空机，仅记录外加片重。"}),
  option("floor","垫上小幅卷腹","防滑垫","屈膝仰卧，呼气抬起肩胛少许，不拉头颈。",body)],
 "腿举":[hack,
  option("smith","史密斯深蹲","史密斯架，先请教练确认安全限位","双脚踩稳，膝和脚尖同向，下蹲到可控深度，不追重量。",{loadHint:safety})],
 "史密斯臀推":[
  option("machine","器械臀推","专用臀推机和髋部护垫","按机身说明固定髋带，脚掌踩稳，伸髋到身体平直，不顶腰。",{loadHint:safety}),
  option("bridge","哑铃负重臀桥","垫子、护垫和一只哑铃","屈膝仰卧，双手固定髋褶上的哑铃，收臀抬髋，慢慢落回。",{loadHint:"先徒手练稳，再用一只轻哑铃，记录哑铃实际重量。"}),
  {...hack,warning:"临时替换，偏大腿前侧。优先用上面两项。已做腿举时注意前侧疲劳，当天不重复做哈克深蹲。"}],
 "腿伸展":[
  option("other","腿伸展（其他机型）","另一台坐姿腿伸展机","膝对准转轴，小腿前侧贴垫，不弹起。",{loadHint:knee}),
  option("band","坐姿弹力带伸膝","固定座椅和轻阻力带，后下方可靠锚点","双腿同步在舒适幅度内伸膝，慢放，固定不稳就略过。",{...body,loadHint:knee})],
 "坐姿腿弯举":[
  option("prone","俯卧腿弯举","俯卧腿弯举机","膝与转轴对齐，脚跟向臀部移动，髋保持贴垫。"),
  option("standing","站姿腿弯举","单腿站姿腿弯举机","扶稳固定把手，大腿不动，屈膝慢放。左右做完计一组。",{bilateral:true,loadHint:"轻档试弯，两侧按较弱侧选重，各自记录。"})],
 "坐姿髋外展（外扩）":[
  option("band","坐姿弹力带髋外展","稳固座椅和环形带","将带置于膝上方，双膝向外打开，慢慢收回，骨盆不晃。",body),
  option("side","侧卧抬腿","防滑垫","侧卧，骨盆保持叠放，上侧腿小幅抬起，换侧完成。",{...body,bilateral:true})],
 "坐姿髋内收（内夹）":[
  option("ball","坐姿软球夹膝","固定座椅和软球或软垫","软球放在大腿内侧靠近膝盖处，轻夹短停，缓慢放松。",body),
  option("side","侧卧髋内收","防滑垫","上侧脚跨到身前踩稳，下侧腿小幅抬起，换侧完成。",{...body,bilateral:true})],
 "器械提踵（腿举机或史密斯）":[
  option("smith","史密斯架平地站姿提踵","史密斯架和平整地面","教练确认限位后再练，慢起慢落，不锁膝。",{loadHint:safety}),
  option("wall","扶墙站姿提踵","固定扶手或墙面","双脚平行，慢慢抬脚跟，顶端短停，控制落地。",body)],
 "双杠肘撑举膝":[
  option("reverse","仰卧反向卷腹","防滑垫","头肩贴垫，屈膝，用腹部轻卷骨盆，不甩腿。",body)],
 "腹部卷曲主项（双向机／绳索择一）":[
  option("cable","坐姿绳索卷腹","固定长凳、高位滑轮和双头绳","背对滑轮坐稳，绳端靠肩，呼气卷胸，保持髋部稳定。"),
  option("floor","垫上小幅卷腹","防滑垫","屈膝仰卧，肩胛小幅离垫，慢放，不牵颈。",body)],
 "坐姿Pallof抗旋转":[
  option("band","弹力带抗旋转推","稳固长凳，弹力带固定在胸高","侧对锚点坐稳，双手从胸前推出，躯干不旋转。锚点不稳就跳过。",{...body,loadHint:"轻阻力带，先检查磨损和固定。左右都能稳住再增加阻力。"})],
 "简化死虫式（脚跟点地）":[option("slide","仰卧交替滑跟","防滑垫","仰卧屈膝，脚跟贴地交替向前滑，腰盆保持稳定。",body)],
 "侧桥":[option("knees","屈膝侧桥","防滑垫或肘垫","前臂和膝支撑，抬髋至肩髋膝成线，两侧按较弱侧计时。",body)],
 "平板支撑":[
  option("long","长杠杆平板支撑","防滑垫，徒手","从标准前臂平板开始，肘略向肩前移。轻收臀、肋骨不外翻，保持呼吸，腰不下塌。肩腰不适立即停。",{...body,low:15,range:"15–30秒",loadHint:"进阶可选。先试15秒，预留5–10秒稳定余力，不在背上加片。",warning:"只替换本组，不与标准版叠加。疲劳时可保留标准版。"}),
  option("knees","跪姿平板支撑","防滑垫","以前臂和膝支撑，肩髋膝成线，正常呼吸。",body)],
 "坐姿肩推":[
  option("machine","独立臂肩推","有靠背的独立臂肩推机","两手同时从舒适肩高推起，腰贴靠垫，给后面推胸留力。",{loadHint:"先用轻档，若独立挂片记录单侧外加重量。"}),
  option("db","坐姿哑铃肩推","有靠背的稳固训练凳和哑铃","肩部舒适范围内推起，不挺腰，无法稳妥起落就跳过。",{loadHint:pair})],
 "反向飞鸟":[
  option("db","胸托哑铃反向飞鸟","上斜训练凳和一对轻哑铃","胸贴垫，肘微屈，手臂向两侧打开，不耸肩。",{loadHint:pair}),
  option("band","弹力带水平拉开","轻阻力弹力带","双手在胸前握带，向两侧平拉，慢放，不向面部拉。",body)],
 "绳索弯举":[
  option("db","双臂哑铃弯举","一对轻哑铃","肘贴近身体，双手同时弯举，控制下放。",{loadHint:pair}),
  option("machine","器械弯举","肱二头肌弯举机","上臂贴紧支撑垫，肘对准转轴，慢慢放下。")],
 "史密斯罗马尼亚硬拉":[
  option("db","哑铃罗马尼亚硬拉","一对哑铃，先请教练确认髋铰链","双膝微屈，髋向后移，哑铃贴腿。背部稳定，伸髋站起，不向后仰。",{loadHint:pair}),
  option("roman","45°山羊挺身","45°罗马椅，髋褶露出垫边，稳固脚踝","先确认器械设置，以髋部为轴俯身，抬至身体成直线即停，不反弓。",{loadHint:"先徒手，能稳定完成后再胸前抱轻片。只记额外重量，徒手留空。",warning:"后侧备选，与硬拉二选一，不额外加组。"})],
 "扶架单腿站":[option("tandem","扶墙前后脚站立","稳固墙面","一前一后站稳，扶墙保持平衡，换前脚分别计时。",body)],
 "原地低抬腿走":[option("walk","室内平地慢走","无障碍平地","保持能交谈的速度，与并步交替。",body)],
 "小幅左右并步":[option("shift","扶稳左右移重心","固定扶手","双脚不离地，小幅左右转移重心，不扭膝。",body)],
 "死虫式":[option("heel","简化死虫式（脚跟点地）","防滑垫","头肩贴垫，双臂不动，交替下放屈膝腿，脚跟不必碰地。",body)]
};

export function optionsFor(group,original) {
 return /^D[1-6]$/.test(group) && Object.hasOwn(choices,original.name) ? choices[original.name] : [];
}
export function resolveChoices(group,originals,ids,picturesFor) {
 if (!Array.isArray(ids) || ids.length!==originals.length) throw Error("备选记录长度不符");
 const result=originals.map((original,i)=>{
  if (ids[i]===null) return original;
  const alt=optionsFor(group,original).find(item=>item.id===ids[i]);
  if (!alt) throw Error("备选动作无法识别，请保留原记录");
  const e={...original,advance:"",...alt,replaces:original.name,images:picturesFor(alt.name)};
  if (e.bilateral&&!original.bilateral) e.target=e.target.replace(/(\d+–\d+次)/,"每侧$1");
  if (!alt.loadHint) {
   e.loadHint=e.weighted?"从轻档重新试重，首次留3–4次余力，不照搬原重量。":
    e.unit==="秒"?"徒手，姿势失稳前结束，留5–10秒余力。":"动作轻松可控，先缩小幅度，稳定后再增加次数。";
  }
  if (alt.range) e.target=alt.range+" × "+original.sets+" 组";
  return e;
 });
 if (new Set(result.map(e=>e.name)).size!==result.length) throw Error("本次已安排同一个动作，请选择其他备选，不要重复加组。");
 return result;
}
