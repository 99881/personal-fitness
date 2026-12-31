// A self-check only. Keep these controls outside the serialized workout fields.
export function evaluateLoad({threshold, effort, performance, recovery, previous, budget}) {
 if (recovery === "pain") return "停止相关动作，疼痛未消退前不加重。";
 if (performance === "low") return "先休足，仍达不到下限或动作变形就降一档。若连续两次影响后项，下次先减前项一组。";
 if (recovery === "new") return "新动作或恢复期先轻档，留3–4次余力，熟悉后再进阶。";
 if (recovery !== "ok") return "先维持，等确认当日和次晨都恢复正常再评估。";
 if (effort === "" || !performance) return "请选择完成情况和末组余力。";
 if (Number(effort) < threshold) return "末组余力不足，先不加重。必要时降档，给后续动作留力。";
 if (performance !== "top") return "维持重量，先把各组次数逐步做到上限。";
 if (previous !== "yes") return "本次达标。相同条件下连续两次达标后再加重。";
 if (budget !== "ok") return "先核对本次加重名额。一次最多两项，下肢大项只加一项。";
 return "下次可尝试最小档（通常增加2.5%–5%），从次数下限做起，不加组。档距过大就维持，达不到下限就退回原档。";
}

export function appendCoach(host, exercises, make) {
 const weighted = exercises.filter(e => e.weighted && e.minRir);
 if (!weighted.length) return;
 const panel = make("details", null, "coach");
 panel.append(make("summary", "选重与加重自查"), make("p",
  "先用轻档试到次数下限，初次留3–4次余力。RIR 是还能规范完成的次数。按同一器械、设置、重量和顺序比较，双侧看较弱侧。此处仅供自查，不保存或提交。"));
 function choose(title, options) {
  const label = make("label", title), select = make("select");
  for (const [value, name] of options) {
   const option = make("option", name);
   option.value = value;
   select.append(option);
  }
  label.append(select);
  panel.append(label);
  return select;
 }
 const exercise = choose("动作", weighted.map((e,i) => [String(i),e.name]));
 const hint = make("p");
 panel.append(hint);
 const controls = {
  performance: choose("本次正式组", [["","请选择"],["low","低于下限或动作变形"],["range","在范围内，未全部到上限"],["top","每组都到上限且动作稳定"]]),
  effort: choose("末组余力", [["","请选择"],["0","0 次"],["1","1 次"],["2","2 次"],["3","至少 3 次"]]),
  recovery: choose("恢复与熟悉度", [["","待确认或恢复不足"],["new","新动作或恢复期"],["pain","出现疼痛"],["ok","动作熟悉，当日及次晨正常"]]),
  previous: choose("上一次同条件也达标？", [["","否或不确定"],["yes","是，次数、余力和恢复均达标"]]),
  budget: choose("下次加重安排", [["","已达上限或待确认"],["ok","还有名额，下肢大项不重复加重"]])
 };
 const output = make("p", null, "notice");
 output.setAttribute("aria-live", "polite");
 function update() {
  const e = weighted[Number(exercise.value)];
  hint.textContent = e.target + " · 末组 RIR ≥ " + e.minRir + "。" + e.loadHint;
  const answers = Object.fromEntries(Object.entries(controls).map(([k,v]) => [k,v.value]));
  output.textContent = evaluateLoad({...answers, threshold:e.minRir});
 }
 exercise.onchange = () => {
  for (const select of Object.values(controls)) select.value = "";
  update();
 };
 for (const select of Object.values(controls)) select.onchange = update;
 panel.append(output);
 host.append(panel);
 update();
}
