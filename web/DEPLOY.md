# GitHub-only 手机训练 V1.0

## 不部署也能打卡
登录 GitHub，打开 https://github.com/99881/personal-fitness/issues/new?template=training-log.yml ，提交表单。记录保存在私有仓库 Issues。

## GitHub Pages 网页
个人私有仓库 Pages 通常需要 GitHub Pro 等支持该功能的套餐。网站本身可能公开，因此只发布隔离的 gh-pages 分支，不发布 main、训练计划、历史记录或凭证。
1. 仓库 Settings → Pages → Deploy from a branch → gh-pages / (root) → Save。
2. 网站地址以设置页面为准，通常为 https://99881.github.io/personal-fitness/。
3. 在 GitHub 创建仅授权 personal-fitness 仓库的 fine-grained PAT，权限为 Contents: Read-only、Issues: Read and write、Metadata: Read-only（自动），选择短期有效期。
4. 手机网页输入 Token，连接后读取当前 Markdown 训练计划、当日组别和图片；填写实际完成量、身体反馈后提交独立 Issue。
5. 浏览器添加到主屏幕（支持程度依浏览器而异）。

无服务器、无数据库、无 Cloudflare。程序不持久化 Token，仅内存使用；刷新需重新输入，不要在聊天中发送 Token。只有 api.github.com 请求携带凭证。第三方图片请求可能暴露普通网络访问元数据，不携带凭证。使用前确认站点及源码可信。

## 限制
需要联网，未实现离线打卡或后台提醒。历史查看最近100条 Issue，原 Markdown 档案另有入口。提交成功后在本次页面禁用重复提交；新提交独立保存，不覆盖历史。未实际启用 Pages 或使用手机端真实 Token 完成端到端测试前，不应视为已上线。
