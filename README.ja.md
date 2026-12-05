<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**見た目が大きい動画だけでなく、チャンネルを上回る動画を見つけてください。**

100万回再生でも普通のことがあります。Outlyr は、小さな動画こそ本当のブレイクアウトである場合を示します。

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[アプリを開く](https://outlyr-three.vercel.app) ·
[方法論](https://outlyr-three.vercel.app/methodology) ·
[ドキュメント](https://aixisstudio.github.io/Outlyr/) ·
[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·
[ディスカッション](https://github.com/aixisstudio/Outlyr/discussions) ·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## 生の再生回数では決して答えられない問い

どの YouTube リサーチツールも大きく見えるものは表示できます。Outlyr が問うのは、その動画がチャンネルが通常持つ視聴者を上回ったかどうかです。

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

その違いが製品なのです。 Outlyr は、すべての動画をチャンネル独自のベースラインと比較し、証拠、リスク、倫理的に適応できるパッケージ化メカニズムについて説明します。 **ビデオではなくメカニズムをコピーしてください。**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## 日本語

**Outlyr** はオープンソースの YouTube アウトライアーリサーチアプリです。公開動画をチャンネル相対リフト、モメンタム、エンゲージメント、新しさ、オーディエンスレバレッジでランク付けし、最も強いシグナルを、タイトルを書く前、動画をパッケージする前、ニッチを調べる前に使えるリサーチブリーフへ変換します。 **デモモードはキーなしで動作します。ライブスキャンでは自分の YouTube Data API キーまたはサーバーキーを使用します。 MIT ライセンスです。**

## 30秒以内に使用してください

|モード |何をすべきか |
|---|---|
| **今すぐ試してください** | [outlyr-three.vercel.app](https://outlyr-three.vercel.app) を開くと、ラベル付きの合成サンプルからデモ スキャンが始まります。 |
| **独自のクォータを使用** | YouTube Data API v3 キーをインターフェイスに貼り付け、検証し、適用して、ライブ スキャンを実行します。 |
| **パブリック展開** |訪問者がキーを必要としないように、Vercel で `YOUTUBE_API_KEY` または `GOOGLE_API_KEY` を構成します。 |
| **ローカルで実行** | `npm install && npm run dev`、次に `http://localhost:3000` を開きます。 |

> **キーの安全性**: ブラウザー キーはローカル ストレージに保持され、検証とスキャンのためにアプリケーション API ルートにのみ送信されます。これらはテレメトリには書き込まれません。 YouTube キーは決してコミットしないでください。

## 研究のシグナル

ビューはシグナルの中で最も弱い部分です。Outlyr は、再現性のあるブレイクアウトと運だけの動画を区別する証拠を組み合わせます。

|信号 |それがあなたに伝えること |
|---|---|
| **チャネル相対リフト** |コア乗数: ビデオ視聴数をチャンネル中央値のベースラインで割ったもの。 `2x` は意味があり、`5x` は強力で、`10x` は例外的です。 |
| **正確なベースライン** |最近のアップロードは Shorts と長編でセグメント化されており、十分な証拠が存在する場合には期間を考慮した比較可能なサンプルが含まれます。 |
| **プロキシの透明性** |加入者ベースの推定値は、深いチャネル サンプリングが利用できない場合、目に見えるラベルが付けられ、信頼度が低く制限されます。 |
| **勢い** |現在の結果セット内の 1 時間あたりの再生回数。現在も複合化しているビデオを特定するのに役立ちます。 |
| **証拠の信頼性** |ベースラインの品質、サンプル サイズ、ビデオの古さは、単一の不透明なスコアの背後に隠されるのではなく、明らかになります。 |
| **パターンレーダー** |独立したビデオ全体で繰り返されるトピックとパッケージ化メカニズム、単一のヒットよりも強力な証拠 |
| **機会マトリックス** |実証済みのブレイクアウト、新たなシグナル、競争力の証明、ウォッチリストのみのビデオを視覚的に分離 |
| **同様のブレークアウト参照** |共有トピック、タイトルの仕組み、フォーマット、チャンネルの規模、スコアの質に応じた近くの例 |
| **研究概要のエクスポート** |証拠、リスク、パッケージングシグナル、倫理的適応計画を含むローカライズされた Markdown ブリーフ |
| **シグナル対応エンリッチメント** | 詳細なベースラインは、生のチャンネルリーチにクォータを無駄遣いするのではなく、有望な小規模チャンネルのリフトを優先します |

<details>
<summary><b>すべての製品機能</b></summary>

チャネル サイズ、乗数、ビュー、エンゲージメント、年齢、言語、地域、期間、フォーマットの高度なフィルター · 高速スキャン モードとディープ スキャン モード · クォータを意識したサーバー キャッシュ · ブレークアウト カードと密な分析テーブル · スコア分解 · リスクと証拠のラベル · 適応ガイダンス · ローカル ストレージのウォッチリスト · CSV と JSON のエクスポート · ローカライズされた数値と相対日付の書式設定 · 応答性の高い流体インターフェイス · プライバシー最優先の製品テレメトリ · 実用的な Google Cloud 診断によるガイド付き API キー検証

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## 透明性のあるスコアリングモデル

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

正確なベースラインでは、比較可能なアップロードからの中央値ビューが使用されます。十分なベースライン ビデオが存在する場合、Outlyr は中央絶対偏差を使用してロバストな Z スコアも計算します。信頼性は、ベースラインの品質、同等のサンプル サイズ、およびビデオの古さを反映します。

パブリック YouTube データでは、保持率、クリックスルー率、プライベート トラフィック ソース、収益を公開することはできません。 Outlyr はリサーチのランキング システムであり、予測エンジンではありません。

## 約束によるものではなく、アーキテクチャによるプライバシー

1. **キー収集なし**: YouTube キーはテレメトリに書き込まれず、リポジトリにもコミットされません
2. **同意優先テレメトリ**: 同意後にのみ訪問者、ページ、アクションを集計します。
3. **機密性の高いクエリのログ記録はありません**: 生の検索、ビデオ タイトル、チャンネル名、ウォッチリストの内容は収集されません
4. **大まかな地理のみ**: ホスティング プラットフォームが提供する場合にのみ国または地域が表示され、正確な位置は含まれません。
5. **ローカルファーストのユーザー状態**: ウォッチリストとブラウザのキーはローカル ストレージに残ります
6. **可読ポリシー**: 運用の詳細は [テレメトリ wiki](https://github.com/aixisstudio/Outlyr/wiki/Telemetry) にあります。

## ドキュメントマップ

|ドクター |コンテンツ |
|---|---|
| [方法論](https://outlyr-three.vercel.app/methodology) |ベースライン、信頼性、堅牢な統計、および正直な制限 |
| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | API キーのセットアップ、テレメトリ操作、開発およびロードマップ |
| [GitHub ページ](https://aixisstudio.github.io/Outlyr/) |公開されている製品ドキュメントと運用概要 |
| [問題](https://github.com/aixisstudio/Outlyr/issues) |バグ、機能リクエスト、ランキング調査の実験 |
| [ディスカッション](https://github.com/aixisstudio/Outlyr/discussions) |アイデア、ニッチな研究の質問、製品のフィードバック |

## 国際化

インターフェイスと README セットは、Wiretap と同じ 8 つの言語で利用できます。

|コード |言語 |お読みください |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

言語解決は Wiretap の動作を反映します。最初に保存された選択が優先され、次にブラウザの正確なロケール、次にポルトガル語と中国語の地域マッピング、次にサポートされている言語プレフィックス、次に英語が優先されます。設定は Outlyr 固有の `outlyr_lang` キーの下に保存されます。

## API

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

ルートは、zod を使用して完全なフィルター オブジェクトを検証します。ランク付けされたビデオ分析に加えて、スキャン深度、正確なベースライン、推定クォータ使用量、キャッシュ ステータス、警告に関するメタデータが返されます。

`POST /api/youtube-key` は、軽量の `videos.list` 呼び出しでキーを検証し、不完全な形式、拒否されたキー、無効な API、制限、クォータの枯渇、およびネットワーク障害に関する実用的な診断を返します。

## 開発

Node.js 24 を推奨します。

```bash
npm install
npm run dev
```

検証:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

このテスト スイートは、スコアリング、フィルタリング、パターン クラスタリング、類似ビデオ マッチング、ベースラインの優先順位付け、研究概要、言語検出、辞書パリティ、および補間の整合性をカバーします。 CI は、プッシュおよびプル リクエストで完全な検証チェーンを実行します。

## 建築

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

## 運営

1. プロダクション Next.js アプリケーション: [Vercel](https://outlyr-three.vercel.app)
2. 耐久性のあるテレメトリ: Upstash Redis から Vercel マーケットプレイス
3. 静的ドキュメント: `docs/` からの GitHub ページ
4. リポジトリの品質: CI、CodeQL、依存関係のレビュー、Dependabot
5. ブランチ保護: `main` のプル リクエストと必要なチェック

## 貢献する

バグについては問題、アイデアについては [ディスカッション](https://github.com/aixisstudio/Outlyr/discussions) を参照してください。研究プル リクエストは、ベースラインの精度、信頼度の調整、パターン抽出、ローカリゼーションの品質、または倫理的適応ガイダンスを改善する場合に歓迎されます。スコアの透明性を保ち、ダークパターンのエンゲージメントハックを追加しないでください。

## ライセンス

MIT. [LICENSE](LICENSE) を参照してください。

<div align="center">

**Outlyr がお役に立てば、星は大きな意味を持ちます。**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
