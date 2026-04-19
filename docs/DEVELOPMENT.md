# 华韵生辰 — 开发指南

> 本文档面向参与本项目的工程师，提供完整的技术架构说明、开发流程规范和代码示例。

---

## 目录

1. [技术栈总览](#技术栈总览)
2. [项目结构](#项目结构)
3. [快速启动](#快速启动)
4. [前端架构](#前端架构)
   - [路由系统](#路由系统)
   - [状态管理](#状态管理)
   - [组件结构](#组件结构)
   - [设计系统](#设计系统)
5. [后端架构](#后端架构)
   - [服务器入口](#服务器入口)
   - [路由模块](#路由模块)
   - [服务层](#服务层)
   - [中间件栈](#中间件栈)
   - [数据库](#数据库)
6. [AI 服务集成](#ai-服务集成)
7. [环境变量配置](#环境变量配置)
8. [开发规范](#开发规范)
   - [新增页面](#新增页面)
   - [新增 API 端点](#新增-api-端点)
   - [新增 AI 服务调用](#新增-ai-服务调用)
9. [构建与部署](#构建与部署)
10. [常见问题排查](#常见问题排查)

---

## 技术栈总览

### 前端 (Frontend)

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.3 | UI 框架 |
| TypeScript | 5.8 | 类型安全 |
| Vite | 7.1 | 构建工具与开发服务器 |
| TailwindCSS | 4 | 原子化 CSS 样式 |
| Wouter | 3.3 | 轻量级客户端路由（非 React Router） |
| TanStack React Query | 4 | 服务端状态管理与缓存 |
| Framer Motion | 12 | 动画与页面过渡 |
| Radix UI | latest | 无障碍 UI 原语（Dialog、Tooltip、Slot） |
| Lucide React | latest | 图标库 |
| class-variance-authority | latest | 组件变体管理 |
| sonner | latest | Toast 通知 |
| vaul | latest | Drawer 抽屉组件 |

### 后端 (Backend)

| 技术 | 版本 | 用途 |
|------|------|------|
| Express | 4.21 | HTTP 服务器框架 |
| better-sqlite3 | latest | SQLite 数据库驱动 |
| Drizzle ORM | 0.45 | 类型安全数据库 ORM |
| jsonwebtoken | latest | JWT 身份认证 |
| Multer | 2.1 | 文件上传处理 |
| bcryptjs | latest | 密码哈希 |
| Zod | 4 | Schema 验证（运行时类型检查） |
| cookie-parser | latest | Cookie 解析 |
| cors | latest | 跨域资源共享 |
| dotenv | latest | 环境变量加载 |

### AI 服务

- **16 个** Python Flask 微服务，详见 `docs/AI_MODELS.md`
- 通过 `server/services/ai-proxy.service.ts` 统一代理分发
- 数字人对话接入 DeepSeek AI（通过 `AI_GATEWAY_URL` 配置）
- 视频生成通过 Seedance API（`AI_GATEWAY_API_KEY`）

### 构建工具

- Vite 7.1（前端打包与 HMR）
- TypeScript 5.8（全栈类型检查）

---

## 项目结构

```
huayun-birth-cn/
├── client/                      # 前端源码
│   ├── src/
│   │   ├── App.tsx              # 路由入口（27 个路由定义）
│   │   ├── main.tsx             # React 应用挂载点
│   │   ├── index.css            # 全局样式与 Tailwind 配置
│   │   ├── components/          # 可复用组件
│   │   │   ├── ui/              # shadcn/ui 基础组件（5个）
│   │   │   ├── decorative/      # 中国传统装饰元素（10个）
│   │   │   ├── restoration/     # 文物修复工作流组件（6个）
│   │   │   ├── digital-human/   # 数字人交互组件（5个）
│   │   │   └── layout/          # 布局组件
│   │   ├── pages/               # 页面组件（与路由一一对应）
│   │   ├── hooks/               # 自定义 React Hooks
│   │   ├── contexts/            # React Context（AuthContext、ThemeContext）
│   │   ├── lib/                 # 工具函数与配置
│   │   └── types/               # TypeScript 类型定义
│   └── index.html
├── server/                      # 后端源码
│   ├── index.ts                 # Express 服务器入口
│   ├── routes/                  # 路由模块（7个文件）
│   ├── services/                # 服务层（3个文件）
│   ├── middleware/              # 自定义中间件（auth、errorHandler、rateLimiter）
│   ├── config/
│   │   └── env.ts               # 环境变量 Zod 验证与导出
│   └── db/                      # 数据库 Schema 与连接
├── docs/                        # 项目文档
│   ├── DEVELOPMENT.md           # 本文件
│   └── AI_MODELS.md             # AI 模型详细说明
├── data/                        # SQLite 数据库文件（运行时生成）
├── uploads/                     # 用户上传文件存储
├── package.json
├── tsconfig.json
├── vite.config.ts
└── drizzle.config.ts
```

---

## 快速启动

### 前置条件

- Node.js >= 20
- npm >= 10
- Python 3.10+（AI 微服务，可选，不启动则 AI 功能不可用）

### 安装依赖

```bash
# 检查 node_modules 是否已存在（避免重复安装）
ls node_modules/.bin/vite 2>/dev/null && echo "依赖已安装，跳过"

# 如需全新安装
npm install
```

### 配置环境变量

```bash
# 复制示例配置文件
cp .env.example .env

# 编辑 .env，至少填写以下必填项：
# JWT_SECRET=<至少32位随机字符串>
```

### 启动开发服务器

```bash
npm run dev
```

此命令同时启动：
- **Vite 开发服务器**（前端 HMR 热重载）
- **Express 后端**（API 服务，端口来自 `PORT` 环境变量）

默认访问地址：`http://localhost:3000`

### 常用命令

```bash
npm run dev       # 启动开发服务器（Vite + Express 并行）
npm run build     # 生产环境构建
npm run check     # TypeScript 全量类型检查
npm run format    # Prettier 代码格式化
```

---

## 前端架构

### 路由系统

项目使用 **Wouter 3.3** 作为路由库（不是 React Router），所有路由定义集中在 `client/src/App.tsx`。

**重要：** 请勿在新代码中引入 `react-router-dom`。导航使用 `useLocation` hook 或 `<Link>` 组件。

#### 完整路由表（27 条）

| 路径 | 页面组件 | 说明 |
|------|----------|------|
| `/` | `Home` | 首页（同步加载，其余均懒加载） |
| `/login` | `Login` | 登录页 |
| `/dashboard` | `Dashboard` | 用户仪表盘 |
| `/virtual-restoration` | `VirtualRestoration` | 虚拟修复模块入口 |
| `/ancient-painting-restoration` | `AncientPaintingRestoration` | 古画修复 |
| `/mural-restoration` | `MuralRestoration` | 壁画修复 |
| `/calligraphy-generation` | `CalligraphyGeneration` | 书法生成 |
| `/outline-analysis` | `OutlineAnalysis` | 线稿分析 |
| `/stele-restoration` | `SteleRestoration` | 碑刻修复 |
| `/ai-generation` | `SmartCreation` | AI 智能创作模块入口 |
| `/style-transfer` | `StyleTransfer` | 风格迁移 |
| `/pattern-generation` | `PatternGeneration` | 纹样生成 |
| `/semantic-segmentation` | `SemanticSegmentation` | 语义分割 |
| `/super-resolution` | `SuperResolution` | 超分辨率增强 |
| `/ai-generation/ink-painting` | `InkPaintingGeneration` | 水墨画生成 |
| `/ai-generation/callipaint` | `CalliPaintGeneration` | 书画融合生成 |
| `/cultural-activation` | `CulturalActivation` | 文化激活模块入口 |
| `/cultural-activation/image-outpainting` | `ImageOutpainting` | 图像外扩 |
| `/cultural-activation/multi-view` | `MultiViewGeneration` | 多视角生成 |
| `/fusion-repair` | `FusionRepair` | 融合修复 |
| `/text-colorization` | `TextColorization` | 文字上色 |
| `/pricing` | `Pricing` | 定价页 |
| `/digital-human/:characterId` | `DigitalHumanCharacterPage` | 数字人角色详情页 |
| `/digital-human` | `DigitalHumanPage` | 数字人主页 |
| `/gallery/:category/:id` | `ArtworkDetailPage` | 藏品详情页 |
| `/gallery/:category` | `GalleryPage` | 藏品分类列表页 |
| `/404` | `NotFound` | 404 页面 |

#### 懒加载规范

除首页外，所有页面均通过 `lazyRetry()` 包装懒加载，并附加 `RouteErrorBoundary` 错误边界：

```tsx
// client/src/App.tsx

// 正确做法：使用项目封装的 lazyRetry()，而非原生 React.lazy()
const MyNewPage = lazyRetry(() => import('./pages/MyNewPage'));

// 路由注册示例
<Route path="/my-new-page">
  <RouteErrorBoundary>
    <Suspense fallback={<PageSkeleton />}>
      <MyNewPage />
    </Suspense>
  </RouteErrorBoundary>
</Route>
```

`lazyRetry()` 在网络抖动导致 chunk 加载失败时会自动重试，避免白屏。

#### Wouter 导航用法

```tsx
import { useLocation, Link } from 'wouter';

// 编程式导航
const [, setLocation] = useLocation();
setLocation('/dashboard');

// 声明式链接
<Link href="/gallery/paintings">查看藏品</Link>

// 获取当前路径
const [location] = useLocation();
```

---

### 状态管理

项目采用分层状态管理策略，不同类型的状态使用不同方案：

| 状态类型 | 方案 | 位置 |
|----------|------|------|
| 服务端数据（API 响应） | TanStack React Query | 各页面组件 |
| 用户认证信息 | `AuthContext` | `client/src/contexts/AuthContext.tsx` |
| 主题（亮/暗模式） | `ThemeContext` + next-themes | `client/src/contexts/ThemeContext.tsx` |
| 数字人选择状态 | `useDigitalHumanState` hook | 持久化到 localStorage |
| 组件内部 UI 状态 | `useState` / `useReducer` | 组件内部 |

#### React Query 使用示例

```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// 查询：获取修复记录列表
const { data, isLoading, error } = useQuery({
  queryKey: ['restorations', userId],
  queryFn: () =>
    fetch('/api/restorations', { credentials: 'include' }).then(r => r.json()),
  staleTime: 5 * 60 * 1000, // 数据 5 分钟内视为新鲜，不重新请求
});

// 变更：提交修复任务
const queryClient = useQueryClient();
const mutation = useMutation({
  mutationFn: (formData: FormData) =>
    fetch('/api/restorations', {
      method: 'POST',
      body: formData,
      credentials: 'include',
    }).then(r => r.json()),
  onSuccess: () => {
    // 成功后让缓存失效，触发列表重新拉取
    queryClient.invalidateQueries({ queryKey: ['restorations'] });
  },
});
```

#### AuthContext 用法

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();

  if (!isAuthenticated) return <Redirect to="/login" />;
  return <div>欢迎，{user?.username}</div>;
}
```

---

### 组件结构

```
client/src/components/
├── ui/                          # shadcn/ui 基础原语（5个）
│   ├── button.tsx               # Button 按钮组件
│   ├── dialog.tsx               # Dialog 模态框
│   ├── skeleton.tsx             # 加载骨架屏
│   ├── sonner.tsx               # Toast 通知容器
│   └── tooltip.tsx              # Tooltip 悬停提示
│
├── decorative/                  # 中国传统装饰元素（10个 SVG/Canvas 动画组件）
│   ├── ArchitectureSilhouette.tsx   # 古建筑剪影
│   ├── CloudDrift.tsx               # 云雾飘动
│   ├── ColorStrip.tsx               # 色彩条带
│   ├── FallingInkDrop.tsx           # 墨滴坠落
│   ├── InkBrushStroke.tsx           # 毛笔笔触
│   ├── MistEffect.tsx               # 薄雾效果
│   ├── ScrollIndicator.tsx          # 滚动指示器
│   ├── SealStamp.tsx                # 印章效果
│   ├── TornEdge.tsx                 # 撕裂纸边纹理
│   └── WavePattern.tsx              # 水波纹图案
│
├── restoration/                 # 文物修复工作流组件（6个）
│   ├── AlgorithmSelector.tsx        # AI 算法选择器（对应不同 Flask 服务）
│   ├── BeforeAfterSlider.tsx        # 修复前后对比拖拽滑块
│   ├── FileUpload.tsx               # 文件拖拽上传区域
│   ├── RestorationLayout.tsx        # 修复页面统一布局容器
│   ├── ResultsGallery.tsx           # 修复结果展示画廊
│   └── SliderControl.tsx            # 参数调节滑块（强度、细节等）
│
├── digital-human/               # 数字人交互组件（5个）
│   ├── CharacterChat.tsx            # DeepSeek AI 对话界面
│   ├── CharacterSilhouettes.tsx     # 10幅水墨风格 SVG 人物画像
│   ├── FloatingPoetryBg.tsx         # 飘动诗句背景动画
│   ├── InkFlowCanvas.tsx            # 水墨流动 Canvas 动画
│   └── PoetryReciter.tsx            # 古诗朗诵组件（TTS）
│
├── layout/                      # 全局布局组件
│   ├── Footer.tsx               # 页脚
│   └── ActionButtons.tsx        # 悬浮操作按钮组
│
└── [根目录独立组件]              # 约 15 个独立功能组件
    ├── DigitalHumanDemoOverlay.tsx  # 数字人演示遮罩层
    ├── DigitalHumanVideoOverlay.tsx # 数字人视频叠加层
    ├── DigitalHumanTeaser.tsx       # 数字人预告卡片
    ├── StickyHeader.tsx             # 吸顶导航栏
    ├── MobileMenu.tsx               # 移动端汉堡菜单
    ├── ProtectedRoute.tsx           # 路由鉴权守卫
    ├── ErrorBoundary.tsx            # 全局错误边界（捕获 React 渲染错误）
    └── ImageViewer.tsx              # 全屏图片查看器
```

#### 新增组件的位置原则

1. **通用基础原语** → `components/ui/`，遵循 shadcn/ui API 风格
2. **纯视觉装饰动画** → `components/decorative/`
3. **修复工作流相关** → `components/restoration/`
4. **数字人功能** → `components/digital-human/`
5. **单一职责的独立组件** → `components/` 根目录

---

### 设计系统

#### 色彩体系

本项目的视觉风格灵感来源于**陕西历史博物馆**，色彩体现中国传统文物美学：

| 色彩语义 | Hex 值 | 典型用途 |
|----------|--------|----------|
| 墨底（深背景） | `#0a0603` | 页面主背景 |
| 宣纸色 | `#E8E3D1` | 主要文字、浅色元素 |
| 朱砂红 | `#7F3222` | 强调按钮、印章、点缀 |
| 金色 | `#D4A76A` | 标题高亮、装饰线条、图标 |

```tsx
// Tailwind 中直接使用任意值语法
<div className="bg-[#0a0603] text-[#E8E3D1]">
  <h1 className="text-[#D4A76A] font-serif">金色标题</h1>
  <button className="bg-[#7F3222] hover:bg-[#9a3d29] text-[#E8E3D1]">
    朱砂红按钮
  </button>
</div>
```

#### 字体规范

- **标题 / 展示文字**：`"Noto Serif SC"`（思源宋体，衬线，体现文化厚重感）
- **正文 / UI 文字**：系统 sans-serif 字体栈（默认）

```tsx
// 标题使用衬线宋体
<h1 className="font-serif text-4xl">华韵生辰</h1>

// 正文使用系统字体（无需额外类名）
<p className="text-base leading-relaxed">功能描述文字</p>
```

#### Framer Motion 动画规范

所有页面级动画和滚动触发效果统一使用 **Framer Motion 12**：

```tsx
import { motion } from 'framer-motion';

// 页面进入动画（在每个页面根组件使用）
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{ duration: 0.4, ease: 'easeOut' }}
>
  {/* 页面内容 */}
</motion.div>

// 滚动触发动画（内容区块）
<motion.section
  initial={{ opacity: 0, y: 40 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: '-100px' }}
  transition={{ duration: 0.6 }}
>
  {/* 区块内容 */}
</motion.section>

// 列表项交错动画
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

<motion.ul variants={containerVariants} initial="hidden" animate="show">
  {items.map(item => (
    <motion.li key={item.id} variants={itemVariants}>{item.name}</motion.li>
  ))}
</motion.ul>
```

---

## 后端架构

### 服务器入口

Express 服务器入口为 `server/index.ts`，监听端口由 `PORT` 环境变量指定（默认 3000）。

**启动流程：**

1. 调用 `server/config/env.ts` 加载并 Zod 验证所有环境变量（失败则进程退出）
2. 初始化 SQLite 数据库连接（启用 WAL 模式）
3. 按序注册全局中间件
4. 挂载各路由模块到 `/api` 前缀
5. 注册静态文件托管（`uploads/`、前端构建产物）
6. 注册全局错误处理中间件
7. 启动 HTTP 监听

---

### 路由模块

所有路由文件位于 `server/routes/`，挂载到 `/api/*`：

#### 1. `auth.ts` — 认证路由（`/api/auth`）

| 方法 | 路径 | 说明 | 限流 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册（bcryptjs 哈希密码） | 10 次/15 分钟 |
| POST | `/api/auth/login` | 用户登录，设置 `app_session_id` Cookie | 10 次/15 分钟 |
| POST | `/api/auth/logout` | 清除 Session Cookie | 10 次/15 分钟 |
| GET | `/api/auth/me` | 获取当前登录用户信息 | 10 次/15 分钟 |

#### 2. `restoration.ts` — 修复任务路由（`/api/restorations`）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/restorations/calligraphy` | 提交书法修复任务 |
| POST | `/api/restorations/ink-painting` | 提交水墨画修复任务 |
| POST | `/api/restorations/callipaint` | 提交书画融合任务 |
| POST | `/api/restorations/` | 通用修复任务提交入口 |
| GET | `/api/restorations/:id` | 查询单条修复任务状态与结果 |
| GET | `/api/restorations/` | 查询当前用户修复历史列表 |

#### 3. `gallery.ts` — 画廊路由（`/api/gallery`）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/gallery/:category` | 按分类获取藏品列表 |
| GET | `/api/gallery/search` | 搜索藏品（支持关键词） |

#### 4. `user.ts` — 用户数据路由（`/api/user`）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/user/dashboard` | 获取用户仪表盘聚合数据 |

#### 5. `subscription.ts` — 订阅路由（`/api/subscriptions`）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/subscriptions/` | 获取当前用户订阅状态 |
| POST | `/api/subscriptions/cancel` | 取消当前订阅 |

#### 6. `digital-human.ts` — 数字人路由（`/api/digital-human`）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/digital-human/generate-video` | 调用 Seedance API 生成数字人视频 |
| GET | `/api/digital-human/video-status/:videoId` | 轮询视频生成状态 |

#### 7. `ai-health.ts` — AI 健康检查（`/api/ai`）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/ai/health` | 并行探测全部 16 个 AI 微服务，返回聚合状态 |

---

### 服务层

服务层文件位于 `server/services/`，封装与外部 AI 服务交互的核心逻辑：

#### `ai-proxy.service.ts` — AI 代理核心调度器

- 维护 16 个 AI Flask 微服务的端点映射表
- 统一处理超时（`AI_TIMEOUT_MS`，默认 300,000 ms / 5 分钟）
- 失败自动重试（`AI_MAX_RETRIES`，默认 2 次）
- 将 HTTP 错误和超时统一包装为 `AppError` 抛出

#### `restoration.service.ts` — 修复任务完整生命周期

任务流程如下：

```
接收上传文件
  → 在 restorations 表创建记录（status: 'pending'）
  → 检查用户积分余额（ACADEMIC_MODE=true 时跳过）
  → 扣除积分（ACADEMIC_MODE=true 时跳过）
  → 异步派发到对应 AI Flask 服务
  → 接收 AI 返回结果
  → 将输出文件路径写入数据库（status: 'completed'）
  → 若 AI 调用失败：status: 'failed'，积分退还
```

`ACADEMIC_MODE=true`（默认）跳过积分扣除，适用于学术演示和开发调试。

#### `ai-health.service.ts` — AI 服务健康检查

- 对全部 16 个 AI 服务并行发起 `/health` 探测请求
- 单服务 5 秒无响应视为离线（`offline`）
- 返回聚合结果：每个服务的 `status`（`online` / `offline` / `error`）和响应时间

---

### 中间件栈

Express 中间件按以下顺序注册：

```
请求进入
  ↓ cors()                      # 跨域资源共享配置
  ↓ cookie-parser()             # 解析 Cookie（含 app_session_id JWT）
  ↓ express.json()              # 解析 application/json 请求体
  ↓ 静态文件：uploads/           # 托管用户上传文件
  ↓ JWT 认证中间件               # requireAuth / optionalAuth，注入 req.user
  ↓ 路由处理（/api/*）
  ↓ 静态文件：前端构建产物        # dist/public/
  ↓ SPA 回退（* → index.html）
  ↓ 全局错误处理中间件            # AppError 格式化为 JSON 响应
响应返回
```

#### 认证中间件用法

```typescript
import { requireAuth, optionalAuth } from '../middleware/auth';

// 必须登录才能访问的路由
router.get('/profile', requireAuth, async (req, res) => {
  // TypeScript 可以确定 req.user 不为空
  const userId = req.user!.id;
  const username = req.user!.username;
  // ...
});

// 游客和登录用户均可访问，但行为不同
router.get('/gallery/:category', optionalAuth, async (req, res) => {
  const isLoggedIn = req.user !== undefined;
  // 根据 isLoggedIn 返回不同数量的内容
});
```

#### AppError 统一错误处理

```typescript
import { AppError } from '../middleware/errorHandler';

// 在任意路由/服务中抛出，会被全局中间件捕获并格式化为 JSON
throw new AppError('资源不存在', 404);
throw new AppError('权限不足，请先登录', 403);
throw new AppError('请求参数格式错误', 400);
```

全局错误处理中间件响应格式：

```json
{
  "error": "资源不存在",
  "statusCode": 404
}
```

---

### 数据库

- **引擎**：SQLite（better-sqlite3，启用 WAL 模式）
- **ORM**：Drizzle ORM 0.45（编译期类型安全，运行时零开销）
- **文件路径**：`DATABASE_URL` 环境变量（默认 `./data/huayun.db`）

WAL（Write-Ahead Logging）模式的主要优势：读写操作不互相阻塞，适合多并发请求场景。

#### 5 张数据表

| 表名 | 主要字段 | 说明 |
|------|----------|------|
| `users` | id, username, email, password_hash, created_at | 用户账户 |
| `restorations` | id, user_id, type, status, input_url, output_url, created_at | 修复任务记录 |
| `credits` | id, user_id, amount, created_at | 用户积分余额与流水 |
| `subscriptions` | id, user_id, plan, status, expires_at | 用户订阅计划 |
| `gallery_items` | id, title, category, image_url, description | 画廊藏品数据 |

#### Drizzle ORM 查询示例

```typescript
import { db } from '../db';
import { restorations, users } from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';

// 查询用户最近 20 条修复记录（按时间降序）
const records = await db
  .select()
  .from(restorations)
  .where(eq(restorations.userId, userId))
  .orderBy(desc(restorations.createdAt))
  .limit(20);

// 按状态过滤
const pending = await db
  .select()
  .from(restorations)
  .where(and(eq(restorations.userId, userId), eq(restorations.status, 'pending')));

// 插入新修复任务记录
const [newRecord] = await db
  .insert(restorations)
  .values({
    userId,
    type: 'calligraphy',
    status: 'pending',
    inputUrl: uploadedFileUrl,
  })
  .returning();

// 更新任务状态
await db
  .update(restorations)
  .set({ status: 'completed', outputUrl: resultUrl })
  .where(eq(restorations.id, newRecord.id));
```

#### Cookie 会话机制

- Cookie 名称：`app_session_id`
- 安全属性：`HttpOnly`（JavaScript 不可读取）、`SameSite=Lax`（防 CSRF）
- 内容：JWT token，服务端通过 `JWT_SECRET` 验签

---

## AI 服务集成

项目集成了 16 个独立的 Python Flask AI 微服务，每个服务运行在独立端口，对应不同的文物处理算法：

| 环境变量 | 默认端口 | AI 模型 / 功能描述 |
|----------|----------|--------------------|
| `AI_MAMBA_URL` | 5000 | Mamba 序列状态空间模型 |
| `AI_RELIC2CONTOUR_URL` | 5001 | 文物图像轮廓线稿提取 |
| `AI_SGRGAN_URL` | 5002 | SGRGAN 图像修复与去噪 |
| `AI_LUO_CALLI_URL` | 5003 | 罗氏书法风格生成 |
| `AI_DCADIF_URL` | 5004 | DCADIF 扩散模型修复 |
| `AI_YOLOV8SEG_URL` | 5005 | YOLOv8 实例语义分割 |
| `AI_CONVSRGAN_URL` | 5006 | ConvSRGAN 超分辨率增强 |
| `AI_CECYCLEGGAN_URL` | 5007 | CE-CycleGAN 艺术风格迁移 |
| `AI_SGCGAN_URL` | 5008 | SGCGAN 传统纹样生成 |
| `AI_FHS_ADAPTER_URL` | 5009 | FHS Adapter 融合修复 |
| `AI_CALLIPAINT_URL` | 5010 | CalliPaint 书画融合生成 |
| `AI_FDA_CHI_URL` | 5011 | FDA-CHI 古文字上色 |
| `AI_CLPOTR_URL` | 5012 | CLPOTR 古诗意境图像生成 |
| `AI_ADAMPI_URL` | 5013 | AdaMPI 多视角三维生成 |
| `AI_M3FPAINTER_URL` | 8000 | M3FPainter 水墨融合绘画 |
| `AI_M3SFORMER_URL` | 25565 | M3SFormer Transformer 壁画修复 |

各模型的详细输入输出格式请参见 `docs/AI_MODELS.md`。

#### 通过 ai-proxy.service.ts 调用 AI 服务

```typescript
import { aiProxy } from '../services/ai-proxy.service';

// 在路由 handler 中调用
const result = await aiProxy.call('sgrgan', {
  image: base64ImageData,
  params: {
    denoise_level: 0.8,
    enhance_details: true,
  },
});
// result 为 Flask 服务返回的 JSON 数据
```

#### AI 健康状态检查

```bash
# 检查所有 16 个 AI 服务的在线状态
curl http://localhost:3000/api/ai/health
```

响应示例：

```json
{
  "services": {
    "sgrgan": { "status": "online", "responseTimeMs": 23 },
    "m3sformer": { "status": "offline", "error": "Connection refused" },
    "yolov8seg": { "status": "online", "responseTimeMs": 41 }
  },
  "onlineCount": 14,
  "totalCount": 16
}
```

---

## 环境变量配置

所有环境变量在 `server/config/env.ts` 中通过 **Zod 4** 进行运行时验证。服务器启动时若有必填项缺失或格式错误，进程会立即以非零状态码退出并打印明确的错误信息。

### 完整配置清单（`.env` 文件）

```bash
# ===== 基础配置 =====
NODE_ENV=development             # development | production | test
PORT=3000                        # HTTP 监听端口

# JWT 签名密钥（必填，最少 32 字符）
# 生成命令：node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET=your_jwt_secret_at_least_32_characters

# ===== 数据库与存储 =====
DATABASE_URL=./data/huayun.db    # SQLite 数据库文件路径
UPLOAD_DIR=./uploads             # 用户上传文件存储目录

# ===== 功能开关 =====
# true：跳过积分扣除，适用于演示和学术环境（默认值）
# false：启用完整积分系统
ACADEMIC_MODE=true

# ===== AI 微服务地址 =====
AI_MAMBA_URL=http://localhost:5000
AI_RELIC2CONTOUR_URL=http://localhost:5001
AI_SGRGAN_URL=http://localhost:5002
AI_LUO_CALLI_URL=http://localhost:5003
AI_DCADIF_URL=http://localhost:5004
AI_YOLOV8SEG_URL=http://localhost:5005
AI_CONVSRGAN_URL=http://localhost:5006
AI_CECYCLEGGAN_URL=http://localhost:5007
AI_SGCGAN_URL=http://localhost:5008
AI_FHS_ADAPTER_URL=http://localhost:5009
AI_CALLIPAINT_URL=http://localhost:5010
AI_FDA_CHI_URL=http://localhost:5011
AI_CLPOTR_URL=http://localhost:5012
AI_ADAMPI_URL=http://localhost:5013
AI_M3FPAINTER_URL=http://localhost:8000
AI_M3SFORMER_URL=http://localhost:25565

# ===== AI 请求调优 =====
AI_TIMEOUT_MS=300000             # 单次 AI 请求超时毫秒数（默认 5 分钟）
AI_MAX_RETRIES=2                 # AI 请求失败后的自动重试次数

# ===== 外部 API =====
# 数字人对话：DeepSeek AI 接口地址
AI_GATEWAY_URL=https://api.deepseek.com

# 数字人视频生成：Seedance API 密钥
AI_GATEWAY_API_KEY=your_seedance_api_key_here
```

---

## 开发规范

### 新增页面

以下是完整的添加一个新页面的步骤（以新增"文物鉴定"页为例）：

**第一步：创建页面组件文件**

```tsx
// client/src/pages/RelicAppraisal.tsx
import { motion } from 'framer-motion';
import StickyHeader from '@/components/StickyHeader';
import { Footer } from '@/components/layout/Footer';

export default function RelicAppraisal() {
  return (
    <div className="min-h-screen bg-[#0a0603] text-[#E8E3D1]">
      <StickyHeader />

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="container mx-auto px-4 py-16"
      >
        <h1 className="font-serif text-4xl text-[#D4A76A] mb-4">
          文物鉴定
        </h1>
        <p className="text-[#E8E3D1]/80 mb-8">
          上传文物图像，AI 自动识别类型与年代。
        </p>

        {/* 页面内容 */}
      </motion.main>

      <Footer />
    </div>
  );
}
```

**第二步：在 App.tsx 中注册路由**

```tsx
// client/src/App.tsx

// 1. 顶部添加懒加载声明（与其他 lazy import 放在一起）
const RelicAppraisal = lazyRetry(() => import('./pages/RelicAppraisal'));

// 2. 在路由列表中添加（注意：精确路径应在动态参数路径前面）
<Route path="/relic-appraisal">
  <RouteErrorBoundary>
    <Suspense fallback={<PageSkeleton />}>
      <RelicAppraisal />
    </Suspense>
  </RouteErrorBoundary>
</Route>
```

**第三步（可选）：需要登录时添加 ProtectedRoute**

```tsx
<Route path="/relic-appraisal">
  <ProtectedRoute>
    <RouteErrorBoundary>
      <Suspense fallback={<PageSkeleton />}>
        <RelicAppraisal />
      </Suspense>
    </RouteErrorBoundary>
  </ProtectedRoute>
</Route>
```

**第四步（可选）：在导航中添加入口**

```tsx
// 在 StickyHeader.tsx 或 MobileMenu.tsx 中
import { Link } from 'wouter';

<Link href="/relic-appraisal">文物鉴定</Link>
```

---

### 新增 API 端点

以下是完整的添加一个新 API 端点的步骤：

**第一步：在路由文件中添加处理函数**

```typescript
// server/routes/restoration.ts（在已有文件中添加，或新建路由文件）
import { z } from 'zod';

// 定义请求体 Schema（Zod 4）
const appraisalSchema = z.object({
  imageId: z.string().uuid('imageId 必须是合法 UUID'),
  analysisDepth: z.enum(['quick', 'standard', 'deep']).default('standard'),
});

// POST /api/restorations/appraisal
router.post('/appraisal', requireAuth, async (req, res, next) => {
  try {
    // 1. 验证请求参数
    const parseResult = appraisalSchema.safeParse(req.body);
    if (!parseResult.success) {
      throw new AppError(`参数验证失败: ${parseResult.error.message}`, 400);
    }

    const { imageId, analysisDepth } = parseResult.data;
    const userId = req.user!.id;

    // 2. 调用服务层
    const result = await restorationService.appraise(userId, imageId, analysisDepth);

    // 3. 返回结果
    res.json({ success: true, data: result });
  } catch (error) {
    next(error); // 必须传给全局错误处理，不要在这里直接 res.status(500)
  }
});
```

**第二步（新建路由文件时）：在 server/index.ts 挂载**

```typescript
// server/index.ts
import myNewRouter from './routes/myNew';

// 挂载到 /api 命名空间
app.use('/api/my-feature', myNewRouter);
```

**第三步：在前端调用新端点**

```typescript
// 推荐：封装在 React Query 中
const useAppraisal = (imageId: string) =>
  useMutation({
    mutationFn: async (params: { imageId: string; analysisDepth: string }) => {
      const response = await fetch('/api/restorations/appraisal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // 携带 app_session_id Cookie
        body: JSON.stringify(params),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || '请求失败');
      }
      return response.json();
    },
  });
```

---

### 新增 AI 服务调用

当需要接入一个新的 Python Flask AI 微服务时：

**第一步：在 `server/config/env.ts` 中注册新环境变量**

```typescript
// server/config/env.ts
const envSchema = z.object({
  // ... 已有字段 ...

  // 新增 AI 服务 URL（提供合理默认值）
  AI_MY_NEW_MODEL_URL: z.string().url().default('http://localhost:5020'),
});

export const env = envSchema.parse(process.env);
```

**第二步：在 `ai-proxy.service.ts` 中注册服务标识符**

```typescript
// server/services/ai-proxy.service.ts
const AI_ENDPOINTS: Record<string, string> = {
  // ... 已有端点 ...
  'my-new-model': env.AI_MY_NEW_MODEL_URL,
};
```

**第三步：在路由中调用**

```typescript
// server/routes/restoration.ts
import { aiProxy } from '../services/ai-proxy.service';

router.post('/my-new-feature', requireAuth, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('请上传图像文件', 400);

    // 调用 AI 服务（ai-proxy 会自动处理超时和重试）
    const aiResult = await aiProxy.call('my-new-model', {
      image: req.file.path,   // 或 base64 编码，取决于 Flask 服务接口
      params: { mode: 'fast' },
    });

    res.json({ success: true, result: aiResult });
  } catch (error) {
    next(error);
  }
});
```

**第四步：在 `.env` 中配置新服务地址**

```bash
AI_MY_NEW_MODEL_URL=http://localhost:5020
```

**第五步（可选）：在 `ai-health.service.ts` 中加入健康检查**

新服务会自动包含在健康检查中，前提是在 `AI_ENDPOINTS` 映射表中已注册。

---

## 构建与部署

### 生产构建

```bash
# 1. 确保类型检查无误
npm run check

# 2. 执行构建（前端 Vite 打包 + 后端 TypeScript 编译）
npm run build
```

**构建产物：**

- 前端静态资源：`dist/public/`（由 Express 静态中间件托管）
- 后端编译产物：`dist/server/`（Node.js 直接执行）

### 生产启动

```bash
NODE_ENV=production node dist/server/index.js
```

建议配合 PM2 或 systemd 管理进程：

```bash
# 使用 PM2
pm2 start dist/server/index.js --name huayun-birth
pm2 save
```

### 生产环境必改配置

```bash
NODE_ENV=production

# 使用强随机密钥（务必替换）
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")

# 关闭学术模式，启用完整积分系统
ACADEMIC_MODE=false

# 使用绝对路径存储数据库
DATABASE_URL=/data/huayun/production.db
UPLOAD_DIR=/data/huayun/uploads
```

### 目录权限

```bash
# 确保数据库目录和上传目录对 Node.js 进程可写
mkdir -p /data/huayun/uploads
chmod 755 /data/huayun/uploads
```

---

## 常见问题排查

### 服务器启动时报环境变量错误

**症状：** 启动时出现类似 `JWT_SECRET must be at least 32 characters` 的错误并退出

**解决：** 检查 `.env` 文件是否存在，以及 `JWT_SECRET` 是否已设置且长度 ≥ 32 字符：

```bash
# 快速生成符合要求的密钥
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

### AI 任务长时间停在 pending 状态

**症状：** 提交修复任务后，状态一直是 `pending`，未变为 `completed`

**排查步骤：**

```bash
# 1. 检查 AI 服务整体状态
curl http://localhost:3000/api/ai/health | jq .

# 2. 单独测试对应 Flask 服务是否响应
curl http://localhost:5002/health

# 3. 查看服务器日志中的 AI 调用错误
# （日志位置取决于启动方式）

# 4. 检查 AI_TIMEOUT_MS 是否足够大（图像处理可能需要 3-5 分钟）
```

---

### 文件上传返回 413 错误

**症状：** 上传大图时返回 `413 Request Entity Too Large`

**解决：** 在 `server/index.ts` 中调整 Express body parser 限制：

```typescript
// server/index.ts
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
```

同时检查 Multer 配置中的 `limits.fileSize` 是否足够。

---

### Vite 热重载（HMR）不生效

**症状：** 修改前端代码后浏览器不自动刷新

**解决：** 若在虚拟机或容器中开发，需要在 `vite.config.ts` 中启用文件系统轮询：

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    watch: {
      usePolling: true,
      interval: 1000,
    },
  },
});
```

---

### 数据库 Schema 变更流程

当需要修改数据库表结构时，使用 Drizzle Kit：

```bash
# 1. 修改 server/db/schema.ts 中的表定义

# 2. 生成迁移 SQL 文件（会在 drizzle/ 目录创建 .sql 文件）
npx drizzle-kit generate

# 3. 检查生成的 SQL，确认无误后应用迁移
npx drizzle-kit migrate

# 开发阶段快速推送（直接 diff 并应用，不生成迁移文件）
# 注意：此操作可能删除列，生产环境禁用
npx drizzle-kit push
```

---

### TypeScript 类型检查失败

在提交代码或打包前，务必确保类型检查通过：

```bash
npm run check
```

常见类型错误处理方式：

- `req.user` 类型报错：确认路由已挂载 `requireAuth` 中间件，并在 handler 中使用 `req.user!.id`（非空断言）
- Drizzle 返回类型不匹配：使用 `typeof schema.tableName.$inferSelect` 获取精确的行类型
- 模块路径找不到：检查 `tsconfig.json` 中的 `paths` 配置是否包含 `@/` 别名

---

*本文档随代码迭代更新。如发现内容有误或需要补充，请直接修改此文件并提交。*
