# V2.7.1 · 本机日历和复制补交
将 index.html、app.js、calendar.js、style.css 一起发布到 gh-pages 根目录。保留原有键、计划和快照。通过 decodeLocalRecord 读取本机数据，以 submittedRecordKey 合并公开记录。浏览器只在本地生成补交文本，复制不发起写入请求。
运行 node tests/calendar.mjs 和其他原有测试。用移动端浏览器检查本机与云端重复、同课差异、拒绝剪贴板权限、跨日合并、离线重试和复制前数据变化。

# V2.7.0 · 健身日历
将 index.html、app.js、calendar.js、style.css 一同发布到 gh-pages 根目录。入口为 #calendar。保留原有计划、快照和记录键。
日历沿用原提交查重逻辑，按页读取仓库所有者的公开训练打卡 Issue，支持单日和批量 JSON。以记录的 date 为准，按实际组数统计，单侧缺失的组单独显示。打开或刷新日历只读取数据，无需另行提交。接口不可用时可继续使用本机记录。
运行 node tests/calendar.mjs 及原有测试。浏览器检查跨年翻月、替换动作、空白日期、离线重试和手机宽度。

# V2.6.2 · 备选动作
发布 app.js、alternatives.js、index.html、style.css 到 gh-pages 根目录。主计划、快照和日期键不变。仅 D1–D6 的数字动作行启用备选，原始动作数组独立保留。原记录无 substitutions，选用备选时存入按原顺序排列的 ID 数组，未换项为 null，签名取实际动作。目录 ID、名称和字段布局应保持稳定，变更既有定义需保留旧定义并分配新 ID。
恢复和补交均先按白名单解析，再校验实际动作签名和单位。旧客户端遇到不同签名暂停覆盖。提交字段 name 为实际动作，replaces 为原动作。备选按钮不进入 values。仅有本地测试数据，不在生产环境提交测试打卡。
验证：node tests/alternatives.mjs 以及下列原有测试。

# V2.6.1 · 负重单位
沿用原计划键和 values 顺序。全公斤记录与原格式相同，其他记录以 units: 标记签名，weightUnits 按动作排列，自重为 null。旧客户端无法按公斤误读新版非公斤记录。公开记录保留原有次数或秒数的 unit，公斤使用 weightKg，其他负重使用 weightValue 与 weightUnit（lb、level、unknown）。未填重量仍为 weightKg: null。切换单位不换算数字。

# V2.6.0 · 训练顺序、器械、选重与进阶
现行周一至周六使用 D1v260 至 D6v260。原 D1/D2/D4/D5v255、D3v258、D6v24 经各日 v2510 别名读取原样冻结的 plan-history2510.json。周三两版都是20条，动作、顺序和重量字段不同，禁止按条数套用。周日和临时课保持原键。新会话键 last260 避免旧会话按当前课程重放，历史记录从同日提示或本机历史进入。选重自查在 guide 内，不进入原始表单、打卡或补交数据。

Markdown 正式动作表末四列依次是加重所需末组 RIR、自重进阶、选重提示和器械。先保留旧快照并分配新版本，再运行 node scripts/sync-plan.mjs 同步周一至周六和总表。旧快照不可覆盖。发布时 web/progression.js 须与 app.js 一起发布。

验证命令
```sh
node --check web/app.js
node --check web/progression.js
node scripts/sync-plan.mjs --check
for test in tests/*.mjs; do node "$test" || exit 1; done
```

# V2.5.10 · 提交链路复查
本次不改计划快照或原存储键。待补记仅来自原values中非空有效实际量，用户明确确认后检查raw是否仍一致，先写fitness:completion-backup:副本，再为对应false位置改true；不以placeholder或重量推定完成。错误/草稿显示在独立补交区，选择跨历史列表重绘保留。
单日与批量核对owner创建的训练Issue（支持schema1与schema2），对日期/计划SHA/动作目标/实际组次重量做规范比较，忽略提交时间；网络失败时允许草稿、保留风险提示。草稿优先复制给助手，网页不自动发送聊天，不新增后台密钥或持久Token。单日busy在异步核重前设置，草稿无需额外写入确认，真实POST仍确认；编辑版本变化时重开提交能力。
验证：node tests/wednesday-update.mjs、node tests/regular-default.mjs、node tests/batch-submission.mjs、node tests/single-submission.mjs；node --check web/app.js。

# V2.5.9 · 默认常规，兼容原入门记录
移除phase/phaseLabel DOM与事件。stageFor默认有分阶段历史定义的课程为4，固定课程为3；仅selectGroup显式传入已保存stage时读原组次。旧键及signature不改，同日阶段3可由历史或提示入口打开。last259只恢复显式记录上下文，旧last20不迁移为新训练默认值。无计划快照变更。批量提交从原本机key读取，按签名及字段布局验证历史版本/阶段，只输出已勾选组次及重量；7项身体反馈、动作感受和备注不公开。不改写本机记录。无Token生成预填Issue草稿（长正文手动复制），已授权时只POST一个合并Issue，成功后禁止重复点交；真实入库以GitHub成功回执为准。

# V2.5.8 · 六动作核心与择一主项
冻结原快照为plan-history257.json，D3v257原数组按冻结定义读取，当前D3v258使用6动作及新增左右字段；不得套用旧数组。常规16组对应20条、入门12组对应16条，热身拉伸不计进度。主项使用一个通用名称与一套组数/重量字段，双向机/绳索二选一，备注实际版本；不是重复加练。新增dead-bug-heel-tap.svg及原作者视频映射，保留所有历史快照、图片与视频。其余训练日及临时计划不变。

# V2.5.7 · 周三双向卷腹机
仅修改现行gym3、overview对应快照。冻结plan-history256.json（V2.5.6），D3v256继续读取原D3v256键，当前D3使用D3v257。新增重量输入后不得把旧垫上反卷数组套入新机型；当天旧记录同时提供V2.5.6与更早版本入口。其余训练日、临时课和历史文件不改。新图dual-abdominal-crunch.svg为原创示意；视频n7BVPqR-Hhc由制造商发布，只参考正向，具体设置按现场机型确认。

# V2.5.6 · 周三易操作替换
仅修改现行gym3与overview对应快照。冻结plan-history255.json（V2.5.5），D3v255别名读取原D3v254键，当前D3使用D3v256。新俄罗斯转体为左右合计16–20次、非双侧数组；正式14条。旧周三17条按冻结定义恢复，不改写数据。其他训练日及1月1日临时课、历史快照保持原样。新图russian-twist-feet-down.svg，原作者NASM视频由官方来源确认；垫上反卷沿用已发布垫上图与动画。

# V2.5.5 · 四日训练修订
仅更新 gym1/2/4/5.md 和 overview.md 对应快照条目；冻结原V2.5.4快照 plan-history254.json，历史 D1v24/D2v252/D4v24/D5v23 分别由 D1v254/D2v254/D4v254/D5v254 归档映射恢复；新四日独立 v255。当天旧记录直接入口保留其原组次及字段，绝不套用到新版。周三 D3v254、周六 D6v24、周日 D7v19 与临时 D5home20270101 保持原键。原有图片、视频、其他历史文件不变。

# V2.5.4 · 周三三阶段核心
仅当期 gym3.md 和 overview.md 对应快照条目变化；热身和拉伸行用非数字序号，不进入正式动作/打卡数组。冻结 plan-history253.json 为原V2.5.3快照，D3v253 别名恢复原D3v23记录；当前D3v254独立。新动作示范图、站内原创无声MP4及原作者视频入口随部署；所有其他日与1月1日临时课、历史定义不变。

# V2.5.3 · 一次性居家臀腿
计划快照额外包含 plans/home-2027-01-01.md，作为仅2027-01-01生效的一次性计划，后续发布需保留该定义和 D5home20270101 记录键以恢复当日历史；正常七日及原 D5v23 记录键不变。可用 `?date=2027-01-01` 打开临时计划。

# V2.5.2 · 周二臀推替换提踵
当期计划 gym2.md 与 overview.md 对应快照条目同步更新。冻结原 V2.5.1 快照 plan-history251.json；老周二 D2v23 记录通过 D2v251 历史别名恢复，新周二 D2v252 独立存储。周二提踵置于最后可选加练，不计正式完成率；其他记录键、图片及视频不变。

# V2.5.1 · 周二动作要领
仅计划 gym2.md 内容与当期快照的对应条目同步更新；动作组次、历史快照、存储键、图片及视频资源不变。手机当日和动作详情分别展示四段动作要领。

# V2.5 · 动作视频

发布 exercise-videos.js 与 video/ 中两段原创无声图解，其他视频只通过原作者提供的官方播放器展示，不复制第三方视频。今日与每周课程均使用同一动作映射，示范不改变记录字段或存储键。视频层仅在主动选择后创建单个媒体元素。

# V2.4 训练站发布
GitHub Pages 从 gh-pages 根目录发布。main 保存计划及源码。当前只使用 plans/ 下7天计划和 overview.md；web/plan-snapshot.json 必须与上述8份文件一致。应用与快照用同一版本缓存参数。历史快照 plan-history.json、plan-history18.json、plan-history19.json、plan-history20.json、plan-history22.json 保持不变，新冻结 plan-history23.json（V2.3 原快照）；仅周一、周四与周六采用新 v24 键；旧周六 v19 键按V2.3快照恢复。可选核心不计入当日主计划完成率。旧打卡按版本专用键恢复，不将旧数组套入新动作。

发布时将 web/ 运行文件和已引用的动作图片同步到 gh-pages 根目录；手机验收包括七日动作、计划总览、勾选、实际值、保存、刷新、历史兼容和配图加载。默认无需 GitHub 登录，公开提交必须由使用者主动确认。

