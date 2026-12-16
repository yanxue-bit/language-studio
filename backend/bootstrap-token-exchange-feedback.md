# 所有者初始化：真实授权码交换仍失败

当前公开后端：`https://bfszydxfpbu6w.kimi.site`

当前已发布版本：`1a27a4c2-8662-8c44-8000-0000fbdbc243`

## 所有者真实操作结果

2026-12-15 23:47（本地时间），所有者从管理员登录页进入首次初始化，在 Kimi 授权页点击“授权”后，浏览器已经到达公开 HTTPS callback，但页面返回：

```json
{"error":{"code":"OAUTH_TOKEN_EXCHANGE_FAILED","message":"平台授权码交换失败，请重新发起授权"}}
```

这不是伪造 code 测试，而是所有者本人的真实全新授权流程。授权 code、state、nonce 不记录在本文件中，也不能复用。

## 请诊断并修复

1. 优先读取这次真实失败对应的服务端安全日志，确认上游 token exchange 的实际 HTTP 状态、错误类别和请求阶段；不要输出或记录 code、token、APP_SECRET、会话秘密或上游敏感响应正文。
2. 核对当前平台实际要求的 token endpoint、HTTP method、Content-Type、client authentication 方式、参数名，以及 token exchange 的 redirect_uri 是否与授权请求完全一致。当前远程检查曾观测到上游 HTTP 400；不能继续仅靠伪造 code 的预期失败作为修复验收。
3. 检查部署 artifact 实际使用的 OAuth 配置来源。若公开部署缺少必需配置或配置不适用于该应用，请明确说明平台支持的修复方式；不要硬编码或输出秘密。
4. 保留公开 HTTPS callback、state、nonce、一次性 code、所有者身份校验、bcrypt 和管理员独立权限。不得绕过所有者校验，不得创建默认管理员密码。
5. 不改变现有普通用户、学习进度、活动、其他 API、CORS 和真实用户数据；不要轮换真实用户备用码。
6. 增加能区分“配置缺失／上游拒绝／响应格式不匹配”的安全错误码与日志，但不得泄露秘密。
7. 运行构建和可行的本地契约测试，保存一个新的 publishable website version，返回 version ID、真实根因、修改点及验证边界。本地 agent 会发布；所有者本人会重新完成真实授权，不要索取或代替设置管理员密码。
