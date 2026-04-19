# API 参考文档

本文档描述华韵生生平台的完整 REST API 接口规范，基于服务端实际路由代码编写。

---

## 目录

1. [基本信息](#基本信息)
2. [认证机制](#认证机制)
3. [错误处理](#错误处理)
4. [认证接口 Auth](#认证接口-auth)
5. [修复任务接口 Restoration](#修复任务接口-restoration)
6. [图库接口 Gallery](#图库接口-gallery)
7. [用户接口 User](#用户接口-user)
8. [订阅接口 Subscription](#订阅接口-subscription)
9. [数字人接口 Digital Human](#数字人接口-digital-human)
10. [AI 健康检查接口](#ai-健康检查接口)
11. [系统健康检查](#系统健康检查)
12. [修复类型与 AI 模型映射](#修复类型与-ai-模型映射)
13. [学术模式说明](#学术模式说明)

---

## 基本信息

| 项目 | 说明 |
|------|------|
| 开发环境 Base URL | `http://localhost:3000` |
| 数据格式 | `application/json`（文件上传除外） |
| 文件上传格式 | `multipart/form-data` |

---

## 认证机制

平台使用基于 JWT 的 Cookie 认证方式。

- **Cookie 名称**：`app_session_id`
- **类型**：HTTP-only Cookie，内含 JWT token
- **作用**：所有需要认证的接口均通过此 Cookie 验证身份
- 登录或注册成功后，服务端自动设置 `app_session_id` Cookie
- 客户端请求时需携带该 Cookie（浏览器自动携带；`curl` 需使用 `-b cookies.txt` 参数）

### 接口访问权限说明

| 权限标识 | 说明 |
|----------|------|
| `requireAuth` | 必须登录，否则返回 401 |
| `optionalAuth` | 可不登录访问，登录后可获得额外数据（如收藏状态） |
| 无标识 | 无需认证 |

---

## 错误处理

所有接口在发生错误时返回统一格式：

```json
{
  "message": "错误描述",
  "status": 400
}
```

### 常见 HTTP 状态码

| 状态码 | 含义 |
|--------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未认证或 Token 无效 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 429 | 请求频率超限（Rate Limit） |
| 500 | 服务器内部错误 |

---

## 认证接口 Auth

**路由前缀**：`/api/auth`

**频率限制**：每个 IP 每 15 分钟最多 10 次请求（适用于本节所有接口）

---

### 1. 注册账号

**POST** `/api/auth/register`

注册新用户账号，成功后自动设置认证 Cookie。

#### 请求体

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `username` | string | 是 | 用户名 |
| `password` | string | 是 | 密码，最少 6 个字符 |

#### 响应

```json
{
  "user": {
    "id": "user_id",
    "username": "testuser"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

同时设置 HTTP-only Cookie：`app_session_id`

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"username": "testuser", "password": "password123"}'
```

---

### 2. 用户登录

**POST** `/api/auth/login`

使用用户名和密码登录，成功后自动设置认证 Cookie。

#### 请求体

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `username` | string | 是 | 用户名 |
| `password` | string | 是 | 密码 |

#### 响应

```json
{
  "user": {
    "id": "user_id",
    "username": "testuser"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"username": "testuser", "password": "password123"}'
```

---

### 3. 用户登出

**POST** `/api/auth/logout`

清除认证 Cookie，退出登录。

#### 响应

```json
{
  "message": "Logged out"
}
```

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -b cookies.txt \
  -c cookies.txt
```

---

### 4. 获取当前用户信息

**GET** `/api/auth/me`

**权限**：`requireAuth`

获取当前已登录用户的详细信息，包括积分余额和订阅状态。

#### 响应

```json
{
  "user": {
    "id": "user_id",
    "username": "testuser",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "credits": 100,
  "subscription": {
    "id": "sub_id",
    "plan": "pro",
    "status": "active",
    "expiresAt": "2025-01-01T00:00:00.000Z"
  }
}
```

> 注：`subscription` 字段在用户无有效订阅时返回 `null`。

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -b cookies.txt
```

---

## 修复任务接口 Restoration

**路由前缀**：`/api/restoration`

**权限**：所有接口均需登录（`requireAuth`）

提交修复任务后，系统异步处理。可通过任务 ID 轮询状态接口，直至任务完成。

### 修复类型总览

| 类型值 | 说明 | AI 模型 |
|--------|------|---------|
| `ancient-painting` | 古画修复 | SGRGAN |
| `mural` | 壁画修复 | DCADif |
| `mural-semantic` | 壁画语义修复 | M3SFormer |
| `outline` | 线稿提取 | Relic2Contour |
| `stele` | 碑刻修复 | SGRGAN |
| `semantic-segmentation` | 语义分割 | YOLOv8Seg |
| `super-resolution` | 超分辨率重建 | ConvSRGAN |
| `style-transfer` | 风格迁移 | CE-CycleGAN |
| `pattern-generation` | 纹样生成 | SGCGAN |
| `text-colorization` | 文字上色 | M3FPainter |
| `fda-chi` | FDA 汉字修复 | FDA-Chi |
| `clpotr` | 图像外推 | CLPOTR |
| `fusion-repair` | 融合修复 | Mamba/IGILR |
| `multi-view` | 多视角重建 | AdaMPI |

> 注：`calligraphy`（书法生成）、`ink-painting`（水墨画生成）、`callipaint`（书法山水融合）各有专用路由，详见下文。

---

### 5. 通用图像修复

**POST** `/api/restoration/`

**Content-Type**：`multipart/form-data`

上传图像文件并指定修复类型，启动异步修复任务。

#### 表单字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `image` | file | 是 | 待修复图像文件 |
| `type` | string | 是 | 修复类型，见上方总览表 |
| `mask` | file | 否 | 掩码图像文件（部分类型需要） |

#### 响应

```json
{
  "id": "task_id",
  "status": "processing",
  "type": "ancient-painting",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### curl 示例 — 古画修复

```bash
curl -X POST http://localhost:3000/api/restoration/ \
  -b cookies.txt \
  -F "image=@/path/to/painting.jpg" \
  -F "type=ancient-painting"
```

#### curl 示例 — 带掩码的融合修复

```bash
curl -X POST http://localhost:3000/api/restoration/ \
  -b cookies.txt \
  -F "image=@/path/to/damaged.jpg" \
  -F "type=fusion-repair" \
  -F "mask=@/path/to/mask.png"
```

#### curl 示例 — 壁画修复

```bash
curl -X POST http://localhost:3000/api/restoration/ \
  -b cookies.txt \
  -F "image=@/path/to/mural.jpg" \
  -F "type=mural"
```

#### curl 示例 — 超分辨率重建

```bash
curl -X POST http://localhost:3000/api/restoration/ \
  -b cookies.txt \
  -F "image=@/path/to/lowres.jpg" \
  -F "type=super-resolution"
```

#### curl 示例 — 风格迁移

```bash
curl -X POST http://localhost:3000/api/restoration/ \
  -b cookies.txt \
  -F "image=@/path/to/photo.jpg" \
  -F "type=style-transfer"
```

---

### 6. 书法生成

**POST** `/api/restoration/calligraphy`

**Content-Type**：`application/json`

根据输入文字生成书法图像，结果以 ZIP 压缩包形式提供下载。

#### 请求体

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `text` | string | 是 | 待生成书法的文字内容，1–20 个字符 |
| `style` | string | 否 | 书法风格 |

#### 响应

```json
{
  "id": "task_id",
  "status": "processing",
  "type": "calligraphy"
}
```

> 注：任务完成后，`resultUrl` 指向一个包含生成书法图像的 ZIP 压缩包。

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/restoration/calligraphy \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"text": "天下第一", "style": "行书"}'
```

---

### 7. 水墨画生成

**POST** `/api/restoration/ink-painting`

**Content-Type**：`application/json`

根据文字描述（prompt）生成水墨画风格图像，使用 FHS-Adapter 模型（端口 5009）。

#### 请求体

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `prompt` | string | 是 | 图像生成描述文本 |

#### 响应

```json
{
  "id": "task_id",
  "status": "processing",
  "type": "ink-painting"
}
```

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/restoration/ink-painting \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"prompt": "山水之间，云雾缭绕，一叶扁舟"}'
```

---

### 8. 书法山水融合生成

**POST** `/api/restoration/callipaint`

**Content-Type**：`application/json`

将书法文字与山水意境融合，生成融合风格图像，使用 CalliPaint 模型（端口 5010）。

#### 请求体

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `calligraphy_text` | string | 是 | 书法文字内容 |
| `landscape_prompt` | string | 是 | 山水意境描述文本 |

#### 响应

```json
{
  "id": "task_id",
  "status": "processing",
  "type": "callipaint"
}
```

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/restoration/callipaint \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"calligraphy_text": "静以修身", "landscape_prompt": "烟雨江南，垂柳依依"}'
```

---

### 9. 查询修复任务状态

**GET** `/api/restoration/:id`

**权限**：`requireAuth`

通过任务 ID 查询修复任务的当前状态和结果。建议每 2–5 秒轮询一次，直至状态变为 `completed` 或 `failed`。

#### 路径参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `id` | string | 修复任务 ID |

#### 响应

```json
{
  "id": "task_id",
  "type": "ancient-painting",
  "status": "completed",
  "resultUrl": "https://cdn.example.com/result/task_id.jpg",
  "originalUrl": "https://cdn.example.com/original/task_id.jpg",
  "errorMessage": null,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### 任务状态说明

| 状态值 | 说明 |
|--------|------|
| `processing` | 任务处理中 |
| `completed` | 任务已完成，`resultUrl` 可用 |
| `failed` | 任务失败，`errorMessage` 包含错误原因 |

> 注：`resultUrl` 和 `originalUrl` 仅在 `status` 为 `completed` 时存在；`errorMessage` 仅在 `status` 为 `failed` 时存在。

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/restoration/task_abc123 \
  -b cookies.txt
```

---

### 10. 获取修复任务列表

**GET** `/api/restoration/`

**权限**：`requireAuth`

分页获取当前用户的所有修复任务记录。

#### 查询参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `page` | number | 1 | 当前页码（从 1 开始） |
| `limit` | number | 20 | 每页条数 |

#### 响应

```json
{
  "items": [
    {
      "id": "task_id",
      "type": "ancient-painting",
      "status": "completed",
      "resultUrl": "https://cdn.example.com/result/task_id.jpg",
      "originalUrl": "https://cdn.example.com/original/task_id.jpg",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 50,
  "page": 1,
  "totalPages": 3
}
```

#### curl 示例

```bash
curl -X GET "http://localhost:3000/api/restoration/?page=1&limit=20" \
  -b cookies.txt
```

---

## 图库接口 Gallery

**路由前缀**：`/api/gallery`

**权限**：`optionalAuth`（可不登录访问；登录后可获取收藏状态等个性化数据）

---

### 11. 按分类浏览图库

**GET** `/api/gallery/:category`

获取指定分类下的图库内容。

#### 路径参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `category` | string | 图库分类，见下方有效值 |

#### 有效的 `category` 值

| 分类值 | 说明 |
|--------|------|
| `beike-shufa` | 碑刻书法 |
| `guohua` | 国画 |
| `bihua` | 壁画 |
| `qingtong` | 青铜器 |
| `jianzhi` | 剪纸 |
| `masterpieces` | 传世名作 |

#### 响应

```json
{
  "items": [
    {
      "id": "item_id",
      "title": "作品名称",
      "imageUrl": "https://cdn.example.com/gallery/item.jpg",
      "dynasty": "唐代",
      "artist": "作者名"
    }
  ],
  "category": "guohua",
  "total": 120
}
```

#### curl 示例

```bash
# 未登录访问
curl -X GET http://localhost:3000/api/gallery/guohua

# 登录后访问（可获取收藏状态）
curl -X GET http://localhost:3000/api/gallery/bihua \
  -b cookies.txt
```

---

### 12. 搜索图库

**GET** `/api/gallery/search`

**权限**：`optionalAuth`

根据关键词搜索图库内容。

> **已知路由顺序问题**：由于 Express 路由匹配机制，`/api/gallery/search` 可能被 `/:category` 路由捕获，将 `"search"` 视为分类参数，导致搜索接口返回分类内容而非搜索结果。此为已知 Bug，使用时请注意。在生产部署时，需确保 `/search` 路由在 `/:category` 之前注册。

#### 查询参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `q` | string | 是 | 搜索关键词 |

#### curl 示例

```bash
curl -X GET "http://localhost:3000/api/gallery/search?q=敦煌壁画"
```

---

## 用户接口 User

**路由前缀**：`/api/user`

---

### 13. 获取用户仪表盘数据

**GET** `/api/user/dashboard`

**权限**：`requireAuth`

获取当前用户的积分余额、修复统计数量及最近任务信息。

#### 响应

```json
{
  "credits": 80,
  "totalRestorations": 42,
  "recentRestorations": [
    {
      "id": "task_id",
      "type": "ancient-painting",
      "status": "completed",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/user/dashboard \
  -b cookies.txt
```

---

## 订阅接口 Subscription

**路由前缀**：`/api/subscription`

---

### 14. 获取订阅信息

**GET** `/api/subscription/`

**权限**：`requireAuth`

获取当前用户的订阅详情。

#### 响应（有订阅）

```json
{
  "id": "sub_id",
  "plan": "pro",
  "status": "active",
  "startedAt": "2024-01-01T00:00:00.000Z",
  "expiresAt": "2025-01-01T00:00:00.000Z"
}
```

> 注：用户无有效订阅时返回 `null`。

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/subscription/ \
  -b cookies.txt
```

---

### 15. 取消订阅

**POST** `/api/subscription/cancel`

**权限**：`requireAuth`

取消当前用户的有效订阅。

#### 响应

```json
{
  "message": "Subscription cancelled"
}
```

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/subscription/cancel \
  -b cookies.txt
```

---

## 数字人接口 Digital Human

**路由前缀**：`/api/digital-human`

**权限**：无需认证

基于 BytePlus Seedance-1-0-Pro 模型（通过 AI Gateway 调用）生成历史人物数字人视频。

---

### 16. 生成数字人视频

**POST** `/api/digital-human/generate-video`

**Content-Type**：`application/json`

指定历史人物角色 ID，异步生成数字人视频。

#### 请求体

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `characterId` | string | 是 | 历史人物角色 ID，见下方有效值 |

#### 有效的 `characterId` 值

| ID | 历史人物 |
|----|---------|
| `libai` | 李白 |
| `dufu` | 杜甫 |
| `sushi` | 苏轼 |
| `wangwei` | 王维 |
| `xinqiji` | 辛弃疾 |
| `liqingzhao` | 李清照 |
| `yuefei` | 岳飞 |
| `huoqubing` | 霍去病 |
| `mulan` | 花木兰 |
| `guanyu` | 关羽 |

#### 响应

```json
{
  "videoId": "video_abc123",
  "status": "pending"
}
```

#### curl 示例

```bash
curl -X POST http://localhost:3000/api/digital-human/generate-video \
  -H "Content-Type: application/json" \
  -d '{"characterId": "libai"}'
```

---

### 17. 查询视频生成状态

**GET** `/api/digital-human/video-status/:videoId`

通过视频 ID 查询数字人视频的生成状态。建议每 3–5 秒轮询一次。

#### 路径参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `videoId` | string | 视频任务 ID，由生成接口返回 |

#### 响应

```json
{
  "videoId": "video_abc123",
  "status": "succeeded",
  "url": "https://cdn.example.com/videos/video_abc123.mp4",
  "error": null
}
```

#### 视频状态说明

| 状态值 | 说明 |
|--------|------|
| `pending` | 任务已提交，等待处理 |
| `processing` | 视频生成中 |
| `succeeded` | 生成成功，`url` 字段可用 |
| `failed` | 生成失败，`error` 字段包含错误描述 |

> 注：`url` 仅在 `status` 为 `succeeded` 时存在；`error` 仅在 `status` 为 `failed` 时存在。

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/digital-human/video-status/video_abc123
```

---

## AI 健康检查接口

**路由前缀**：`/api/ai`

---

### 18. 查询 AI 服务健康状态

**GET** `/api/ai/health`

检测所有后端 AI 推理服务的连通性和响应延迟。无需认证。

#### 响应

```json
{
  "services": [
    {
      "name": "SGRGAN",
      "url": "http://ai-service:5002",
      "status": "ok",
      "latency": 23
    },
    {
      "name": "DCADif",
      "url": "http://ai-service:5004",
      "status": "error",
      "latency": -1
    }
  ]
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | AI 服务名称 |
| `url` | string | 服务地址 |
| `status` | string | `"ok"` 表示正常，`"error"` 表示不可达 |
| `latency` | number | 响应延迟（毫秒），不可达时为 `-1` |

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/ai/health
```

---

## 系统健康检查

### 19. 系统健康状态

**GET** `/api/health`

检测 API 服务器整体运行状态。无需认证。

#### 响应

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### curl 示例

```bash
curl -X GET http://localhost:3000/api/health
```

---

## 修复类型与 AI 模型映射

以下为各修复类型对应的后端 AI 推理模型及服务端口：

| 修复类型 | AI 模型 | 服务端口 | 说明 |
|----------|---------|---------|------|
| `ancient-painting` | SGRGAN | 5002 | 古画修复 |
| `mural` | DCADif | 5004 | 壁画修复 |
| `mural-semantic` | M3SFormer | 25565 | 壁画语义修复（远程服务器） |
| `outline` | Relic2Contour | 5001 | 线稿提取 |
| `stele` | SGRGAN | 5002 | 碑刻修复（与古画共用模型） |
| `calligraphy` | LUO-Calli | 5003 | 书法生成，结果为 ZIP |
| `ink-painting` | FHS-Adapter | 5009 | 水墨画生成（专用路由） |
| `callipaint` | CalliPaint | 5010 | 书法山水融合（专用路由） |
| `semantic-segmentation` | YOLOv8Seg | 5005 | 语义分割 |
| `super-resolution` | ConvSRGAN | 5006 | 超分辨率重建 |
| `style-transfer` | CE-CycleGAN | 5007 | 风格迁移 |
| `pattern-generation` | SGCGAN | 5008 | 纹样生成 |
| `fda-chi` | FDA-Chi | 5011 | FDA 汉字修复 |
| `clpotr` | CLPOTR | 5012 | 图像外推 |
| `fusion-repair` | Mamba/IGILR | 5000 | 融合修复 |
| `multi-view` | AdaMPI | 5013 | 多视角重建 |
| `text-colorization` | M3FPainter | 8000 | 文字上色（远程服务器） |

---

## 学术模式说明

当环境变量 `ACADEMIC_MODE=true`（默认启用）时，所有修复操作将**跳过积分扣除**流程。

此模式适用于演示环境和开发调试阶段，无需进行真实支付即可使用全部 AI 修复功能。

生产部署时，应将 `ACADEMIC_MODE` 设置为 `false` 以启用正常的积分计费逻辑。

---

## 附录：修复任务生命周期

```
提交任务（POST /api/restoration/）
         │
         ▼
   status: processing
         │
    ┌────┴────┐
    │         │
    ▼         ▼
completed   failed
（resultUrl  （errorMessage
  可用）       可用）
```

轮询建议（JavaScript 示例）：

```javascript
async function pollRestorationStatus(taskId, intervalMs = 3000, maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    const res = await fetch(`/api/restoration/${taskId}`, { credentials: 'include' });
    const data = await res.json();

    if (data.status === 'completed') return data.resultUrl;
    if (data.status === 'failed') throw new Error(data.errorMessage || '修复失败');

    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }
  throw new Error('修复超时');
}
```

---

*文档版本：v2.0.0*
*最后更新：2026-04-04*
*维护团队：华韵生生开发团队*
