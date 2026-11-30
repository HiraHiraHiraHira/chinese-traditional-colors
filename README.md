# 中国传统色谱 · 制色工艺志

一个收录 562 种中国传统色彩的开源色志与工艺档案，整理每种色彩的色值、释义，以及可查证的天然原料、媒染配比与古法制色流程。

- 在线访问：https://hirahirahirahira.github.io/chinese-traditional-colors/
- 考据与贡献说明：[CONTRIBUTING.md](./CONTRIBUTING.md)
- 开源协议：[LICENSE](./LICENSE)

---

## 缘起

最初只是翻看一份传统色彩文档时冒出来的念头。小时候就知道朱砂，也接触过一种很特别的传统染布工艺，于是想着既然叫「传统色彩」，背后一定有不少出处和制色门道。

顺着这个想法，把想展示的内容和 AI 反复聊了聊、理了一遍，慢慢整理成了现在这个网站。它不是什么商业产品，还有很多考据和细节不够完善的地方，如果你也对传统色或古法染织感兴趣，欢迎一起补充和指正。

---

## 主要内容

- **色志鉴赏与色谱矩阵**：收录 562 种传统色，按红赤、黄缃、青绿、蓝靛、紫绀、玄白六大色系分类，支持关键词搜索、按编号/色相/明度排序以及按考据等级筛选；明/暗双背景模式切换，界面尽量克制，避免满屏高饱和色块干扰观感。
- **制色工艺与色阶模拟**：整理矿物水飞、植物草木染、复合套染、传统瓷釉的原料产地、媒染配比、四步工序和典籍引文，并支持拖动滑块观察不同染次或矿物颗粒度对应的色阶变化。
- **古法合色实验室**：自由组合基础染材、叠加套染材与媒染剂（明矾、乌梅、草木灰、铁浆），查看显色原理，并按 CIELAB ΔE₀₀ 自动匹配最接近的传统色。
- **实用小工具**：每种颜色都有独立档案页，附带 HEX / RGB / CMYK / HSL / CIELAB 一键复制、WCAG 2.1 对比度检测、竖版/横版色卡 PNG 导出，以及本地收藏夹与 CSS Variables / Tailwind / Figma Tokens JSON 导出。

---

## 数据与三级可信度标注

中国传统色名体系很杂，并不是每种颜色都有明确的古代染织或颜料配方，很多色名本身源自诗词、花木或器物雅称。为了不强行编造出处，仓库里的 562 种颜色（涵盖经典 526 色谱及 36 种补录典籍正色）均按以下三级标注，并由 `data/schema.ts` 做结构校验：

| 级别 | 数量 | 说明 |
| :--- | :---: | :--- |
| `verified`（典籍确证） | 49 | 有明确古籍配方与出处（如《天工开物》《齐民要术》《本草纲目》《考工记》《芥子园画传》等），附专属工艺档案与原文引证 |
| `inferred`（工艺推演） | 48 | 归属明确的矿物、草木染或瓷釉大类，关联同系古法模板并在页面显式标注为推演 |
| `literary`（文献意象） | 465 | 源自自然物象、诗词或现代色谱，提供色值、英文名与文化释义，工艺留空，欢迎社区提 PR 补充考据 |

---

## 本地运行

需要 Node.js 20+。

```bash
npm install
npm run validate   # 校验 data/colors.json 与 data/crafts.json 的格式、HEX/RGB 一致性与 craftId 引用
npm run dev        # 启动本地开发服务
npm run build      # TypeScript 检查并构建
```

### 数据维护脚本

- `scripts/validate-data.ts`：数据校验脚本，已接入 GitHub Actions CI。
- `scripts/build-526-catalog.mjs`：合并原始 526 色清单与 49 色典籍数据（`npm run build:data`）。
- `scripts/enrich-colors.mjs`：零额外依赖的批量考据补全脚本，兼容所有 OpenAI Chat Completions 协议接口（DeepSeek、OpenAI、Gemini、通义千问、Kimi、本地 Ollama 等），且自动跳过已人工确证的 `verified` 条目：
  ```bash
  # DeepSeek 示例
  DEEPSEEK_API_KEY="你的Key" node scripts/enrich-colors.mjs

  # OpenAI 示例
  OPENAI_API_KEY="你的Key" node scripts/enrich-colors.mjs

  # 自定义任意兼容接口
  LLM_BASE_URL="https://api.deepseek.com/v1" LLM_MODEL="deepseek-chat" LLM_API_KEY="你的Key" node scripts/enrich-colors.mjs
  ```
- `scripts/figma-extract.js`：Figma Scripter 插件脚本，用于从色卡图层提取 `{ name, hex }`。

---

## 技术栈与部署

Vite 6 · React 19 · TypeScript · Tailwind CSS v4 · React Router v7 · Zod · Lucide React · html-to-image

推送至 `main` 会通过 `.github/workflows/deploy.yml` 自动部署到 GitHub Pages；仓库中也保留了 `vercel.json` 和 `public/_redirects`，可直接部署到其他静态托管平台。

---

## 致谢与协议

- 526 色基础名录参考自 Figma Community 开源作品 [526 个中国传统颜色色谱](https://www.figma.com/design/5gJsBEyypBoGo48GFRcd4F/526-%E4%B8%AA%E4%B8%AD%E5%9B%BD%E4%BC%A0%E7%BB%9F%E9%A2%9C%E8%89%B2-%E8%89%B2%E8%B0%B1--Community-) 与中国传统色社区整理数据。
- **源代码**（`src/`、`scripts/`）：[MIT License](./LICENSE)
- **色彩与工艺数据**（`data/`）：[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
