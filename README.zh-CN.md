<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**寻找超越其频道表现的视频，而不仅仅是看起来很大的视频。**

一百万次观看可能很普通。Outlyr 会显示较小的视频何时才是真正的突破。

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[打开应用程序](https://outlyr-three.vercel.app) ·
[方法论](https://outlyr-three.vercel.app/methodology) ·
[文档](https://aixisstudio.github.io/Outlyr/) ·
[维基百科](https://github.com/aixisstudio/Outlyr/wiki) ·
[讨论](https://github.com/aixisstudio/Outlyr/discussions)·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## 原始观看次数永远无法回答的问题

任何 YouTube 研究工具都能展示看起来很大的内容。Outlyr 关注的是视频是否超越了其频道通常拥有的受众。

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

这种差异就是产品。 Outlyr 将每个视频与频道自己的基线进行比较，然后解释证据、风险以及您可以在道德上适应的包装机制。 **复制机制，而不是视频。**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## 中文

**Outlyr** 是一个开源的 YouTube 离群视频研究应用。它按频道相对提升、势头、参与度、新近度和受众杠杆对公开视频进行排名，并将最强信号转化为研究简报，帮助你在撰写标题、包装视频或研究细分领域之前做出判断。 **演示模式无需密钥。实时扫描使用你自己的 YouTube Data API 密钥或服务器密钥。采用 MIT 许可证。**

## 30秒内使用

|模式|该怎么办 |
|---|---|
| **立即尝试** |打开 [outlyr-three.vercel.app](https://outlyr-three.vercel.app)，演示扫描从标记的合成示例开始 |
| **使用您自己的配额** |在界面中粘贴 YouTube Data API v3 密钥，验证它，应用它，然后运行实时扫描 |
| **公共部署** |在 Vercel 中配置 `YOUTUBE_API_KEY` 或 `GOOGLE_API_KEY`，这样访客就不需要密钥 |
| **本地运行** | `npm install && npm run dev`，然后打开 `http://localhost:3000` |

> **密钥安全**：浏览器密钥保留在本地存储中，仅发送到应用程序 API 路由进行验证和扫描。它们不是为遥测而写的。切勿提交 YouTube 密钥。

## 研究信号

观看次数只是信号中最弱的一部分。Outlyr 将能够区分可复制突破和幸运上传的证据组合在一起：

|信号|它告诉你什么 |
|---|---|
| **通道相对提升** |核心乘数：视频观看次数除以频道中值基线。 `2x` 有意义，`5x` 强大，`10x` 特殊 |
| **精确基线** |最近上传的内容按 Shorts 与长格式分段，当存在足够的证据时，具有持续时间感知的可比样本 |
| **代理透明度** |当深度通道采样不可用时，基于订阅者的估计会被明显标记并以较低的置信度上限 |
| **势头** |当前结果集中每小时的观看次数，对于发现现在仍在复合的视频非常有用 |
| **证据置信度** |基线质量、样本大小和视频年龄都被暴露出来，而不是隐藏在单个不透明的分数后面|
| **模式雷达** |独立视频中重复的主题和包装机制，比单一热门视频更有力的证据 |
| **机会矩阵** |已证实的突破、新兴信号、竞争证明和仅限观看列表的视频在视觉上分开 |
| **类似的突破参考** |与共享主题、标题机制、格式、频道规模和评分质量相匹配的附近示例 |
| **研究简介导出** |包含证据、风险、包装信号和道德适应计划的本地化 Markdown 简介 |
| **信号感知增强** | 深度基线优先处理有潜力的小频道提升，而不是把配额浪费在原始频道覆盖范围上 |

<details>
<summary><b>完整产品功能</b></summary>

针对渠道大小、乘数、观看次数、参与度、年龄、语言、区域、持续时间和格式的高级过滤器 · 快速和深度扫描模式 · 配额意识服务器缓存 · 分组卡和密集分析表 · 分数分解 · 风险和证据标签 · 适应指导 · 本地存储中的监视列表 · CSV 和 JSON 导出 · 本地化数字和相对日期格式 · 响应流畅的界面 · 隐私优先的产品遥测 · 通过可操作的 Google Cloud 诊断引导 API 密钥验证

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## 透明的评分模型

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

精确基线使用可比上传的观看次数中值。当存在足够的基线视频时，Outlyr 还会使用中值绝对偏差计算稳健的 z 分数。置信度反映了基线质量、可比较的样本量和视频年龄。

公共 YouTube 数据无法暴露留存率、点击率、私人流量来源或收入。 Outlyr 是一个研究排名系统，而不是一个预测引擎。

## 隐私来自架构，而非承诺

1. **无密钥集合**：YouTube 密钥不会写入遥测或提交到存储库
2. **同意优先遥测**：仅在同意后聚合访问者、页面和操作
3. **无敏感查询日志记录**：不收集原始搜索、视频标题、频道名称和观看列表内容
4. **仅粗略地理**：仅当托管平台提供时才提供国家或地区，从不精确位置
5. **本地优先用户状态**：监视列表和浏览器密钥保留在本地存储中
6. **可读政策**：操作细节位于[遥测维基](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)

## 文档地图

|文档 |内容 |
|---|---|
| [方法](https://outlyr-three.vercel.app/methodology) |基线、信心、可靠的统计数据和诚实的限制 |
| [维基](https://github.com/aixisstudio/Outlyr/wiki) | API 密钥设置、遥测操作、开发和路线图 |
| [GitHub 页](https://aixisstudio.github.io/Outlyr/) |公共产品文档和操作概述 |
| [问题](https://github.com/aixisstudio/Outlyr/issues) |错误、功能请求和排名研究实验 |
| [讨论](https://github.com/aixisstudio/Outlyr/discussions) |想法、利基研究问题和产品反馈 |

## 国际化

界面和自述文件集提供与 Wiretap 相同的八种语言版本：

|代码|语言 |自述文件 |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

语言解析反映了 Wiretap 行为。首先保存的选择获胜，然后是精确的浏览器区域设置，然后是葡萄牙语和中文区域映射，然后是受支持的语言前缀，然后是英语。该首选项存储在 Outlyr 特定的 `outlyr_lang` 密钥下。

## 应用程序编程接口

`POST /api/search`

```json
{
  "filters": {
    "query": "creator systems",
    "format": "all",
    "scanDepth": "fast",
    "maxAgeDays": 180
  }
}
```

该路由使用 zod 验证完整的过滤器对象。它返回排名视频分析以及有关扫描深度、精确基线、估计配额使用、缓存状态和警告的元数据。

`POST /api/youtube-key` 使用轻量级 `videos.list` 调用验证密钥，并返回针对不完整格式、拒绝密钥、禁用 API、限制、配额耗尽和网络故障的可操作诊断信息。

## 发展

推荐 Node.js 24。

```bash
npm install
npm run dev
```

验证：

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

该测试套件涵盖评分、过滤、模式聚类、相似视频匹配、基线优先级、研究摘要、语言检测、字典奇偶性和插值完整性。 CI 在推送和拉取请求上运行完整的验证链。

## 建筑

```text
src/app                 Next.js routes and API endpoints
src/lib/scoring.ts      transparent statistical scoring
src/lib/patterns.ts     title signals, repeated patterns and similar videos
src/lib/i18n            locale dictionaries and language detection
src/lib/research-brief.ts
                        localized research brief generation
src/lib/server/youtube.ts
                        demo data, live ingestion, baselines and caching
src/lib/server/telemetry.ts
                        privacy-first aggregate telemetry storage
src/components/outlyr   product interface
src/components/ui       reusable Base UI and coss primitives
```

## 运营

1. 生产 Next.js 应用程序：[Vercel](https://outlyr-three.vercel.app)
2. 持久遥测：Upstash Redis 到 Vercel 市场
3. 静态文档：GitHub 来自 `docs/` 的页面
4. 存储库质量：CI、CodeQL、依赖项审查和 Dependabot
5. 分支保护：拉取请求和对 `main` 进行必要的检查

## 贡献

错误问题，[讨论](https://github.com/aixisstudio/Outlyr/discussions) 想法。当研究拉取请求提高基线精度、置信度校准、模式提取、本地化质量或道德适应指导时，它们会受到欢迎。保持评分透明，不要添加深色模式的参与黑客。

## 许可证

MIT。请参阅 [LICENSE](LICENSE)。

<div align="center">

**如果 Outlyr 对您有帮助，一颗星就意味着很多。**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
