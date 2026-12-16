# 所有者初始化回调修复

当前已发布版本：`1a279f64-5f32-8ec2-8000-00008c1d7312`
公开后端：`https://bfszydxfpbu6w.kimi.site`

## 实际故障

在真实浏览器打开 `GET /api/admin/bootstrap`，会正确进入 Kimi 授权页；用户点击“授权”后，浏览器跳到：

`http://app-bfsydxfpbuw-vmpkwkdoaa.cn-beijing-vpc.fcapp.run/api/admin/bootstrap/callback?...`

该内部 HTTP 地址在浏览器中只显示空白错误页，`document.readyState=complete`、`body` 为空、`origin=null`，因此无法进入管理员凭证设置表单。已经连续两次使用全新授权流程复现。授权 code 和 state 不在本反馈中保留，也不能复用。

## 需要修复

1. OAuth `redirect_uri` 与实际回调必须使用浏览器可访问的公开 HTTPS 地址：`https://bfszydxfpbu6w.kimi.site/api/admin/bootstrap/callback`，或使用平台支持的等价公开回调配置。不要把内部 VPC 主机名或 HTTP 地址返回给浏览器。
2. 建议正确读取受信任代理的公开协议/host，或使用服务端公开 base URL 配置；不要仅靠前端重写地址。
3. 保留现有 state、nonce、一次性 code、所有者身份校验和安全凭证初始化机制。不要创建默认管理员密码，不要输出或硬编码秘密。
4. 不改变现有用户、学习进度、活动、普通用户 API、管理员 API 和 CORS 合同；保留所有真实用户数据，不轮换任何真实用户备用码。
5. 修复后实际检查 `/api/admin/bootstrap` 的授权重定向，确认 `redirect_uri` 是上述公开 HTTPS 回调，不再是内部 HTTP 地址。保存一个新的 publishable website version，返回新 version ID、变更和实际验证结果。

本地 agent 会负责发布新版本，并由所有者本人完成授权及管理员密码设置；不要在远程对话中代替所有者设置或索取管理员密码。
