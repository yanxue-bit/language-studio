# 韩语自习室：用户反馈与管理员待处理列表扩展合同

## 目标与不变量

在现有韩语自习室独立后端中增加真实、持久化的用户反馈功能。不要重建前端，不要改变现有注册、登录、所有者初始化、管理员鉴权、用户资料、学习进度、活动、备用码或 CORS 合同。

- 必须复用现有数据库和普通用户／独立管理员 Bearer 鉴权。
- 不得使用内存数组、浏览器 localStorage 或 mock 数据代替持久化。
- 不输出任何账户、密码、token、secret、连接串或真实用户反馈正文到最终报告。
- 保持现有统一错误包：`{"error":{"code":"STRING","message":"人类可读信息"}}`。
- 保持 OPTIONS、本地开发来源和当前公开部署的 CORS 行为。
- 不增加“标记已处理”接口；本轮只需要提交与待处理查看。

## 数据模型

新增 Feedback 表（或等价持久化模型），至少包含：

- `id`: UUID/string，服务端生成，主键
- `userId`: 关联现有普通用户，必要的索引／外键
- `category`: 仅允许 `info_error | usability | bug`
- `message`: 用户正文，服务端 trim 后 1–2000 字符
- `status`: 当前固定为 `pending`
- `createdAt`: 服务端生成的 ISO 8601 UTC 时间，绝不信任客户端时间

为用户、状态、创建时间的待处理倒序查询建立合理索引。迁移必须保留既有数据。

## API 合同

### 普通用户提交反馈

`POST /api/me/feedback`

请求头：普通用户 `Authorization: Bearer <token>`。

请求：

```json
{"category":"info_error","message":"这里有一条具体反馈"}
```

成功 `201`：

```json
{
  "feedback": {
    "id": "f1",
    "userId": "u1",
    "category": "info_error",
    "message": "这里有一条具体反馈",
    "status": "pending",
    "createdAt": "ISO"
  }
}
```

校验：

- 未登录或无效用户 token：401。
- 管理员 token 不能冒充普通用户提交。
- 非法分类：400，建议 `VALIDATION_ERROR`。
- 缺失、非字符串、纯空白、trim 后为空或超过 2000 字符的正文：400。
- 请求体大小保持合理限制；持久化由服务端完成。

### 管理员读取待处理反馈

`GET /api/admin/feedback?status=pending&page=1&pageSize=100`

请求头：独立管理员 Bearer token。

成功 `200`：

```json
{
  "feedback": [
    {
      "id": "f1",
      "userId": "u1",
      "category": "info_error",
      "message": "这里有一条具体反馈",
      "status": "pending",
      "createdAt": "ISO",
      "user": {
        "id": "u1",
        "username": "learner",
        "koreanName": "왕서연",
        "avatar": "🦊"
      }
    }
  ],
  "pagination": {"page":1,"pageSize":100,"total":1}
}
```

要求：

- 按 `createdAt` 倒序，最新在前；同时间用稳定次级排序。
- 每条都带上述用户摘要，供管理员点击跳转既有用户详情；不得返回密码哈希或备用码。
- `status` 本轮支持 `pending`，缺省也为 `pending`。
- 非法分页应拒绝或安全规范化；`pageSize` 最大 100。
- 匿名 401；普通用户 token 必须 403，不能读取任何反馈。
- 无记录时返回空数组和 total 0，不是错误。

## 必须实际执行的验收

1. 匿名提交与匿名管理员读取均为 401。
2. 普通用户可分别提交三个合法分类，正文 trim 后保存，返回真实服务端创建时间。
3. 普通用户请求管理员反馈接口为 403。
4. 非法分类、空白正文、2001 字符正文均为 400，且不落库。
5. 管理员读取可按分类看到反馈、正文、用户摘要、pending 状态和 createdAt；顺序最新在前。
6. 已有关联用户和管理员详情接口保持可用；反馈查询不得泄露备用码或密码哈希。
7. 验证数据确实进入持久化数据库；若平台不能安全演示重启，不得声称已验证重启持久性。
8. 对 `http://localhost:7100` 的 OPTIONS 预检和实际业务响应仍返回正确 CORS 头。
9. 不破坏任何现有 API 或所有者初始化流程。

测试应使用专用测试账户／测试反馈，不要读取、修改或泄露真实用户内容。最终报告只给版本 ID、接口路径、通过的安全／契约测试和仍需本地线上验收的边界，不返回秘密或真实反馈正文。

请完成实现、数据库迁移、类型检查、构建和上述验收，保存一个 publishable website version 并返回 appVersionId。本地 agent 负责沿用当前 public 部署策略发布和部署后验证；不要自行宣称已经公开部署。
