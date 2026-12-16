# 所有者初始化：真实授权确认自定义 redirect_uri 被平台拒绝

当前已发布版本：`1a27a6dc-2882-82bf-8000-00003e0e0cdc`

公开后端：`https://bfszydxfpbu6w.kimi.site`

## 最新真实结果

所有者本人重新完成全新授权后，公开 callback 返回：

```json
{"error":{"code":"OAUTH_REDIRECT_URI_REJECTED","message":"平台拒绝了本次授权回调地址，请重新发起授权"}}
```

授权请求和 token exchange 已经使用 state 中绑定的同一个值：

`https://bfszydxfpbu6w.kimi.site/api/admin/bootstrap/callback`

但上游仍明确拒绝 redirect_uri。因此“只要授权与交换相等即可”的假设不成立，不能再让所有者重复尝试这个自定义 callback。授权 code、state、nonce 不记录在本文中，也不能复用。

## 必须改变修复路线

1. 检查这个 website artifact 已有的官方/内置 Kimi OAuth 集成，尤其是现有 `/api/oauth/callback`、`api/kimi/*`、session 和平台登录路由，确认平台为此 App ID 实际允许/注册的回调机制。
2. 优先复用平台已有的 `/api/oauth/callback` 或官方支持的登录流程，再通过受签名 state 或服务端 pending intent 安全返回管理员初始化页面。不要再假设任意 `/api/admin/bootstrap/callback` 会自动被平台接受。
3. 如果平台只允许固定 callback，就严格使用固定 callback；如果平台不支持自定义 returnTo，请使用服务端保存的一次性初始化意图。不得绕过 owner 校验，不得仅靠前端的“已登录”状态创建管理员。
4. 同时核实 token endpoint 使用的 client_id、client_secret 属于同一个网站 App，以及客户端认证方式与平台现有 OAuth 集成一致。不要输出秘密或上游敏感响应正文。
5. 保留所有者身份校验、一次性 state/nonce、bcrypt、独立管理员权限、普通用户数据、其他 API 和 CORS。不要设置默认管理员密码，不要轮换真实用户备用码。
6. 如果平台能力确实无法支持这个初始化流程，请明确报告具体限制和可用的官方替代路径，不要继续用伪造 code 测试冒充真实成功。
7. 构建并保存新的 publishable website version，返回 version ID、实际采用的 callback 路由、与平台注册机制一致的证据、测试结果及仍需所有者验收的边界。

本地 agent 负责发布。未经授权真实验收，不得声称初始化已完成。
