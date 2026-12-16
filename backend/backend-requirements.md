# 韩语自习室：多用户账户与独立管理员 API 合同

## 目标与边界

为现有本地 React + TypeScript + Vite 浏览器应用构建独立后端，不要重建前端。需要真实持久化数据库、服务端鉴权和跨用户数据隔离，不使用内存数据、浏览器 localStorage 或 mock 响应代替数据库。

这是将被公开部署的 standalone API，但“公开部署”不代表数据公开。所有 `/api/me/*` 必须要求普通用户 Bearer token，所有 `/api/admin/*` 必须要求独立管理员 Bearer token。普通用户 token 绝不能访问管理员接口，管理员账号与普通用户账号分表或采用等价且可靠的角色隔离。

不要在代码中硬编码管理员账号、密码、token 签名密钥或加密密钥。启动/初始化管理员所需配置名：`ADMIN_USERNAME`、`ADMIN_PASSWORD`、`TOKEN_SECRET`。如果平台支持密钥配置，请说明配置步骤；不要生成或展示真实秘密。不要用默认密码。若平台无法配置秘密，请明确报告，不要假装管理员初始化已完成。

## CORS 与运行约束

- 支持 `Authorization: Bearer <token>`、`Content-Type: application/json`。
- 支持所有实际使用的方法和 OPTIONS 预检。
- 开发来源：`http://localhost:7100`、`http://127.0.0.1:7100`，以及开发预览可能重映射的 localhost/127.0.0.1 端口。
- 生产前端来源通过 `FRONTEND_ORIGINS`（逗号分隔）配置；不要用同时允许 credentials 的通配符。
- 不依赖跨域 Cookie；前端使用 Bearer token。
- 时间使用 ISO 8601 UTC；在线判定为 `lastSeenAt` 距服务端当前时间不超过 75 秒。
- 所有错误统一为 HTTP 状态码 + `{"error":{"code":"STRING","message":"人类可读信息"}}`。
- 密码使用 Argon2id 或 bcrypt 等合适算法加盐哈希，禁止明文与纯 SHA-256。
- token 应为高熵随机 token 或安全 JWT；数据库只保存 token 哈希（若使用随机 token）。普通会话有效期 7 天，管理员会话有效期 12 小时。
- 登录、注册、恢复密码接口需有合理速率限制；校验请求体大小和字段长度。

## 数据模型

### User

- `id`: UUID/string，服务端生成
- `username`: 2–32 字符，去空格，唯一（大小写不敏感）
- `passwordHash`: 永不通过 API 返回
- `recoveryCode`: 注册时服务端使用密码学安全随机数自动生成，恰好 4 位，字符集 `a-z0-9`；普通用户注册/登录响应不返回；仅管理员用户列表/详情返回
- `koreanName`: 2–8 个韩文音节
- `nameSource`: `manual` 或 `pinyin`
- `pinyin`: 可选字符串
- `avatar`: 字符串，默认随机 emoji 之一即可
- `favoriteKpop`, `favoriteDrama`, `favoriteFood`: 字符串，默认空
- `createdAt`, `lastSeenAt`: ISO 时间
- `lastPage`: 字符串，默认 `dashboard`

### StudyProgress（每个用户一份）

字段与现有前端一致：

```json
{
  "startDate": "ISO date",
  "studyDate": "YYYY-MM-DD",
  "studySeconds": 0,
  "studyHistory": {"YYYY-MM-DD": 0},
  "dailyGoal": 20,
  "goal": "conversation",
  "translationLanguage": "zh",
  "showTranslations": false,
  "jamoRatings": {},
  "vocabRatings": {},
  "grammarDone": [],
  "dialogueDone": [],
  "topikAnswers": {}
}
```

服务端需要拒绝过大的 JSON、错误类型和负数时长。注册时自动创建默认进度。

### Activity

- `id`, `userId`, `type`, `page`, `summary`, `createdAt`
- 心跳在页面变化时记录活动；显式活动接口用于学习动作。
- 管理员详情返回该用户最近 50 条，按时间倒序。

## API 合同

### 健康检查

`GET /api/health` → 200 `{ "status": "ok", "database": "up" }`

### 注册与登录

`POST /api/auth/register`

请求：
```json
{
  "username":"tester",
  "password":"secret1",
  "koreanName":"왕서연",
  "nameSource":"pinyin",
  "pinyin":"wang xiaoming",
  "avatar":"🦊",
  "favoriteKpop":"",
  "favoriteDrama":"",
  "favoriteFood":""
}
```

成功 201：
```json
{"token":"USER_TOKEN","user":{"id":"u1","username":"tester","koreanName":"왕서연","nameSource":"pinyin","avatar":"🦊","favoriteKpop":"","favoriteDrama":"","favoriteFood":"","createdAt":"ISO","lastSeenAt":"ISO","lastPage":"dashboard"}}
```

响应不得包含 `recoveryCode` 或密码哈希。重复用户名 409 `USERNAME_EXISTS`，非法输入 400。

`POST /api/auth/login` 请求 `{username,password}` → 200 同样的 `{token,user}`；错误凭证 401 `INVALID_CREDENTIALS`。

`POST /api/auth/logout`（用户 token）→ 204，撤销当前 token。

`GET /api/auth/me`（用户 token）→ 200 `{user}`。

`POST /api/auth/recover`（无需 token）：
```json
{"username":"tester","recoveryCode":"a1b2","newPassword":"newsecret"}
```
- 验证用户名 + 当前备用码。
- 成功 200 `{"ok":true,"recoveryCodeRotated":true}`，更新密码哈希、撤销该用户全部会话并生成新的四位备用码。
- 错误 401 `INVALID_RECOVERY`。
- 新备用码仍只通过管理员接口可见。

### 个人资料、进度与活动

`PATCH /api/me/profile`（用户 token）可更新 `koreanName,avatar,favoriteKpop,favoriteDrama,favoriteFood` → 200 `{user}`。

`GET /api/me/progress` → 200 `{progress}`。

`PUT /api/me/progress` 请求 `{progress}` → 200 `{progress}`，只覆盖当前用户的数据。

`POST /api/me/heartbeat` 请求 `{ "page":"grammar", "localDate":"2026-12-15" }` → 200 `{online:true,lastSeenAt:"ISO"}`。更新服务端 `lastSeenAt,lastPage`；页面变化时写 Activity。

`POST /api/me/activity` 请求 `{ "type":"vocabulary_rating", "page":"vocabulary", "summary":"已掌握单词 사과" }` → 201 `{activity}`。限制 summary 200 字符。

### 独立管理员认证

`POST /api/admin/login` 请求 `{username,password}` → 200 `{token:"ADMIN_TOKEN",admin:{id,username}}`。管理员凭证来自安全初始化配置，普通用户账号即使知道密码也不能获得管理员角色。

`GET /api/admin/me`（管理员 token）→ 200 `{admin}`。

`POST /api/admin/logout` → 204。

### 管理员总览与用户活动

`GET /api/admin/overview` → 200：
```json
{"totalUsers":2,"onlineUsers":1,"activeToday":2,"lastUpdatedAt":"ISO"}
```

`GET /api/admin/users?query=&status=all&page=1&pageSize=50`
- `status` 支持 `all|online|offline`。
- 200：
```json
{
  "users":[{
    "id":"u1","username":"tester","koreanName":"왕서연","avatar":"🦊",
    "favoriteKpop":"","favoriteDrama":"","favoriteFood":"",
    "createdAt":"ISO","lastSeenAt":"ISO","lastPage":"grammar","online":true,
    "recoveryCode":"a1b2","studySecondsToday":600,
    "vocabKnown":12,"grammarDone":5,"topikAnswered":3
  }],
  "pagination":{"page":1,"pageSize":50,"total":2}
}
```

`GET /api/admin/users/{id}` → 200 `{user,progress,activities}`；`user` 含 `online` 和 `recoveryCode`，`activities` 最近 50 条。其他用户的普通 token 不得访问。

`POST /api/admin/users/{id}/recovery-code` → 200 `{recoveryCode:"new4"}`，为该用户重新生成四位码并撤销其全部会话。

未认证访问受保护接口 401；普通用户访问管理员接口 403；不存在资源 404。

## 必须实际执行的验收案例

1. 注册两个不同用户，均生成符合 `^[a-z0-9]{4}$` 的备用码，注册响应均不泄露备用码。
2. 重复用户名返回 409；错误密码返回 401。
3. 用户 A 能读写自己的资料与进度，不能读写用户 B 的数据。
4. 无 token 为 401；用户 token 请求 `/api/admin/users` 为 403；管理员 token 可访问。
5. 用户 A 心跳后管理员列表显示在线和 `lastPage`；离线状态由 75 秒阈值计算，不依赖前端传 `online`。
6. 管理员可看到两个用户的资料、备用码、学习进度与活动。
7. 正确备用码可恢复密码并轮换备用码，旧 token 失效；错误备用码返回 401。
8. 对 `http://localhost:7100` 的 OPTIONS 预检与实际业务响应都返回正确 CORS 头。
9. 数据库重启或进程重启后用户与进度仍存在（若平台无法演示重启，至少说明所用持久化数据库，不得声称内存存储可持久化）。

完成后运行验收测试，保存一个 publishable website version，并返回 version ID、实际 API 路径、认证合同、需要的配置名和任何未支持事项。不要声称已公开部署；本地 agent 会负责发布与部署后验证。
