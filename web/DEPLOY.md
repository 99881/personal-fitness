# V2.5 · 动作视频

发布 exercise-videos.js 与 video/ 中两段原创无声图解，其他视频只通过原作者提供的官方播放器展示，不复制第三方视频。今日与每周课程均使用同一动作映射，示范不改变记录字段或存储键。视频层仅在主动选择后创建单个媒体元素。

# V2.4 训练站发布
GitHub Pages 从 gh-pages 根目录发布。main 保存计划及源码。当前只使用 plans/ 下7天计划和 overview.md；web/plan-snapshot.json 必须与上述8份文件一致。应用与快照用同一版本缓存参数。历史快照 plan-history.json、plan-history18.json、plan-history19.json、plan-history20.json、plan-history22.json 保持不变，新冻结 plan-history23.json（V2.3 原快照）；仅周一、周四与周六采用新 v24 键；旧周六 v19 键按V2.3快照恢复。可选核心不计入当日主计划完成率。旧打卡按版本专用键恢复，不将旧数组套入新动作。

发布时将 web/ 运行文件和已引用的动作图片同步到 gh-pages 根目录；手机验收包括七日动作、计划总览、勾选、实际值、保存、刷新、历史兼容和配图加载。默认无需 GitHub 登录，公开提交必须由使用者主动确认。
