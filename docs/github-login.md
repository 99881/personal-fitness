# GitHub 登录部署

当前 GitHub Pages 继续使用现有的本机保存和补交功能。登录版本部署到 Vercel，在同一域名下提供网页与 API，避免手机浏览器阻止跨站 Cookie。两个域名的本机记录独立，原手机记录需在原 Pages 地址补交。

## 部署准备

使用 Vercel 个人 Hobby 方案导入此仓库，部署本分支。仓库根目录已有 vercel.json，构建会复制 web 和 assets，API 文件不会进入公开静态目录。暂未配置授权时，网站仍可正常训练和保存。

获得固定生产域名后，在 GitHub 创建私人 GitHub App，仅为 personal-fitness 仓库授予 Issues 读写和必需的 Metadata 只读权限。关闭 Webhook，不申请 Contents 权限。安装范围仅选这个仓库。

应用主页填写生产域名。用户授权回调填写 https://你的生产域名/api/auth?action=callback，完整保持一致。保留用户令牌过期功能。

在 Vercel 项目 Production 环境中配置下列变量，Client Secret 与 Session Secret 使用私密变量，随后重新部署。

| 变量 | 值 |
|---|---|
| APP_ORIGIN | 固定的 https 生产源，不带末尾斜杠或路径 |
| GITHUB_CLIENT_ID | GitHub App 的 Client ID |
| GITHUB_CLIENT_SECRET | GitHub App 的 Client Secret |
| SESSION_SECRET | 由 node:crypto randomBytes(32).toString('hex') 生成的64位十六进制随机值 |

不要将密钥填写到仓库、聊天消息、构建日志或任何 NEXT_PUBLIC 等前端公开变量。预览域名没有生产会话，若要测试预览需单独配置对应回调及密钥。

## 操作与验证

点击使用 GitHub 登录，GitHub 授权后返回网站。会话保存在最长30天的 Secure、HttpOnly、SameSite=Lax 加密 Cookie 中，短期 GitHub 凭证到期后使用刷新凭证轮换。个人 Token 入口仍兼容，但不保存个人 Token。登录状态失效时原表单和本机数据保留。

服务端固定核对账号99881的数字ID，仅可创建本仓库的训练 Issue。提交重建公开数据，身体反馈、感受及备注被排除。数据保持 kg、lb、档位和未知单位的原始语义，单日及批量补交均支持。

真实上线验收须在 Production 完成登录、提交一条由用户确认的训练记录、核对 Issue 回执、刷新恢复登录及退出。当前仓库中的测试使用模拟 GitHub 响应，不会创建测试 Issue。

运行 node tests/github-login.mjs，并执行原有 tests 中的各测试文件。服务器不记录令牌及授权回调参数。若需要撤销所有会话，轮换 SESSION_SECRET；单台设备退出只清除该设备 Cookie，可在 GitHub 的应用授权设置撤销应用权限。

## 平台与资料

- https://vercel.com/docs/plans/hobby
- https://vercel.com/docs/functions/runtimes/node-js
- https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app

当前改动是待账号注册和授权配置的部署准备，尚未替换线上 GitHub Pages。
