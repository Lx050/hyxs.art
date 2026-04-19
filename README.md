# 画韵新生 HuaYun Rebirth

**基于深度学习的中国传统艺术数字化修复与创作平台**

> 2026 中国大学生计算机设计大赛 · 西北地区赛参赛作品

---

## 一、项目概述

**画韵新生**是一个集成了 16 种深度学习模型的中国传统文化遗产数字化修复与创作平台。运用 AI 技术对古画、壁画、碑刻等文化遗产进行智能修复与再创作，并通过数字人交互让历史人物"活起来"，让传统艺术在数字时代焕发新生。

### 核心目标

- **虚拟复原** — 7 种 AI 模型覆盖古画修复、壁画修复、轮廓提取、碑刻修复、书法生成、融合修复、文本上色
- **智绘生成** — 5 种 AI 模型实现语义分割、超分辨率、风格迁移、线稿上色、山水画生成
- **活化应用** — 4 种 AI 模型提供书法山水融合、多模态国画生成、图像外推、多视角 3D
- **数字人交互** — 10 位历史人物 AI 对话 + Seedance 视频生成 + 水墨剪影

---

## 二、技术栈

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.3 | UI 框架 |
| TypeScript | 5.8 | 类型安全 |
| Vite | 7.1 | 构建工具 + HMR |
| TailwindCSS | 4.x | 原子化样式 |
| Wouter | 3.3 | 轻量路由（非 React Router） |
| TanStack React Query | 4.x | 服务端状态管理 |
| Framer Motion | 12.x | 动画引擎 |
| Radix UI | — | 无障碍基础组件（Dialog/Tooltip/Slot） |
| Lucide | — | 图标库 |

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| Express | 4.21 | HTTP 服务框架 |
| better-sqlite3 | 12.x | SQLite 数据库（WAL 模式） |
| Drizzle ORM | 0.45 | 类型安全 ORM |
| JWT | — | 认证令牌（Cookie: `app_session_id`） |
| Multer | 2.1 | 文件上传处理 |
| Zod | 4.x | 运行时校验（环境变量 + 请求体） |

### AI 服务

| 类别 | 模型数 | 运行环境 |
|------|--------|----------|
| Python Flask 微服务 | 16 个 | CUDA 11.8+ / Conda 虚拟环境 |
| DeepSeek Chat | 1 | 云端 API（数字人对话） |
| Seedance 1.0 Pro | 1 | 字节跳动视频生成 API |

---

## 三、系统架构

```
┌──────────────────────────────────────────────────────┐
│                    客户端 (React SPA)                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │ 虚拟复原  │ │ 智绘生成  │ │ 活化应用  │ │ 数字人  │ │
│  │ 7 功能页  │ │ 5 功能页  │ │ 4 功能页  │ │ 10角色  │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬────┘ │
│       └──────────┬──┴───────────┬┘            │      │
│          TanStack React Query  Wouter 路由     │      │
└──────────────────┬─────────────────────────────┘      │
                   │ HTTP/REST                          │
┌──────────────────┴─────────────────────────────┐      │
│              Express 服务端 (:3000)              │      │
│  ┌───────┐ ┌──────────┐ ┌────────┐ ┌────────┐ │      │
│  │ auth  │ │restoration│ │gallery │ │digital │ │      │
│  │       │ │          │ │        │ │-human  │ │      │
│  └───┬───┘ └────┬─────┘ └───┬────┘ └───┬────┘ │      │
│      │          │           │           │      │      │
│  ┌───┴──────────┴───────────┴───────────┘      │      │
│  │         ai-proxy.service.ts                 │      │
│  └──────────────┬──────────────────────┘       │      │
│   SQLite (WAL)  │                              │      │
│   Drizzle ORM   │                              │      │
└─────────────────┼──────────────────────────────┘      │
                  │ HTTP                                 │
┌─────────────────┴──────────────────────────────┐      │
│          16 个 Python Flask AI 微服务            │      │
│  :5000 IGILR    :5001 Relic2C   :5002 SGRGAN   │      │
│  :5003 LuoCalli :5004 DCADif    :5005 YOLOv8   │      │
│  :5006 ConvSR   :5007 CECycle   :5008 SGCGAN   │      │
│  :5009 FHS      :5010 CalliP    :5011 FDAChi   │      │
│  :5012 CLPOTR   :5013 AdaMPI    :8000 M3FP     │      │
│  :25565 M3SF                                   │      │
└────────────────────────────────────────────────┘      │
                                                        │
┌───────────────────────────────────────────────────────┘
│              云端 AI Gateway
│  DeepSeek Chat API → 数字人对话
│  Seedance 1.0 Pro  → 角色视频生成
└───────────────────────────────────────────────────────┘
```

---

## 四、前端页面路由

共 **27 个路由**，按模块分组：

### 通用页面

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | Home | 首页（Eager 加载） |
| `/login` | Login | 登录/注册 |
| `/dashboard` | Dashboard | 用户面板 |
| `/pricing` | Pricing | 套餐定价 |
| `/gallery/:category` | GalleryPage | 画廊分类浏览 |
| `/gallery/:category/:id` | ArtworkDetailPage | 作品详情 |
| `/404` | NotFound | 404 页面 |

### 虚拟复原模块

| 路径 | 页面 | AI 模型 |
|------|------|---------|
| `/virtual-restoration` | VirtualRestoration | 模块导航 |
| `/ancient-painting-restoration` | AncientPaintingRestoration | SGRGAN |
| `/mural-restoration` | MuralRestoration | DCADif |
| `/calligraphy-generation` | CalligraphyGeneration | LUO-Calli |
| `/outline-analysis` | OutlineAnalysis | Relic2Contour |
| `/stele-restoration` | SteleRestoration | SGRGAN |
| `/fusion-repair` | FusionRepair | Mamba/IGILR |
| `/text-colorization` | TextColorization | M3FPainter |

### 智绘生成模块

| 路径 | 页面 | AI 模型 |
|------|------|---------|
| `/ai-generation` | SmartCreation | 模块导航 |
| `/semantic-segmentation` | SemanticSegmentation | YOLOv8Seg |
| `/super-resolution` | SuperResolution | ConvSRGAN |
| `/style-transfer` | StyleTransfer | CE-CycleGAN |
| `/pattern-generation` | PatternGeneration | SGCGAN |
| `/ai-generation/ink-painting` | InkPaintingGeneration | FHS-Adapter |
| `/ai-generation/callipaint` | CalliPaintGeneration | CalliPaint |

### 活化应用模块

| 路径 | 页面 | AI 模型 |
|------|------|---------|
| `/cultural-activation` | CulturalActivation | 模块导航 |
| `/cultural-activation/image-outpainting` | ImageOutpainting | CLPOTR |
| `/cultural-activation/multi-view` | MultiViewGeneration | AdaMPI |

### 数字人模块

| 路径 | 页面 | 说明 |
|------|------|------|
| `/digital-human` | DigitalHumanPage | 10 位历史人物选择 |
| `/digital-human/:characterId` | DigitalHumanCharacterPage | 角色独立交互页 |

---

## 五、后端 API 端点

共 **7 个路由模块**，**19 个端点**：

| 模块 | 端点 | 方法 | 认证 |
|------|------|------|------|
| **认证** | `/api/auth/register` | POST | - |
| | `/api/auth/login` | POST | - |
| | `/api/auth/logout` | POST | - |
| | `/api/auth/me` | GET | 需要 |
| **修复任务** | `/api/restoration/` | POST | 需要 |
| | `/api/restoration/calligraphy` | POST | 需要 |
| | `/api/restoration/ink-painting` | POST | 需要 |
| | `/api/restoration/callipaint` | POST | 需要 |
| | `/api/restoration/:id` | GET | 需要 |
| | `/api/restoration/` | GET | 需要 |
| **画廊** | `/api/gallery/:category` | GET | 可选 |
| | `/api/gallery/search` | GET | 可选 |
| **用户** | `/api/user/dashboard` | GET | 需要 |
| **订阅** | `/api/subscription/` | GET | 需要 |
| | `/api/subscription/cancel` | POST | 需要 |
| **数字人** | `/api/digital-human/generate-video` | POST | - |
| | `/api/digital-human/video-status/:videoId` | GET | - |
| **AI 健康** | `/api/ai/health` | GET | - |
| **系统** | `/api/health` | GET | - |

> 详细 API 文档见 [docs/API.md](docs/API.md)

---

## 六、环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | 3000 | 服务端口 |
| `JWT_SECRET` | — | JWT 密钥（至少 32 字符） |
| `DATABASE_URL` | ./data/huayun.db | SQLite 数据库路径 |
| `UPLOAD_DIR` | ./uploads | 上传文件目录 |
| `ACADEMIC_MODE` | true | 学术模式（跳过积分扣除） |
| `AI_SGRGAN_URL` | http://127.0.0.1:5002 | SGRGAN 古画修复 |
| `AI_DCADIF_URL` | http://127.0.0.1:5004 | DCADif 壁画修复 |
| `AI_RELIC2CONTOUR_URL` | http://127.0.0.1:5001 | 轮廓提取 |
| `AI_LUO_CALLI_URL` | http://127.0.0.1:5003 | 书法生成 |
| `AI_M3SFORMER_URL` | http://127.0.0.1:25565 | 壁画语义修复 |
| `AI_YOLOV8SEG_URL` | http://127.0.0.1:5005 | 语义分割 |
| `AI_CONVSRGAN_URL` | http://127.0.0.1:5006 | 超分辨率 |
| `AI_CECYCLEGGAN_URL` | http://127.0.0.1:5007 | 风格迁移 |
| `AI_SGCGAN_URL` | http://127.0.0.1:5008 | 线稿上色 |
| `AI_FHS_ADAPTER_URL` | http://127.0.0.1:5009 | 山水画生成 |
| `AI_CALLIPAINT_URL` | http://127.0.0.1:5010 | 书法山水融合 |
| `AI_FDA_CHI_URL` | http://127.0.0.1:5011 | 多模态国画 |
| `AI_CLPOTR_URL` | http://127.0.0.1:5012 | 图像外推 |
| `AI_MAMBA_URL` | http://127.0.0.1:5000 | 融合修复 |
| `AI_ADAMPI_URL` | http://127.0.0.1:5013 | 多视角 3D |
| `AI_M3FPAINTER_URL` | http://127.0.0.1:8000 | 文本上色 |
| `AI_GATEWAY_URL` | https://api.deepseek.com | 数字人对话 API |
| `AI_GATEWAY_API_KEY` | — | AI Gateway 密钥 |
| `AI_VIDEO_MODEL` | byteplus/seedance-1-0-pro | 视频生成模型 |
| `AI_TIMEOUT_MS` | 300000 | AI 调用超时（ms） |
| `AI_MAX_RETRIES` | 2 | AI 调用重试次数 |

---

## 七、快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/Lx050/huayun-birth-cn.git
cd huayun-birth-cn

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env，设置 JWT_SECRET（至少32字符）

# 4. 启动开发服务器
npm run dev
# 默认 http://localhost:3000
```

### 生产构建

```bash
npm run build          # 前端 + 后端编译
npm start              # 启动生产服务器
```

### 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（Vite HMR + Express） |
| `npm run build` | 生产构建 |
| `npm run check` | TypeScript 类型检查 |
| `npm run format` | 代码格式化 |

---

## 八、项目目录

```
huayun-birth-cn/
├── client/                     # 前端源码
│   ├── src/
│   │   ├── App.tsx             # 路由定义（27 个路由）
│   │   ├── pages/              # 27 个页面组件
│   │   ├── components/
│   │   │   ├── ui/             # 5 个 shadcn/ui 基础组件
│   │   │   ├── decorative/     # 10 个中国传统装饰组件
│   │   │   ├── restoration/    # 6 个修复工作流组件
│   │   │   ├── digital-human/  # 5 个数字人组件
│   │   │   └── layout/         # 布局组件
│   │   ├── contexts/           # Auth + Theme Context
│   │   ├── hooks/              # 自定义 Hooks
│   │   ├── lib/api/            # API 调用封装
│   │   └── data/               # 静态数据（角色、画廊）
│   └── public/                 # 静态资源
├── server/                     # 后端源码
│   ├── routes/                 # 7 个路由模块
│   ├── services/               # 3 个服务层
│   ├── config/env.ts           # 环境变量校验（Zod）
│   ├── db/                     # 数据库 Schema + 迁移
│   └── middleware/             # 认证 + 错误处理
├── shared/                     # 前后端共享类型
│   ├── const.ts                # Cookie 名称等常量
│   ├── products.ts             # 订阅套餐和积分商品
│   ├── galleries.ts            # 画廊分类元数据
│   └── types/                  # 共享 TypeScript 类型
├── docs/                       # 文档
│   ├── DEVELOPMENT.md          # 开发指南
│   ├── API.md                  # API 参考
│   ├── DEPLOYMENT.md           # 部署指南
│   ├── AI_MODELS.md            # AI 模型对照表
│   └── openapi.yaml            # OpenAPI 3.0 规范
└── scripts/                    # 工具脚本
```

---

## 九、合规说明

本项目面向 **2026 中国大学生计算机设计大赛**，严格遵守大赛 AI 工具使用规范：

### 允许使用的 AI 工具（15 个）

通义、文心一言、DeepSeek、Kimi、智谱清言、讯飞星火、豆包/即梦、稿定设计、和鲸 ModelWhale、腾讯混元

### 本项目使用的 AI 工具，其余皆为自研

- **豆包** — AI编程工具
- **字节 Seedance** — 角色视频生成
- **部署通义千问** — 数字人对话LLM

---

## 十、文档索引

| 文档 | 说明 |
|------|------|
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | 前后端架构详解、组件结构、开发规范 |
| [docs/API.md](docs/API.md) | 完整 API 端点参考（含 curl 示例） |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | 部署指南（16 个 AI 服务 + PM2 + Docker） |
| [docs/AI_MODELS.md](docs/AI_MODELS.md) | 16 个 AI 模型技术参数对照表 |
| [docs/openapi.yaml](docs/openapi.yaml) | OpenAPI 3.0 机器可读规范 |

---

## 许可证

MIT License
