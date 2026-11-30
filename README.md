# 中国传统色谱 · 制色工艺志

一个收录 562 种中国传统色彩的开源色志与工艺查询站，整理每一种颜色的色值参数、文化释义，以及可考证的天然原料、媒染配比与古法制色流程。

- 在线访问：https://hirahirahirahira.github.io/chinese-traditional-colors/
- 贡献与考据指南：[CONTRIBUTING.md](./CONTRIBUTING.md)
- 开源协议：[LICENSE](./LICENSE)

---

## 为什么做这个项目

市面上多数中国传统色网站只罗列色名和 HEX，背景也常采用满屏高饱和色块，长时间浏览比较刺眼，也很难查到「这个颜色古人到底是怎么做出来的」。

这个项目尝试换一种克制的方式来呈现：

- **安静的观色界面**：默认浅暖灰白（`#F6F5F0`）与深炭石（`#131312`）双模式，只在页顶保留极淡的色相光晕，让色彩本身留在色卡展台里。
- **把工艺和色值放在一起**：拆解矿物水飞、植物草木染、复合套染和传统瓷釉的原料、配比、工序与典籍出处，支持拖动查看不同染次或水飞颗粒度对应的色阶变化。
- **实用工具顺手可用**：内置套染实验室（按 CIELAB ΔE₀₀ 匹配最接近的传统色）、单色页 WCAG 2.1 对比度检测、竖版/横版高清色卡 PNG 导出，以及基于 LocalStorage 的收藏夹与设计 Token 导出（CSS Variables、Tailwind v3/v4、Figma Tokens JSON）。

---

## 页面结构

| 路由 | 说明 |
| :--- | :--- |
| `/` | 色志鉴赏：左侧筛选索引 + 右侧色卡展台、工艺色阶模拟与制色流程 |
| `/matrix` | 色谱矩阵：562 色按六大色系分组展示，支持按编号/色相/明度排序与可信度筛选 |
| `/color/:slug` | 单色独立页：HEX / RGB / CMYK / HSL / CIELAB 参数、WCAG 对比度、相近色对照与色卡海报导出 |
| `/lab` | 合色实验室：基础染材 + 叠加套染 + 媒染剂组合模拟，实时计算 ΔE₀₀ 匹配传统色 |

---

## 数据来源与三级可信度标注

中国传统色名体系庞杂，并非每一种颜色都有明确的古代染织或颜料配方，很多色名本身来自诗词、物候或器物雅称。为了避免强行附会，仓库里的 562 种颜色（覆盖经典 526 色谱及 36 种补录典籍正色）均按以下三级标准标注，并由 `data/schema.ts` 强制校验：

| 级别 | 数量 | 说明 |
| :--- | :---: | :--- |
| `verified`（典籍确证） | 49 | 有明确古籍配方与出处（如《天工开物》《齐民要术》《本草纲目》《考工记》《芥子园画传》等），附专属工艺档案与原文引证 |
| `inferred`（工艺推演） | 48 | 明确归属矿物、草木染或瓷釉大类，关联至同系古法模板并在页面中显式注明为推演条目 |
| `literary`（文献意象） | 465 | 源自自然物象、诗词或现代色谱，提供精准色值、英文名与文化释义，工艺字段留空，欢迎提 PR 补充考据 |

---

## 本地运行

需要 Node.js 20+。

```bash
npm install
npm run validate   # 校验 data/colors.json 与 data/crafts.json 的结构、HEX/RGB 一致性及 craftId 引用
npm run dev        # 启动本地开发服务
npm run build      # TypeScript 检查并构建生产产物
```

### 数据维护脚本

- `scripts/validate-data.ts`：数据校验入口，已接入 GitHub Actions CI。
- `scripts/build-526-catalog.mjs`：合并原始 526 色清单与 49 色典籍数据（`npm run build:data`）。
- `scripts/enrich-colors.mjs`：通过 Gemini API 为未确证色卡增量补全信息（需设置 `GEMINI_API_KEY`，不会覆盖已人工校对的 `verified` 数据）。
- `scripts/figma-extract.js`：Figma Scripter 插件脚本，用于从色卡图层提取 `{ name, hex }`。

---

## 技术栈

Vite 6 · React 19 · TypeScript · Tailwind CSS v4 · React Router v7 · Zod · Lucide React · html-to-image

仓库已内置 GitHub Pages 自动部署工作流（`.github/workflows/deploy.yml`），同时也保留了 `vercel.json` 与 `public/_redirects` 以便部署到其他静态托管平台。

---

## 致谢与协议

- 526 色基础名录参考自 Figma Community 开源作品 [526 个中国传统颜色色谱](https://www.figma.com/design/5gJsBEyypBoGo48GFRcd4F/526-%E4%B8%AA%E4%B8%AD%E5%9B%BD%E4%BC%A0%E7%BB%9F%E9%A2%9C%E8%89%B2-%E8%89%B2%E8%B0%B1--Community-) 与中国传统色社区整理数据。
- **代码部分**（`src/`、`scripts/`）采用 [MIT License](./LICENSE)。
- **数据与工艺档案**（`data/`）采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
