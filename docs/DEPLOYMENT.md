# 华韵新生 部署指南

> 版本：1.0 | 更新日期：2026-04-04

---

## 目录

1. [环境要求](#1-环境要求)
2. [快速部署（开发环境）](#2-快速部署开发环境)
3. [生产环境部署](#3-生产环境部署)
4. [完整环境变量配置](#4-完整环境变量配置)
5. [AI 模型服务部署（16个服务）](#5-ai-模型服务部署)
6. [PM2 进程管理](#6-pm2-进程管理)
7. [Nginx 反向代理配置](#7-nginx-反向代理配置)
8. [Docker 部署](#8-docker-部署)
9. [常见问题排查](#9-常见问题排查)
10. [性能优化建议](#10-性能优化建议)
11. [安全检查清单](#11-安全检查清单)

---

## 1. 环境要求

### 1.1 系统依赖

| 组件 | 最低版本 | 推荐版本 | 说明 |
|------|---------|---------|------|
| Node.js | 20 LTS | 22 LTS | 后端 API 服务器 |
| npm | 10.x | 最新 | 包管理器 |
| Python | 3.10 | 3.11 | AI 模型推理服务 |
| CUDA | 11.8 | 12.1 | GPU 并行计算 |
| cuDNN | 8.6 | 8.9 | 深度神经网络加速库 |
| Conda / Miniconda | 23.x | 最新 | Python 环境隔离管理 |
| Nginx | 1.20+ | 1.24+ | 反向代理（生产环境） |
| SQLite | 3.39+ | 内置 | 默认数据库（轻量部署） |

### 1.2 硬件要求

| 场景 | CPU | 内存 | GPU 显存 | 存储 |
|------|-----|------|---------|------|
| 开发/演示 | 8核+ | 32GB | 16GB（单卡） | 100GB SSD |
| 生产（全服务） | 16核+ | 64GB | 40GB+（多卡） | 500GB NVMe |
| 推荐配置 | 32核+ | 128GB | 80GB（A100/H100） | 1TB NVMe |

> **注意**：16 个 AI 服务全部并发运行时，GPU 显存峰值需求约为 70GB。建议使用多 GPU 服务器或按需启动服务。

### 1.3 操作系统

- Ubuntu 20.04 LTS / 22.04 LTS（推荐）
- CentOS 7 / Rocky Linux 8+
- Debian 11+

---

## 2. 快速部署（开发环境）

### 2.1 克隆项目

```bash
git clone <repository-url> huayun-birth-cn
cd huayun-birth-cn
```

### 2.2 安装 Node.js 依赖

```bash
# 确认 Node.js 版本
node --version  # 应为 v20.x 或以上

# 安装依赖
npm install

# 验证安装
ls node_modules/.bin/vite && echo "依赖安装成功"
```

### 2.3 配置环境变量

```bash
# 复制示例配置文件
cp .env.example .env

# 编辑配置
nano .env
```

开发环境最小配置：

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=dev-secret-key-change-in-production-32chars
DATABASE_URL=./data/huayun.db
UPLOAD_DIR=./uploads
ACADEMIC_MODE=true
```

### 2.4 初始化数据库

```bash
# 创建数据目录
mkdir -p data uploads

# 运行数据库迁移（如有）
npm run db:migrate
```

### 2.5 启动开发服务器

```bash
npm run dev
```

服务启动后访问：`http://localhost:3000`

---

## 3. 生产环境部署

### 3.1 系统初始化

```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 安装系统依赖
sudo apt install -y curl wget git build-essential nginx sqlite3

# 安装 Node.js 20 LTS（通过 nvm）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
nvm alias default 20

# 全局安装 PM2
npm install -g pm2

# 安装 Miniconda（用于 AI 服务）
wget https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh
bash Miniconda3-latest-Linux-x86_64.sh -b -p /opt/conda
echo 'export PATH="/opt/conda/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### 3.2 验证 CUDA 环境

```bash
# 检查 NVIDIA 驱动
nvidia-smi

# 检查 CUDA 版本
nvcc --version

# 检查 PyTorch CUDA 支持（任意 conda 环境中）
python -c "import torch; print(torch.cuda.is_available(), torch.version.cuda)"
```

### 3.3 构建前端

```bash
cd huayun-birth-cn

# 安装生产依赖
npm ci --omit=dev

# 构建静态资源
npm run build

# 验证构建产物
ls dist/
```

### 3.4 配置生产环境变量

```bash
# 生成安全的 JWT_SECRET（32字符以上）
openssl rand -base64 48

# 编辑生产配置
cp .env.example .env.production
nano .env.production
```

完整生产环境配置见 [第4节](#4-完整环境变量配置)。

### 3.5 创建系统服务用户（推荐）

```bash
# 创建专用用户
sudo useradd -r -m -s /bin/bash huayun
sudo chown -R huayun:huayun /opt/huayun-birth-cn

# 以 huayun 用户运行服务
sudo -u huayun pm2 start ecosystem.config.js
```

---

## 4. 完整环境变量配置

在项目根目录创建 `.env` 文件（生产环境建议使用 `.env.production`）：

```env
# ═══════════════════════════════════════════════
# 核心配置
# ═══════════════════════════════════════════════
NODE_ENV=production
PORT=3000

# JWT 密钥（生产环境必须替换为随机字符串，至少32位）
JWT_SECRET=<至少32个字符的随机字符串>

# 数据库路径（SQLite 文件路径）
DATABASE_URL=./data/huayun.db

# 文件上传目录
UPLOAD_DIR=./uploads

# 学术演示模式（true=跳过积分扣除，适用于演示场景）
ACADEMIC_MODE=true

# ═══════════════════════════════════════════════
# 16个 AI 模型服务地址
# ═══════════════════════════════════════════════

# ── 虚拟复原模块（7个模型）──────────────────────
# SGRGAN：线稿引导山水画修复
AI_SGRGAN_URL=http://127.0.0.1:5002

# DCADif：壁画扩散修复
AI_DCADIF_URL=http://127.0.0.1:5004

# Relic2Contour：文物轮廓提取
AI_RELIC2CONTOUR_URL=http://127.0.0.1:5001

# LUO-Calli：书法风格生成
AI_LUO_CALLI_URL=http://127.0.0.1:5003

# M3SFormer：壁画语义分割修复
AI_M3SFORMER_URL=http://127.0.0.1:25565

# Mamba/IGILR：古画融合修复
AI_MAMBA_URL=http://127.0.0.1:5000

# M3FPainter：文本引导图像上色
AI_M3FPAINTER_URL=http://127.0.0.1:8000

# ── 智绘生成模块（5个模型）──────────────────────
# YOLOv8Seg：语义分割
AI_YOLOV8SEG_URL=http://127.0.0.1:5005

# ConvSRGAN：超分辨率重建
AI_CONVSRGAN_URL=http://127.0.0.1:5006

# CE-CycleGAN：风格迁移
AI_CECYCLEGGAN_URL=http://127.0.0.1:5007

# SGCGAN：线稿自动上色
AI_SGCGAN_URL=http://127.0.0.1:5008

# FHS-Adapter：山水画条件生成
AI_FHS_ADAPTER_URL=http://127.0.0.1:5009

# ── 活化应用模块（4个模型）──────────────────────
# CalliPaint：书法山水融合生成
AI_CALLIPAINT_URL=http://127.0.0.1:5010

# FDA-Chi：多模态国画生成
AI_FDA_CHI_URL=http://127.0.0.1:5011

# CLPOTR：图像外推（outpainting）
AI_CLPOTR_URL=http://127.0.0.1:5012

# AdaMPI：多视角3D生成
AI_ADAMPI_URL=http://127.0.0.1:5013

# ═══════════════════════════════════════════════
# AI 调用全局配置
# ═══════════════════════════════════════════════
# 请求超时时间（毫秒），AI 推理可能耗时较长
AI_TIMEOUT_MS=300000

# 失败重试次数
AI_MAX_RETRIES=2

# ═══════════════════════════════════════════════
# AI Gateway（数字人对话 + 视频生成）
# ═══════════════════════════════════════════════
AI_GATEWAY_URL=https://api.deepseek.com
AI_GATEWAY_API_KEY=<your-deepseek-api-key>

# 视频生成模型（BytePlus SeedancePro）
AI_VIDEO_MODEL=byteplus/seedance-1-0-pro
```

---

## 5. AI 模型服务部署

### 5.1 全部 16 个 AI 服务汇总

| # | 模型名称 | 端口 | Conda 环境 | 所属模块 | GPU 显存 |
|---|---------|------|-----------|---------|---------|
| 1 | Relic2Contour | 5001 | `relic2contour` | 虚拟复原 | ~2GB |
| 2 | SGRGAN | 5002 | `sgrgan` | 虚拟复原 | ~4GB |
| 3 | LUO-Calli | 5003 | `One-DM` | 虚拟复原 | ~4GB |
| 4 | DCADif | 5004 | `dcadif` | 虚拟复原 | ~6GB |
| 5 | YOLOv8Seg | 5005 | `yolov8seg` | 智绘生成 | ~2GB |
| 6 | ConvSRGAN | 5006 | `convsrgan` | 智绘生成 | ~4GB |
| 7 | CE-CycleGAN | 5007 | `pytorch-CycleGAN-and-pix2pix` | 智绘生成 | ~4GB |
| 8 | SGCGAN | 5008 | `SGCGAN` | 智绘生成 | ~4GB |
| 9 | FHS-Adapter | 5009 | `fhs` | 智绘生成 | ~6GB |
| 10 | CalliPaint | 5010 | `callipaint` | 活化应用 | ~6GB |
| 11 | FDA-Chi | 5011 | `fhs` | 活化应用 | ~6GB |
| 12 | CLPOTR | 5012 | `clpotr` | 活化应用 | ~4GB |
| 13 | AdaMPI | 5013 | `adampi` | 活化应用 | ~4GB |
| 14 | M3SFormer | 25565 | `m3sformer` | 虚拟复原 | ~8GB |
| 15 | Mamba/IGILR | 5000 | `xiufu_win` | 虚拟复原 | ~6GB |
| 16 | M3FPainter | 8000 | `m3fpainter` | 虚拟复原 | ~4GB |

> **说明**：FHS-Adapter（端口5009）和 FDA-Chi（端口5011）共用同一个 Conda 环境 `fhs`，需要在不同目录下分别启动。

---

### 5.2 各服务启动命令

以下每个服务均需进入对应的服务目录后执行。假设所有 AI 服务代码位于 `/opt/ai-services/` 下各自的子目录中。

#### 模型 1：Relic2Contour（文物轮廓提取）

```bash
conda activate relic2contour
cd /opt/ai-services/relic2contour
python app.py
# 监听端口：5001 | 显存：~2GB
```

#### 模型 2：SGRGAN（线稿引导山水画修复）

```bash
conda activate sgrgan
cd /opt/ai-services/sgrgan
python app.py
# 监听端口：5002 | 显存：~4GB
```

#### 模型 3：LUO-Calli（书法风格生成）

```bash
conda activate One-DM
cd /opt/ai-services/luo-calli
python app.py
# 监听端口：5003 | 显存：~4GB
```

#### 模型 4：DCADif（壁画扩散修复）

```bash
conda activate dcadif
cd /opt/ai-services/dcadif
python app.py
# 监听端口：5004 | 显存：~6GB
```

#### 模型 5：YOLOv8Seg（语义分割）

```bash
conda activate yolov8seg
cd /opt/ai-services/yolov8seg
python app.py
# 监听端口：5005 | 显存：~2GB
```

#### 模型 6：ConvSRGAN（超分辨率重建）

```bash
conda activate convsrgan
cd /opt/ai-services/convsrgan
python app.py
# 监听端口：5006 | 显存：~4GB
```

#### 模型 7：CE-CycleGAN（风格迁移）

```bash
conda activate pytorch-CycleGAN-and-pix2pix
cd /opt/ai-services/ce-cyclegan
python app.py
# 监听端口：5007 | 显存：~4GB
```

#### 模型 8：SGCGAN（线稿自动上色）

```bash
conda activate SGCGAN
cd /opt/ai-services/sgcgan
python app.py
# 监听端口：5008 | 显存：~4GB
```

#### 模型 9：FHS-Adapter（山水画条件生成）

```bash
conda activate fhs
cd /opt/ai-services/fhs-adapter
python app.py
# 监听端口：5009 | 显存：~6GB
```

#### 模型 10：CalliPaint（书法山水融合生成）

```bash
conda activate callipaint
cd /opt/ai-services/callipaint
python app.py
# 监听端口：5010 | 显存：~6GB
```

#### 模型 11：FDA-Chi（多模态国画生成）

```bash
conda activate fhs
cd /opt/ai-services/fda-chi
python app.py
# 监听端口：5011 | 显存：~6GB
```

#### 模型 12：CLPOTR（图像外推）

```bash
conda activate clpotr
cd /opt/ai-services/clpotr
python app.py
# 监听端口：5012 | 显存：~4GB
```

#### 模型 13：AdaMPI（多视角3D生成）

```bash
conda activate adampi
cd /opt/ai-services/adampi
python app.py
# 监听端口：5013 | 显存：~4GB
```

#### 模型 14：M3SFormer（壁画语义分割修复）

```bash
conda activate m3sformer
cd /opt/ai-services/m3sformer
python app.py
# 监听端口：25565 | 显存：~8GB
```

#### 模型 15：Mamba/IGILR（古画融合修复）

```bash
conda activate xiufu_win
cd /opt/ai-services/mamba-igilr
python app.py
# 监听端口：5000 | 显存：~6GB
```

#### 模型 16：M3FPainter（文本引导图像上色）

```bash
conda activate m3fpainter
cd /opt/ai-services/m3fpainter
python app.py
# 监听端口：8000 | 显存：~4GB
```

---

### 5.3 批量启动脚本

创建 `/opt/ai-services/start-all.sh`，用于一键后台启动全部 AI 服务：

```bash
#!/bin/bash
# 华韵新生 AI 服务批量启动脚本
# 所有日志输出到 /tmp/ai-logs/

set -e

LOG_DIR="/tmp/ai-logs"
CONDA_BASE=$(conda info --base)
AI_BASE="/opt/ai-services"

mkdir -p "$LOG_DIR"
source "$CONDA_BASE/etc/profile.d/conda.sh"

start_service() {
    local name=$1
    local env=$2
    local dir=$3
    local port=$4

    echo "启动 $name (端口: $port, 环境: $env)..."
    conda activate "$env"
    cd "$AI_BASE/$dir"
    nohup python app.py > "$LOG_DIR/$name.log" 2>&1 &
    echo "$!" > "/tmp/ai-pids/$name.pid"
    echo "  PID: $!"
    conda deactivate
}

mkdir -p /tmp/ai-pids

start_service "mamba-igilr"    "xiufu_win"                      "mamba-igilr"  5000
start_service "relic2contour"  "relic2contour"                  "relic2contour" 5001
start_service "sgrgan"         "sgrgan"                         "sgrgan"        5002
start_service "luo-calli"      "One-DM"                         "luo-calli"     5003
start_service "dcadif"         "dcadif"                         "dcadif"        5004
start_service "yolov8seg"      "yolov8seg"                      "yolov8seg"     5005
start_service "convsrgan"      "convsrgan"                      "convsrgan"     5006
start_service "ce-cyclegan"    "pytorch-CycleGAN-and-pix2pix"   "ce-cyclegan"   5007
start_service "sgcgan"         "SGCGAN"                         "sgcgan"        5008
start_service "fhs-adapter"    "fhs"                            "fhs-adapter"   5009
start_service "callipaint"     "callipaint"                     "callipaint"    5010
start_service "fda-chi"        "fhs"                            "fda-chi"       5011
start_service "clpotr"         "clpotr"                         "clpotr"        5012
start_service "adampi"         "adampi"                         "adampi"        5013
start_service "m3sformer"      "m3sformer"                      "m3sformer"     25565
start_service "m3fpainter"     "m3fpainter"                     "m3fpainter"    8000

echo ""
echo "全部 16 个 AI 服务已启动，日志目录：$LOG_DIR"
echo "检查服务状态：bash /opt/ai-services/check-status.sh"
```

创建 `/opt/ai-services/check-status.sh`，用于检查所有服务健康状态：

```bash
#!/bin/bash
# 检查全部 16 个 AI 服务的运行状态

PORTS=(5000 5001 5002 5003 5004 5005 5006 5007 5008 5009 5010 5011 5012 5013 25565 8000)
NAMES=(
  "Mamba/IGILR" "Relic2Contour" "SGRGAN" "LUO-Calli"
  "DCADif" "YOLOv8Seg" "ConvSRGAN" "CE-CycleGAN"
  "SGCGAN" "FHS-Adapter" "CalliPaint" "FDA-Chi"
  "CLPOTR" "AdaMPI" "M3SFormer" "M3FPainter"
)

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo " AI 服务状态检查"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

for i in "${!PORTS[@]}"; do
    port=${PORTS[$i]}
    name=${NAMES[$i]}
    if curl -s --max-time 3 "http://127.0.0.1:${port}/health" > /dev/null 2>&1; then
        status="[  OK  ]"
    elif lsof -i ":${port}" > /dev/null 2>&1; then
        status="[ WARN ] 端口占用，但 /health 无响应"
    else
        status="[ FAIL ] 未运行"
    fi
    printf " %-20s 端口 %-6s %s\n" "$name" "$port" "$status"
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
```

```bash
chmod +x /opt/ai-services/start-all.sh /opt/ai-services/check-status.sh
```

---

## 6. PM2 进程管理

### 6.1 安装 PM2

```bash
npm install -g pm2

# 配置 PM2 开机自启
pm2 startup
# 按提示执行输出的 sudo 命令
```

### 6.2 ecosystem.config.js

在项目根目录创建 `ecosystem.config.js`，包含 Node.js 主服务和全部 16 个 AI 服务：

```javascript
// ecosystem.config.js
// 华韵新生完整 PM2 进程配置

const CONDA_BASE = process.env.CONDA_BASE || '/opt/conda';
const AI_BASE = process.env.AI_BASE || '/opt/ai-services';

const condaRun = (env, dir, script = 'app.py') =>
  `bash -c 'source ${CONDA_BASE}/etc/profile.d/conda.sh && conda activate ${env} && cd ${dir} && python ${script}'`;

module.exports = {
  apps: [
    // ─── Node.js 主应用 ─────────────────────────────────────────────
    {
      name: 'huayun-server',
      script: 'server/index.js',       // 根据实际入口文件调整
      cwd: '/opt/huayun-birth-cn',
      instances: 2,                    // 根据 CPU 核心数调整，或使用 'max'
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      env_file: '/opt/huayun-birth-cn/.env.production',
      log_file: '/tmp/pm2-logs/huayun-server.log',
      out_file: '/tmp/pm2-logs/huayun-server-out.log',
      error_file: '/tmp/pm2-logs/huayun-server-err.log',
      merge_logs: true,
      max_memory_restart: '1G',
      restart_delay: 3000,
      watch: false,
    },

    // ─── 虚拟复原模块（7个 AI 服务）────────────────────────────────

    // 模型 15：Mamba/IGILR - 古画融合修复 - 端口 5000
    {
      name: 'ai-mamba-igilr',
      script: condaRun('xiufu_win', `${AI_BASE}/mamba-igilr`),
      interpreter: 'none',
      cwd: `${AI_BASE}/mamba-igilr`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-mamba-igilr.log',
      out_file: '/tmp/pm2-logs/ai-mamba-igilr-out.log',
      error_file: '/tmp/pm2-logs/ai-mamba-igilr-err.log',
    },

    // 模型 1：Relic2Contour - 文物轮廓提取 - 端口 5001
    {
      name: 'ai-relic2contour',
      script: condaRun('relic2contour', `${AI_BASE}/relic2contour`),
      interpreter: 'none',
      cwd: `${AI_BASE}/relic2contour`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-relic2contour.log',
      out_file: '/tmp/pm2-logs/ai-relic2contour-out.log',
      error_file: '/tmp/pm2-logs/ai-relic2contour-err.log',
    },

    // 模型 2：SGRGAN - 线稿引导山水画修复 - 端口 5002
    {
      name: 'ai-sgrgan',
      script: condaRun('sgrgan', `${AI_BASE}/sgrgan`),
      interpreter: 'none',
      cwd: `${AI_BASE}/sgrgan`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-sgrgan.log',
      out_file: '/tmp/pm2-logs/ai-sgrgan-out.log',
      error_file: '/tmp/pm2-logs/ai-sgrgan-err.log',
    },

    // 模型 3：LUO-Calli - 书法风格生成 - 端口 5003
    {
      name: 'ai-luo-calli',
      script: condaRun('One-DM', `${AI_BASE}/luo-calli`),
      interpreter: 'none',
      cwd: `${AI_BASE}/luo-calli`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-luo-calli.log',
      out_file: '/tmp/pm2-logs/ai-luo-calli-out.log',
      error_file: '/tmp/pm2-logs/ai-luo-calli-err.log',
    },

    // 模型 4：DCADif - 壁画扩散修复 - 端口 5004
    {
      name: 'ai-dcadif',
      script: condaRun('dcadif', `${AI_BASE}/dcadif`),
      interpreter: 'none',
      cwd: `${AI_BASE}/dcadif`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '1' },
      log_file: '/tmp/pm2-logs/ai-dcadif.log',
      out_file: '/tmp/pm2-logs/ai-dcadif-out.log',
      error_file: '/tmp/pm2-logs/ai-dcadif-err.log',
    },

    // 模型 14：M3SFormer - 壁画语义分割修复 - 端口 25565
    {
      name: 'ai-m3sformer',
      script: condaRun('m3sformer', `${AI_BASE}/m3sformer`),
      interpreter: 'none',
      cwd: `${AI_BASE}/m3sformer`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '1' },
      log_file: '/tmp/pm2-logs/ai-m3sformer.log',
      out_file: '/tmp/pm2-logs/ai-m3sformer-out.log',
      error_file: '/tmp/pm2-logs/ai-m3sformer-err.log',
    },

    // 模型 16：M3FPainter - 文本引导图像上色 - 端口 8000
    {
      name: 'ai-m3fpainter',
      script: condaRun('m3fpainter', `${AI_BASE}/m3fpainter`),
      interpreter: 'none',
      cwd: `${AI_BASE}/m3fpainter`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '1' },
      log_file: '/tmp/pm2-logs/ai-m3fpainter.log',
      out_file: '/tmp/pm2-logs/ai-m3fpainter-out.log',
      error_file: '/tmp/pm2-logs/ai-m3fpainter-err.log',
    },

    // ─── 智绘生成模块（5个 AI 服务）────────────────────────────────

    // 模型 5：YOLOv8Seg - 语义分割 - 端口 5005
    {
      name: 'ai-yolov8seg',
      script: condaRun('yolov8seg', `${AI_BASE}/yolov8seg`),
      interpreter: 'none',
      cwd: `${AI_BASE}/yolov8seg`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-yolov8seg.log',
      out_file: '/tmp/pm2-logs/ai-yolov8seg-out.log',
      error_file: '/tmp/pm2-logs/ai-yolov8seg-err.log',
    },

    // 模型 6：ConvSRGAN - 超分辨率重建 - 端口 5006
    {
      name: 'ai-convsrgan',
      script: condaRun('convsrgan', `${AI_BASE}/convsrgan`),
      interpreter: 'none',
      cwd: `${AI_BASE}/convsrgan`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-convsrgan.log',
      out_file: '/tmp/pm2-logs/ai-convsrgan-out.log',
      error_file: '/tmp/pm2-logs/ai-convsrgan-err.log',
    },

    // 模型 7：CE-CycleGAN - 风格迁移 - 端口 5007
    {
      name: 'ai-ce-cyclegan',
      script: condaRun('pytorch-CycleGAN-and-pix2pix', `${AI_BASE}/ce-cyclegan`),
      interpreter: 'none',
      cwd: `${AI_BASE}/ce-cyclegan`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-ce-cyclegan.log',
      out_file: '/tmp/pm2-logs/ai-ce-cyclegan-out.log',
      error_file: '/tmp/pm2-logs/ai-ce-cyclegan-err.log',
    },

    // 模型 8：SGCGAN - 线稿自动上色 - 端口 5008
    {
      name: 'ai-sgcgan',
      script: condaRun('SGCGAN', `${AI_BASE}/sgcgan`),
      interpreter: 'none',
      cwd: `${AI_BASE}/sgcgan`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-sgcgan.log',
      out_file: '/tmp/pm2-logs/ai-sgcgan-out.log',
      error_file: '/tmp/pm2-logs/ai-sgcgan-err.log',
    },

    // 模型 9：FHS-Adapter - 山水画条件生成 - 端口 5009
    {
      name: 'ai-fhs-adapter',
      script: condaRun('fhs', `${AI_BASE}/fhs-adapter`),
      interpreter: 'none',
      cwd: `${AI_BASE}/fhs-adapter`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '1' },
      log_file: '/tmp/pm2-logs/ai-fhs-adapter.log',
      out_file: '/tmp/pm2-logs/ai-fhs-adapter-out.log',
      error_file: '/tmp/pm2-logs/ai-fhs-adapter-err.log',
    },

    // ─── 活化应用模块（4个 AI 服务）────────────────────────────────

    // 模型 10：CalliPaint - 书法山水融合生成 - 端口 5010
    {
      name: 'ai-callipaint',
      script: condaRun('callipaint', `${AI_BASE}/callipaint`),
      interpreter: 'none',
      cwd: `${AI_BASE}/callipaint`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '1' },
      log_file: '/tmp/pm2-logs/ai-callipaint.log',
      out_file: '/tmp/pm2-logs/ai-callipaint-out.log',
      error_file: '/tmp/pm2-logs/ai-callipaint-err.log',
    },

    // 模型 11：FDA-Chi - 多模态国画生成 - 端口 5011
    {
      name: 'ai-fda-chi',
      script: condaRun('fhs', `${AI_BASE}/fda-chi`),
      interpreter: 'none',
      cwd: `${AI_BASE}/fda-chi`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '1' },
      log_file: '/tmp/pm2-logs/ai-fda-chi.log',
      out_file: '/tmp/pm2-logs/ai-fda-chi-out.log',
      error_file: '/tmp/pm2-logs/ai-fda-chi-err.log',
    },

    // 模型 12：CLPOTR - 图像外推 - 端口 5012
    {
      name: 'ai-clpotr',
      script: condaRun('clpotr', `${AI_BASE}/clpotr`),
      interpreter: 'none',
      cwd: `${AI_BASE}/clpotr`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-clpotr.log',
      out_file: '/tmp/pm2-logs/ai-clpotr-out.log',
      error_file: '/tmp/pm2-logs/ai-clpotr-err.log',
    },

    // 模型 13：AdaMPI - 多视角3D生成 - 端口 5013
    {
      name: 'ai-adampi',
      script: condaRun('adampi', `${AI_BASE}/adampi`),
      interpreter: 'none',
      cwd: `${AI_BASE}/adampi`,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 5,
      env: { CUDA_VISIBLE_DEVICES: '0' },
      log_file: '/tmp/pm2-logs/ai-adampi.log',
      out_file: '/tmp/pm2-logs/ai-adampi-out.log',
      error_file: '/tmp/pm2-logs/ai-adampi-err.log',
    },
  ],
};
```

### 6.3 PM2 常用命令

```bash
# 创建日志目录
mkdir -p /tmp/pm2-logs

# 启动全部服务
pm2 start ecosystem.config.js --env production

# 查看所有进程状态
pm2 status

# 查看实时日志（主服务）
pm2 logs huayun-server

# 查看特定 AI 服务日志
pm2 logs ai-sgrgan

# 重启单个服务
pm2 restart ai-sgrgan

# 重启全部服务
pm2 restart all

# 停止全部服务
pm2 stop all

# 删除全部进程
pm2 delete all

# 保存当前进程列表（开机自启）
pm2 save

# 监控面板
pm2 monit
```

---

## 7. Nginx 反向代理配置

### 7.1 安装 Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
```

### 7.2 主站配置

创建 `/etc/nginx/sites-available/huayun`:

```nginx
# 华韵新生 Nginx 反向代理配置

# 上游 Node.js 服务（cluster 模式）
upstream huayun_backend {
    least_conn;
    server 127.0.0.1:3000;
    keepalive 64;
}

# HTTP 重定向到 HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name your-domain.com www.your-domain.com;

    # Let's Encrypt 验证路径
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# HTTPS 主配置
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL 证书（使用 certbot 获取）
    ssl_certificate     /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_ciphers         ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers on;
    ssl_session_cache   shared:SSL:10m;
    ssl_session_timeout 10m;

    # 安全响应头
    add_header X-Frame-Options           "SAMEORIGIN" always;
    add_header X-XSS-Protection          "1; mode=block" always;
    add_header X-Content-Type-Options    "nosniff" always;
    add_header Referrer-Policy           "no-referrer-when-downgrade" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # 文件上传大小限制（AI 图像处理需要较大上传）
    client_max_body_size 50M;

    # 超时配置（AI 推理耗时较长）
    proxy_read_timeout    300s;
    proxy_connect_timeout 30s;
    proxy_send_timeout    300s;

    # 静态资源（构建产物）
    location /assets/ {
        alias /opt/huayun-birth-cn/dist/assets/;
        expires 1y;
        add_header Cache-Control "public, immutable";
        gzip_static on;
    }

    # 上传文件访问
    location /uploads/ {
        alias /opt/huayun-birth-cn/uploads/;
        expires 7d;
        add_header Cache-Control "public";
    }

    # API 路由
    location /api/ {
        proxy_pass         http://huayun_backend;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade           $http_upgrade;
        proxy_set_header   Connection        "upgrade";
        proxy_set_header   Host              $host;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket 支持（实时进度通知）
    location /ws {
        proxy_pass         http://huayun_backend;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade    $http_upgrade;
        proxy_set_header   Connection "Upgrade";
        proxy_set_header   Host       $host;
        proxy_read_timeout 86400s;
    }

    # 前端 SPA（所有其他路由交给 index.html）
    location / {
        proxy_pass         http://huayun_backend;
        proxy_http_version 1.1;
        proxy_set_header   Host            $host;
        proxy_set_header   X-Real-IP       $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # 访问日志
    access_log /var/log/nginx/huayun-access.log;
    error_log  /var/log/nginx/huayun-error.log warn;
}
```

### 7.3 启用配置

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/huayun /etc/nginx/sites-enabled/

# 删除默认站点（如存在）
sudo rm -f /etc/nginx/sites-enabled/default

# 测试配置语法
sudo nginx -t

# 重载 Nginx
sudo systemctl reload nginx

# 申请 SSL 证书（Let's Encrypt）
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

## 8. Docker 部署

### 8.1 前置要求

```bash
# 安装 Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 安装 Docker Compose v2
sudo apt install -y docker-compose-plugin

# 安装 NVIDIA Container Toolkit（GPU 支持）
distribution=$(. /etc/os-release; echo $ID$VERSION_ID)
curl -s -L https://nvidia.github.io/nvidia-docker/gpgkey | sudo apt-key add -
curl -s -L "https://nvidia.github.io/nvidia-docker/$distribution/nvidia-docker.list" \
  | sudo tee /etc/apt/sources.list.d/nvidia-docker.list
sudo apt update && sudo apt install -y nvidia-container-toolkit
sudo systemctl restart docker
```

### 8.2 Dockerfile（主服务）

在项目根目录创建 `Dockerfile`:

```dockerfile
# 华韵新生 Node.js 主服务
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── 生产镜像 ──
FROM node:20-alpine AS production

RUN apk add --no-cache sqlite

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/shared ./shared

RUN mkdir -p data uploads

EXPOSE 3000

CMD ["node", "server/index.js"]
```

### 8.3 docker-compose.yml

在项目根目录创建 `docker-compose.yml`，包含全部 16 个 AI 服务：

```yaml
# 华韵新生完整 Docker Compose 配置
# 包含 Node.js 主服务 + 16个 AI 模型服务

version: '3.9'

x-ai-service-defaults: &ai-defaults
  restart: unless-stopped
  deploy:
    resources:
      reservations:
        devices:
          - driver: nvidia
            capabilities: [gpu]

services:

  # ─── Node.js 主应用 ───────────────────────────────────────────────
  huayun-server:
    build:
      context: .
      target: production
    container_name: huayun-server
    restart: unless-stopped
    ports:
      - "3000:3000"
    env_file:
      - .env.production
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
    depends_on:
      - ai-mamba-igilr
      - ai-relic2contour
      - ai-sgrgan
      - ai-luo-calli
      - ai-dcadif
      - ai-yolov8seg
      - ai-convsrgan
      - ai-ce-cyclegan
      - ai-sgcgan
      - ai-fhs-adapter
      - ai-callipaint
      - ai-fda-chi
      - ai-clpotr
      - ai-adampi
      - ai-m3sformer
      - ai-m3fpainter
    networks:
      - huayun-net
    logging:
      driver: json-file
      options:
        max-size: "100m"
        max-file: "3"

  # ─── 虚拟复原模块 ─────────────────────────────────────────────────

  # 模型 15：Mamba/IGILR - 端口 5000
  ai-mamba-igilr:
    <<: *ai-defaults
    image: huayun/ai-mamba-igilr:latest
    container_name: ai-mamba-igilr
    build:
      context: /opt/ai-services/mamba-igilr
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5000:5000"
    networks:
      - huayun-net

  # 模型 1：Relic2Contour - 端口 5001
  ai-relic2contour:
    <<: *ai-defaults
    image: huayun/ai-relic2contour:latest
    container_name: ai-relic2contour
    build:
      context: /opt/ai-services/relic2contour
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5001:5001"
    networks:
      - huayun-net

  # 模型 2：SGRGAN - 端口 5002
  ai-sgrgan:
    <<: *ai-defaults
    image: huayun/ai-sgrgan:latest
    container_name: ai-sgrgan
    build:
      context: /opt/ai-services/sgrgan
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5002:5002"
    networks:
      - huayun-net

  # 模型 3：LUO-Calli - 端口 5003
  ai-luo-calli:
    <<: *ai-defaults
    image: huayun/ai-luo-calli:latest
    container_name: ai-luo-calli
    build:
      context: /opt/ai-services/luo-calli
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5003:5003"
    networks:
      - huayun-net

  # 模型 4：DCADif - 端口 5004
  ai-dcadif:
    <<: *ai-defaults
    image: huayun/ai-dcadif:latest
    container_name: ai-dcadif
    build:
      context: /opt/ai-services/dcadif
    environment:
      - CUDA_VISIBLE_DEVICES=1
    ports:
      - "5004:5004"
    networks:
      - huayun-net

  # 模型 14：M3SFormer - 端口 25565
  ai-m3sformer:
    <<: *ai-defaults
    image: huayun/ai-m3sformer:latest
    container_name: ai-m3sformer
    build:
      context: /opt/ai-services/m3sformer
    environment:
      - CUDA_VISIBLE_DEVICES=1
    ports:
      - "25565:25565"
    networks:
      - huayun-net

  # 模型 16：M3FPainter - 端口 8000
  ai-m3fpainter:
    <<: *ai-defaults
    image: huayun/ai-m3fpainter:latest
    container_name: ai-m3fpainter
    build:
      context: /opt/ai-services/m3fpainter
    environment:
      - CUDA_VISIBLE_DEVICES=1
    ports:
      - "8000:8000"
    networks:
      - huayun-net

  # ─── 智绘生成模块 ─────────────────────────────────────────────────

  # 模型 5：YOLOv8Seg - 端口 5005
  ai-yolov8seg:
    <<: *ai-defaults
    image: huayun/ai-yolov8seg:latest
    container_name: ai-yolov8seg
    build:
      context: /opt/ai-services/yolov8seg
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5005:5005"
    networks:
      - huayun-net

  # 模型 6：ConvSRGAN - 端口 5006
  ai-convsrgan:
    <<: *ai-defaults
    image: huayun/ai-convsrgan:latest
    container_name: ai-convsrgan
    build:
      context: /opt/ai-services/convsrgan
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5006:5006"
    networks:
      - huayun-net

  # 模型 7：CE-CycleGAN - 端口 5007
  ai-ce-cyclegan:
    <<: *ai-defaults
    image: huayun/ai-ce-cyclegan:latest
    container_name: ai-ce-cyclegan
    build:
      context: /opt/ai-services/ce-cyclegan
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5007:5007"
    networks:
      - huayun-net

  # 模型 8：SGCGAN - 端口 5008
  ai-sgcgan:
    <<: *ai-defaults
    image: huayun/ai-sgcgan:latest
    container_name: ai-sgcgan
    build:
      context: /opt/ai-services/sgcgan
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5008:5008"
    networks:
      - huayun-net

  # 模型 9：FHS-Adapter - 端口 5009
  ai-fhs-adapter:
    <<: *ai-defaults
    image: huayun/ai-fhs-adapter:latest
    container_name: ai-fhs-adapter
    build:
      context: /opt/ai-services/fhs-adapter
    environment:
      - CUDA_VISIBLE_DEVICES=1
    ports:
      - "5009:5009"
    networks:
      - huayun-net

  # ─── 活化应用模块 ─────────────────────────────────────────────────

  # 模型 10：CalliPaint - 端口 5010
  ai-callipaint:
    <<: *ai-defaults
    image: huayun/ai-callipaint:latest
    container_name: ai-callipaint
    build:
      context: /opt/ai-services/callipaint
    environment:
      - CUDA_VISIBLE_DEVICES=1
    ports:
      - "5010:5010"
    networks:
      - huayun-net

  # 模型 11：FDA-Chi - 端口 5011
  ai-fda-chi:
    <<: *ai-defaults
    image: huayun/ai-fda-chi:latest
    container_name: ai-fda-chi
    build:
      context: /opt/ai-services/fda-chi
    environment:
      - CUDA_VISIBLE_DEVICES=1
    ports:
      - "5011:5011"
    networks:
      - huayun-net

  # 模型 12：CLPOTR - 端口 5012
  ai-clpotr:
    <<: *ai-defaults
    image: huayun/ai-clpotr:latest
    container_name: ai-clpotr
    build:
      context: /opt/ai-services/clpotr
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5012:5012"
    networks:
      - huayun-net

  # 模型 13：AdaMPI - 端口 5013
  ai-adampi:
    <<: *ai-defaults
    image: huayun/ai-adampi:latest
    container_name: ai-adampi
    build:
      context: /opt/ai-services/adampi
    environment:
      - CUDA_VISIBLE_DEVICES=0
    ports:
      - "5013:5013"
    networks:
      - huayun-net

networks:
  huayun-net:
    driver: bridge

volumes:
  huayun-data:
  huayun-uploads:
```

### 8.4 Docker 常用命令

```bash
# 构建并启动全部服务
docker compose up -d --build

# 查看运行状态
docker compose ps

# 查看主服务日志
docker compose logs -f huayun-server

# 查看特定 AI 服务日志
docker compose logs -f ai-sgrgan

# 重启某个服务
docker compose restart ai-sgrgan

# 停止全部服务
docker compose down

# 停止并清理数据卷（谨慎操作）
docker compose down -v
```

---

## 9. 常见问题排查

### 9.1 AI 服务无响应

**症状**：前端调用 AI 功能时超时或返回 502 错误。

**排查步骤**：

```bash
# 1. 检查服务是否在监听对应端口
lsof -i :5002   # 以 SGRGAN 为例
ss -tlnp | grep 5002

# 2. 手动测试 health 端点
curl -v http://127.0.0.1:5002/health

# 3. 查看服务日志
tail -f /tmp/ai-logs/sgrgan.log
# 或 PM2 模式：
pm2 logs ai-sgrgan --lines 50

# 4. 检查 GPU 资源占用
nvidia-smi
watch -n 1 nvidia-smi

# 5. 检查 Conda 环境是否正确激活
conda env list
conda activate sgrgan && python -c "import torch; print(torch.cuda.is_available())"
```

### 9.2 CUDA 内存不足（OOM）

**症状**：服务日志出现 `RuntimeError: CUDA out of memory`。

**解决方案**：

```bash
# 查看 GPU 显存占用
nvidia-smi --query-gpu=memory.used,memory.free --format=csv

# 释放未使用的 GPU 缓存（在 Python 中）
# import torch; torch.cuda.empty_cache()

# 减少并发 AI 服务数量，按需启动
# 停止显存占用最高的服务（M3SFormer ~8GB）
pm2 stop ai-m3sformer

# 调整 CUDA_VISIBLE_DEVICES 将不同服务分配到不同 GPU
# 在 ecosystem.config.js 中设置 env: { CUDA_VISIBLE_DEVICES: '1' }
```

### 9.3 端口冲突

**症状**：服务启动失败，日志提示 `Address already in use`。

```bash
# 查找占用指定端口的进程
lsof -i :5002
fuser 5002/tcp

# 终止占用进程（谨慎操作）
fuser -k 5002/tcp

# M3FPainter 使用端口 8000，与部分框架默认端口相同，注意冲突
lsof -i :8000
```

### 9.4 Node.js 服务启动失败

```bash
# 检查 PM2 日志
pm2 logs huayun-server --err --lines 100

# 检查环境变量是否正确加载
pm2 env 0   # 0 为进程 ID

# 手动启动调试
NODE_ENV=production node server/index.js

# 检查数据库文件权限
ls -la data/huayun.db
chmod 664 data/huayun.db
```

### 9.5 Nginx 502 Bad Gateway

```bash
# 检查 Node.js 服务是否运行
pm2 status huayun-server

# 检查 upstream 配置中的端口是否与实际一致
curl http://127.0.0.1:3000/api/health

# 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/huayun-error.log

# 检查 Nginx 配置语法
sudo nginx -t
```

### 9.6 AI 调用超时

**症状**：大图处理或复杂推理任务返回超时错误。

```bash
# 当前超时配置
# AI_TIMEOUT_MS=300000  （5分钟）

# 适当增大超时（对于 M3SFormer、DCADif 等重模型）
# 在 .env 中修改：
# AI_TIMEOUT_MS=600000  （10分钟）

# 同步修改 Nginx 超时配置
# 编辑 /etc/nginx/sites-available/huayun 中的 proxy_read_timeout 值
```

### 9.7 Conda 环境激活失败

```bash
# 验证 conda 是否在 PATH 中
which conda
conda --version

# 初始化 conda（如未初始化）
conda init bash
source ~/.bashrc

# 查看所有 conda 环境
conda env list

# 如某环境损坏，重新创建
conda env remove -n sgrgan
conda create -n sgrgan python=3.10
conda activate sgrgan
pip install -r /opt/ai-services/sgrgan/requirements.txt
```

### 9.8 JWT 认证失败

**症状**：登录后立即退出，或接口持续返回 401。

```bash
# 生成安全的随机 JWT_SECRET
openssl rand -base64 48
# 或
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 确保 .env 中 JWT_SECRET 至少 32 个字符
# 修改后重启 huayun-server
pm2 restart huayun-server
```

---

## 10. 性能优化建议

### 10.1 GPU 资源调度

```bash
# 多 GPU 服务器建议分配策略（以 2x GPU 为例）：
# GPU 0（低显存服务）：Relic2Contour(2G), YOLOv8Seg(2G), SGRGAN(4G),
#                     LUO-Calli(4G), ConvSRGAN(4G), CE-CycleGAN(4G)
# GPU 1（高显存服务）：DCADif(6G), M3SFormer(8G), Mamba(6G), M3FPainter(4G),
#                     FHS-Adapter(6G), CalliPaint(6G), FDA-Chi(6G)

# 使用 MPS（Multi-Process Service）提升 GPU 利用率
nvidia-cuda-mps-control -d
export CUDA_MPS_ACTIVE_THREAD_PERCENTAGE=50  # 限制每个进程使用 50% GPU 线程
```

### 10.2 Node.js 性能优化

```bash
# 在 ecosystem.config.js 中开启 cluster 模式
# instances: 'max'  使用所有 CPU 核心

# 设置 Node.js 堆内存上限（根据服务器内存调整）
node --max-old-space-size=4096 server/index.js
```

### 10.3 AI 服务推理优化

在各 AI 服务的 `app.py` 中启用以下优化：

```python
import torch

# 使用半精度推理节省显存（FP16）
model = model.half()

# 启用 cuDNN 自动优化
torch.backends.cudnn.benchmark = True

# 推理结束后释放缓存
torch.cuda.empty_cache()
```

### 10.4 数据库优化

```sql
-- 开启 WAL 模式，提升并发读写性能
PRAGMA journal_mode=WAL;
PRAGMA synchronous=NORMAL;
PRAGMA cache_size=10000;
PRAGMA temp_store=MEMORY;
```

### 10.5 Nginx 缓存与压缩

```nginx
# 在 nginx.conf 的 http 块中添加 gzip 压缩
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css application/json application/javascript
           text/xml application/xml image/svg+xml;
```

### 10.6 按需启动 AI 服务

对于显存资源紧张的场景，建议按业务模块按需启动：

```bash
# 只启动虚拟复原模块（7个服务）
pm2 start ecosystem.config.js \
  --only "ai-mamba-igilr,ai-relic2contour,ai-sgrgan,ai-luo-calli,ai-dcadif,ai-m3sformer,ai-m3fpainter"

# 只启动智绘生成模块（5个服务）
pm2 start ecosystem.config.js \
  --only "ai-yolov8seg,ai-convsrgan,ai-ce-cyclegan,ai-sgcgan,ai-fhs-adapter"

# 只启动活化应用模块（4个服务）
pm2 start ecosystem.config.js \
  --only "ai-callipaint,ai-fda-chi,ai-clpotr,ai-adampi"
```

---

## 11. 安全检查清单

### 11.1 环境变量安全

- [ ] `JWT_SECRET` 已设置为至少 32 位随机字符串（不使用默认值）
- [ ] `AI_GATEWAY_API_KEY` 已正确配置，且不提交到版本控制
- [ ] `.env.production` 文件权限设置为 `600`（`chmod 600 .env.production`）
- [ ] 敏感配置文件已加入 `.gitignore`

### 11.2 网络安全

- [ ] AI 服务（端口 5000-5013, 8000, 25565）仅绑定 `127.0.0.1`，不对外暴露
- [ ] 生产服务器防火墙仅开放 80/443 端口

```bash
sudo ufw default deny incoming
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

- [ ] 启用 HTTPS，SSL 证书已配置
- [ ] Nginx 安全响应头已配置（X-Frame-Options, HSTS 等）

### 11.3 文件系统安全

- [ ] 上传目录 `./uploads` 做了文件类型校验（防止上传可执行文件）
- [ ] 上传文件大小已在 Nginx 和 Node.js 层面做了限制（50MB）
- [ ] 数据库文件权限为 `664`，属主为服务运行用户

### 11.4 身份认证

- [ ] 所有 `/api/` 路由均通过 JWT 中间件鉴权
- [ ] `ACADEMIC_MODE=true` 仅在演示/学术场景使用，生产环境应设为 `false`
- [ ] 管理员账号已修改默认密码

### 11.5 日志与监控

- [ ] 生产日志已配置轮转

```bash
# 配置 PM2 日志轮转
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 100M
pm2 set pm2-logrotate:retain 7
```

- [ ] 关键 AI 服务异常已配置告警通知
- [ ] 定期备份数据库文件（`./data/huayun.db`）

```bash
# 备份数据库示例（每日 cron）
# crontab -e 中添加：
# 0 2 * * * sqlite3 /opt/huayun-birth-cn/data/huayun.db ".backup /backup/huayun-$(date +\%Y\%m\%d).db"
```

### 11.6 依赖安全

```bash
# 扫描 Node.js 依赖漏洞
npm audit

# 修复已知漏洞
npm audit fix
```

---

## 附录

### A. 端口一览表

| 端口 | 服务 | 说明 |
|------|------|------|
| 80 | Nginx | HTTP（重定向到 HTTPS） |
| 443 | Nginx | HTTPS 入口 |
| 3000 | huayun-server | Node.js 主服务 |
| 5000 | Mamba/IGILR | 古画融合修复 |
| 5001 | Relic2Contour | 文物轮廓提取 |
| 5002 | SGRGAN | 线稿引导山水画修复 |
| 5003 | LUO-Calli | 书法风格生成 |
| 5004 | DCADif | 壁画扩散修复 |
| 5005 | YOLOv8Seg | 语义分割 |
| 5006 | ConvSRGAN | 超分辨率重建 |
| 5007 | CE-CycleGAN | 风格迁移 |
| 5008 | SGCGAN | 线稿自动上色 |
| 5009 | FHS-Adapter | 山水画条件生成 |
| 5010 | CalliPaint | 书法山水融合生成 |
| 5011 | FDA-Chi | 多模态国画生成 |
| 5012 | CLPOTR | 图像外推 |
| 5013 | AdaMPI | 多视角3D生成 |
| 8000 | M3FPainter | 文本引导图像上色 |
| 25565 | M3SFormer | 壁画语义分割修复 |

### B. 快速参考命令

```bash
# 检查所有 AI 服务状态
bash /opt/ai-services/check-status.sh

# 重启全部服务
pm2 restart all

# 查看 GPU 状态
watch -n 2 nvidia-smi

# 实时查看所有 PM2 日志
pm2 logs

# 检查主服务健康
curl http://localhost:3000/api/health
```
