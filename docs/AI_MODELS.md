# 画韵新生 - AI 模型接口文档

> 整理自接口存档，供后端开发对接使用。
> 所有模型均运行在本地 Python 服务上。

---

## 一、虚拟复原

### 1. 古画修复 - SGRGAN（线稿引导山水画修复）

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5002`                                                               |
| 接口       | `POST http://127.0.0.1:5002/inpaint`                                |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（破损图）、`mask`（mask 图，白色为待修复区域）              |
| 返回       | 图片二进制流（PNG）                                                  |
| 前端类型   | `ancient-painting`                                                   |
| 后端模型ID | `SGRGAN`                                                             |
| 联系人     | 李超                                                                 |

```bash
curl -X POST \
  -F "image=@input.jpg" \
  -F "mask=@mask.png" \
  http://127.0.0.1:5002/inpaint \
  --output result.png
```

---

### 2. 壁画修复 - DCADif（结构风格解耦）

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5004`                                                               |
| 接口       | `POST http://127.0.0.1:5004/generate`                               |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `sketch_image`（线稿图）、`merged_image`（破损图）                  |
| 返回       | 图片二进制流（PNG）                                                  |
| 前端类型   | `mural`                                                              |
| 后端模型ID | `DCADif`                                                             |
| 联系人     | 李超                                                                 |

```bash
curl -X POST \
  -F "sketch_image=@sketch.jpg" \
  -F "merged_image=@damaged.jpg" \
  http://127.0.0.1:5004/generate \
  --output result.png
```

---

### 3. 壁画修复 - M3SFormer（语义风格修复）

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `25565`                                                              |
| 接口       | `POST http://127.0.0.1:25565/api/inpaint`                           |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（破损图）、`mask`（mask 图）                                |
| 返回       | 图片二进制流（PNG）                                                  |
| 前端类型   | `mural-semantic`                                                     |
| 后端模型ID | `M3SFormer`                                                          |

```bash
curl -X POST \
  -F "image=@input.png" \
  -F "mask=@mask.png" \
  http://127.0.0.1:25565/api/inpaint \
  --output result.png
```

---

### 4. 书法生成 - LUO-Calli

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5003`                                                               |
| 接口       | `POST http://127.0.0.1:5003/generate_poem_zip`                      |
| 请求类型   | `application/json`                                                  |
| 请求字段   | `poem`（诗文文本）、`style_wid`（风格编号）                         |
| 返回       | ZIP 文件（包含每字单独的 PNG 图片）                                 |
| 前端类型   | `calligraphy`                                                        |
| 后端模型ID | `LuoCalli`                                                           |
| 路由       | `POST /api/restoration/calligraphy`（专用路由，非通用图像路由）      |

风格编号说明：
| 编号 | 书法家   |
|------|--------|
| `02` | 管峻   |
| `03` | 弘一   |
| `04` | 柳公权 |
| `08` | 欧阳修 |
| `09` | 宋徽宗 |
| `10` | 颜真卿 |

```bash
curl -X POST http://localhost:5003/generate_poem_zip \
  -H "Content-Type: application/json" \
  -d '{"poem": "床前明月光", "style_wid": "08"}' \
  --output calligraphy.zip
```

---

### 5. 轮廓解析 - Relic2Contour

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5001`                                                               |
| 接口       | `POST http://127.0.0.1:5001/sketchify`                              |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（壁画/文物图像）                                            |
| 返回       | 图片二进制流（线稿 PNG）                                             |
| 前端类型   | `outline`                                                            |
| 后端模型ID | `Relic2Contour`                                                      |
| 联系人     | 李超                                                                 |

```bash
curl -X POST \
  -F "image=@input.png" \
  http://127.0.0.1:5001/sketchify \
  -o result.png
```

---

### 6. 语义分割 - YOLOv8Seg

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5005`                                                               |
| 接口       | `POST http://127.0.0.1:5005/predict-seg`                            |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `file`（图像文件）                                                   |
| 返回       | 图片二进制流（分割结果 JPG）                                         |
| 前端类型   | `semantic-segmentation`                                              |
| 后端模型ID | `YOLOv8Seg`                                                          |

```bash
curl -X POST \
  -F "file=@input.jpg" \
  http://127.0.0.1:5005/predict-seg \
  --output result.jpg
```

---

### 7. 超分重建 - ConvSRGAN

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5006`                                                               |
| 接口       | `POST http://127.0.0.1:5006/enhance`                                |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（低分辨率图像）、`outscale`（放大倍数，如 `4`）            |
| 返回       | 图片二进制流（高清 PNG）                                             |
| 前端类型   | `super-resolution`                                                   |
| 后端模型ID | `ConvSRGAN`                                                          |

```bash
curl -X POST \
  -F "image=@input.jpg" \
  -F "outscale=4" \
  http://127.0.0.1:5006/enhance \
  --output enhanced.png
```

---

## 二、智绘生成

### 8. 风格迁移 - CE-CycleGAN

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5007`                                                               |
| 接口       | `POST http://127.0.0.1:5007/translate`                              |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（真实照片）                                                  |
| 返回       | 图片二进制流（风格化 PNG）                                           |
| 前端类型   | `style-transfer`                                                     |
| 后端模型ID | `CECycleGAN`                                                         |

```bash
curl -X POST \
  -F "image=@photo.jpg" \
  http://localhost:5007/translate \
  --output output.png
```

---

### 9. 线稿上色 - SGCGAN

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5008`                                                               |
| 接口       | `POST http://127.0.0.1:5008/stylize`                                |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `content`（线稿图）、`style`（风格参考图）                          |
| 返回       | 图片二进制流（上色结果 PNG）                                         |
| 前端类型   | `pattern-generation`                                                 |
| 后端模型ID | `SGCGAN`                                                             |

> **注意**：前端需要两个文件上传区域。`content` 通过主 `file` 字段传递，`style` 通过 `mask` 字段传递。

```bash
curl -X POST \
  -F "content=@sketch.jpg" \
  -F "style=@style_ref.png" \
  http://localhost:5008/stylize \
  --output result.png
```

---

### 10. FHS-adapter（文本引导山水画生成）

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5009`                                                               |
| 接口       | `POST http://127.0.0.1:5009/generate-fhs`                           |
| 请求类型   | `application/json`                                                  |
| 请求字段   | `prompt1`（历史背景）、`prompt2`（画面内容）、`prompt3`（意境情绪）、`prompt4`（诗句）|
| 返回       | 图片二进制流（PNG）                                                  |
| 后端模型ID | `FHSAdapter`                                                         |

```bash
curl -X POST http://127.0.0.1:5009/generate-fhs \
  -H "Content-Type: application/json" \
  -d '{
    "prompt1": "历史背景描述",
    "prompt2": "画面内容描述",
    "prompt3": "意境/情绪描述",
    "prompt4": "诗句"
  }' \
  --output generated.png
```

---

### 11. CalliPaint（融入书法的山水画生成）

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5010`                                                               |
| 接口       | `POST http://localhost:5010/generate-callipaint`                    |
| 请求类型   | `application/json`                                                  |
| 请求字段   | 见下方说明                                                           |
| 返回       | 图片二进制流（PNG）                                                  |
| 后端模型ID | `CalliPaint`                                                         |

请求字段说明：

| 字段            | 类型             | 说明                                        |
|---------------|----------------|-------------------------------------------|
| `texts`       | `string[]`     | 诗文数组，如 `["孤舟蓑笠翁"]`                |
| `polygons`    | `number[][][]` | 每个文字的边框坐标（左上、右上、左下、右下）   |
| `full_prompt` | `string`       | 全景描述                                    |
| `element_prompt` | `string`    | 物象描述                                    |
| `mood_prompt` | `string`       | 氛围描述                                    |
| `style_prompt` | `string`      | 画风描述                                    |

```bash
curl -X POST http://localhost:5010/generate-callipaint \
  -H "Content-Type: application/json" \
  -d '{
    "texts": ["孤舟蓑笠翁"],
    "polygons": [[[30,100],[90,100],[90,470],[30,470]]],
    "full_prompt": "A traditional Chinese landscape painting...",
    "element_prompt": "Lone fisherman, straw raincoat...",
    "mood_prompt": "Solitary, peaceful, contemplative...",
    "style_prompt": "Traditional Chinese ink wash painting..."
  }' \
  --output generated.png
```

---

### 12. FDA-Chi（多模态驱动中国画生成）

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5011`                                                               |
| 接口       | `POST http://localhost:5011/generate`                               |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `prompt1`~`prompt4`（文本）、`image`（引导图像）                    |
| 返回       | 图片二进制流（PNG）                                                  |
| 后端模型ID | `FDAChi`                                                             |

| 字段      | 说明     |
|---------|--------|
| `prompt1` | 历史背景 |
| `prompt2` | 内容描述 |
| `prompt3` | 情绪表达 |
| `prompt4` | 诗句     |
| `image`   | 引导图像 |

```bash
curl -X POST http://localhost:5011/generate \
  -F "prompt1=历史背景" \
  -F "prompt2=内容描述" \
  -F "prompt3=情绪表达" \
  -F "prompt4=诗句" \
  -F "image=@guide.jpg" \
  --output result.png
```

---

## 三、活化应用

### 13. 融合修复 - IGILR (Mamba)

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5000`                                                               |
| 接口       | `POST http://127.0.0.1:5000/predict`                                |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（破损图）、`mask`（mask 图）                                |
| 返回       | 图片二进制流（PNG）                                                  |
| 后端模型ID | `IGILR`                                                              |

```bash
curl -X POST \
  -F "image=@input.jpg" \
  -F "mask=@mask.png" \
  http://127.0.0.1:5000/predict \
  --output result.png
```

---

### 14. 文本引导上色 - M3FPainter

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `8000`                                                               |
| 接口       | `POST http://127.0.0.1:8000/generate`                               |
| 请求类型   | 批量推理（通过 CSV 任务列表 + 客户端脚本）                          |
| 请求字段   | 线稿图（content）、风格参考图（style）、CSV 任务列表                |
| 返回       | 图片文件（存入 result/ 目录）                                        |
| 后端模型ID | `M3FPainter`                                                         |
| 联系人     | 柏则宇                                                               |

文件结构说明：

| 路径                    | 说明           |
|-----------------------|--------------|
| `paint-infer.csv`     | 任务列表       |
| `infer_paint/content/` | 存放线稿       |
| `infer_paint/style/`   | 存放风格图     |
| `result/`              | 自动生成，存放结果 |

> **注意**：此模型通过客户端脚本批量调用，非标准 REST API 单张调用模式。

---

### 15. 多视角生成 - AdaMPI

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5000`                                                               |
| 接口       | `POST http://127.0.0.1:5000/render`                                 |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（输入图像）、`disparity`（视差图）                          |
| 返回       | 视频文件（MP4）                                                      |
| 后端模型ID | `AdaMPI`                                                             |

```bash
curl -X POST http://127.0.0.1:5000/render \
  -F "image=@input.png" \
  -F "disparity=@disparity.png" \
  --output result.mp4
```

---

### 16. 图像外推 - CLPOTR

| 项目       | 说明                                                                 |
|----------|----------------------------------------------------------------------|
| 端口       | `5012`                                                               |
| 接口       | `POST http://localhost:5012/predict`                                |
| 请求类型   | `multipart/form-data`                                               |
| 请求字段   | `image`（输入图像）                                                  |
| 返回       | 图片二进制流（PNG）                                                  |
| 后端模型ID | `CLPOTR`                                                             |

```bash
curl -X POST \
  -F "image=@input.jpg" \
  http://localhost:5012/predict \
  --output result.png
```

---

## 四、后端对接映射总表

| 前端 `type` 值        | 模型 ID       | 端口    | 接口路径          | 主要字段                      |
|---------------------|-------------|-------|-----------------|---------------------------|
| `ancient-painting`  | SGRGAN       | 5002  | `/inpaint`       | `image` + `mask`          |
| `mural`             | DCADif       | 5004  | `/generate`      | `sketch_image` + `merged_image` |
| `mural-semantic`    | M3SFormer    | 25565 | `/api/inpaint`   | `image` + `mask`          |
| `calligraphy`       | LuoCalli     | 5003  | `/generate_poem_zip` | JSON: `poem` + `style_wid` |
| `outline`           | Relic2Contour | 5001 | `/sketchify`     | `image`                   |
| `stele`             | SGRGAN       | 5002  | `/inpaint`       | `image` + `mask`          |
| `semantic-segmentation` | YOLOv8Seg | 5005 | `/predict-seg`  | `file`                    |
| `super-resolution`  | ConvSRGAN    | 5006  | `/enhance`       | `image` + `outscale`      |
| `style-transfer`    | CECycleGAN   | 5007  | `/translate`     | `image`                   |
| `pattern-generation` | SGCGAN      | 5008  | `/stylize`       | `content` + `style`       |
| `fusion-repair`     | IGILR        | 5000  | `/predict`       | `image` + `mask`          |
| `text-colorization` | M3FPainter   | 8000* | `/generate`      | 批量脚本（content + style + CSV）|
| `multi-view`        | AdaMPI       | 5000* | `/render`        | `image` + `disparity` → MP4 |

---

## 五、注意事项

1. **M3SFormer 和 Relic2Contour** 运行在独立端口，需确保对应服务已启动。
2. **LUO-Calli** 返回的是 ZIP 文件，路由单独处理（`POST /api/restoration/calligraphy`）。
3. **SGCGAN（线稿上色）** 需要两张图，后端用 `file`（content）和 `mask`（style）字段区分。
4. **ConvSRGAN** 需要额外的文本参数 `outscale`（默认 `4`），通过 `multipart/form-data` 一起发送。
5. **FHS-adapter、CalliPaint** 使用 JSON body，不上传文件。
6. **FDA-Chi** 使用 `multipart/form-data`，同时包含文本字段和图像文件。
7. **IGILR（融合修复）** 运行在 `127.0.0.1:5000`，使用 image + mask。
8. **M3FPainter** 运行在端口 `8000`，通过客户端脚本批量推理，非标准单张 REST 调用。
9. **AdaMPI（多视角生成）** 运行在端口 `5000`，返回 MP4 视频而非图片。
10. 映射总表中带 `*` 的端口表示该服务使用非默认端口配置。
