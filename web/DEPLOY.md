# GitHub-only 手机训练 V1.1（公开仓库版）

仓库现为 Public。训练计划、历史记录、Issues 和提交历史均公开；不得填写不希望公开的信息或任何密钥。

## 免费部署
1. [Pages 设置](https://github.com/99881/personal-fitness/settings/pages)：Source 选 Deploy from a branch，Branch 选 gh-pages，目录 /(root)，保存。
2. 网站地址以设置页面为准，通常为 https://99881.github.io/personal-fitness/。
3. 手机浏览器打开网站，直接查看当天计划，无需 Token；训练后填写实际完成量、反馈，点击提交生成草稿，在 GitHub 登录账号确认创建 Issue。较长正文可复制粘贴。
4. 历史列表仅展示仓库所有者 99881 发布的训练打卡 Issues，旧 Markdown 档案另有入口。请使用自己的 99881 账号提交。

## 可选直接提交
可使用仅授权 personal-fitness 的短期 fine-grained PAT，Issues: Read and write，Contents: Read-only，Metadata: Read-only。网页内存保存，不写入文件、URL 或浏览器持久存储，刷新即丢失。不把 Token 发给聊天或提交到仓库。默认不需要 Token。

## 发布与限制
main/web/ 是源码，gh-pages 是静态发布分支。无服务器、数据库或 Cloudflare。GitHub Pages 免费支持公开仓库。匿名 API 访问有频率限制；需要联网。当前无离线打卡、无后台提醒。网页提交草稿不表示已经保存，必须在 GitHub 完成提交。实际手机端及 Pages 启用后需验收。

## V1.2 训练计划库
独立计划页包含8周总览及A/B/C组完整图文计划。今日打卡页默认显示动作图。读取 main 失败时使用发布时生成的 plan-snapshot.json；仓库内图片随 gh-pages 一起发布，第三方图片仍依赖原站。更新计划后若需刷新备份，重新生成快照并发布。