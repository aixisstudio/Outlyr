#!/usr/bin/env python3
"""Generate localized Outlyr README files from README.md."""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "README.md"
LANGS = {
    "fr": "Français",
    "es": "Español",
    "de": "Deutsch",
    "ru": "Русский",
    "ja": "日本語",
    "pt-BR": "Português",
    "zh-CN": "中文",
}

BRAND_RE = re.compile(r"(?:outlyr-three\.vercel\.app|\b(?:Outlyr|Wiretap|YouTube|Vercel|GitHub|CodeQL|Upstash|Redis|Markdown|Shorts)\b)")
LINE_OVERRIDES = {
    "fr": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>Toutes les fonctionnalités</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**Trouvez les vidéos qui surpassent leur chaîne, pas seulement celles qui semblent grandes.**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "Un million de vues peut être ordinaire. Outlyr montre quand une vidéo plus petite est le vrai breakout.",
        "## The one question raw view counts never answer": "## La question à laquelle les vues brutes ne répondent jamais",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "Tous les outils de recherche YouTube peuvent montrer ce qui semble gros. Outlyr demande si la vidéo a dépassé l’audience que sa chaîne attire normalement.",
    },
    "es": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>Todas las funciones</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**Encuentra los vídeos que superan a su canal, no solo los vídeos que parecen grandes.**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "Un millón de visualizaciones puede ser normal. Outlyr muestra cuándo un vídeo más pequeño es el verdadero breakout.",
        "## The one question raw view counts never answer": "## La pregunta que las visualizaciones brutas nunca responden",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "Todas las herramientas de investigación de YouTube pueden mostrar lo que parece grande. Outlyr pregunta si el vídeo superó a la audiencia que su canal suele arrastrar.",
    },
    "de": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>Alle Produktfunktionen</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**Finde Videos, die ihren Kanal übertreffen, nicht nur Videos, die groß aussehen.**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "Eine Million Aufrufe können gewöhnlich sein. Outlyr zeigt, wann ein kleineres Video der echte Breakout ist.",
        "## The one question raw view counts never answer": "## Die eine Frage, die rohe Aufrufzahlen nie beantworten",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "Jedes YouTube-Recherchetool kann zeigen, was groß aussieht. Outlyr fragt, ob das Video das Publikum übertroffen hat, das sein Kanal normalerweise mitbringt.",
    },
    "ru": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>Все возможности продукта</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**Находите видео, которые превосходят свой канал, а не только видео, которые выглядят большими.**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "Миллион просмотров может быть обычным результатом. Outlyr показывает, когда меньшее видео является настоящим прорывом.",
        "## The one question raw view counts never answer": "## Вопрос, на который сырые просмотры никогда не отвечают",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "Любой инструмент исследования YouTube может показать то, что выглядит большим. Outlyr спрашивает, превзошло ли видео аудиторию, которую обычно приносит его канал.",
    },
    "ja": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>すべての製品機能</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**見た目が大きい動画だけでなく、チャンネルを上回る動画を見つけてください。**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "100万回再生でも普通のことがあります。Outlyr は、小さな動画こそ本当のブレイクアウトである場合を示します。",
        "## The one question raw view counts never answer": "## 生の再生回数では決して答えられない問い",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "どの YouTube リサーチツールも大きく見えるものは表示できます。Outlyr が問うのは、その動画がチャンネルが通常持つ視聴者を上回ったかどうかです。",
    },
    "pt-BR": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>Todas as funcionalidades</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**Encontre os vídeos que superam o canal, não apenas os vídeos que parecem grandes.**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "Um milhão de visualizações pode ser comum. Outlyr mostra quando um vídeo menor é o verdadeiro breakout.",
        "## The one question raw view counts never answer": "## A pergunta que as visualizações brutas nunca respondem",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "Toda ferramenta de pesquisa do YouTube pode mostrar o que parece grande. Outlyr pergunta se o vídeo superou o público que seu canal normalmente carrega.",
    },
    "zh-CN": {
        "<summary><b>Full product surface</b></summary>": "<summary><b>完整产品功能</b></summary>",
        "**Find the videos that beat their channel, not just the videos that look big.**": "**寻找超越其频道表现的视频，而不仅仅是看起来很大的视频。**",
        "A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.": "一百万次观看可能很普通。Outlyr 会显示较小的视频何时才是真正的突破。",
        "## The one question raw view counts never answer": "## 原始观看次数永远无法回答的问题",
        "Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.": "任何 YouTube 研究工具都能展示看起来很大的内容。Outlyr 关注的是视频是否超越了其频道通常拥有的受众。",
    },
}


# Additional human-reviewed README copy.
LINE_OVERRIDES["fr"].update({
    "[Open the app](https://outlyr-three.vercel.app) ·": "[Ouvrir l’application](https://outlyr-three.vercel.app) ·",
    "[Methodology](https://outlyr-three.vercel.app/methodology) ·": "[Méthodologie](https://outlyr-three.vercel.app/methodology) ·",
    "[Documentation](https://aixisstudio.github.io/Outlyr/) ·": "[Documentation](https://aixisstudio.github.io/Outlyr/) ·",
    "[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·": "[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·",
    "[Discussions](https://github.com/aixisstudio/Outlyr/discussions) ·": "[Discussions](https://github.com/aixisstudio/Outlyr/discussions) ·",
    "That difference is the product. Outlyr compares every video with the channel's own baseline, then explains the evidence, the risk and the packaging mechanism you can ethically adapt. **Copy the mechanism, never the video.**": "Cette différence est le produit. Outlyr compare chaque vidéo à la baseline de sa propre chaîne, puis explique les preuves, les risques et le mécanisme de packaging que vous pouvez adapter éthiquement. **Copiez le mécanisme, jamais la vidéo.**",
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** est une application open source de recherche d’outliers YouTube. Elle classe les vidéos publiques selon leur lift relatif à la chaîne, leur momentum, leur engagement, leur récence et leur levier d’audience, puis transforme les signaux les plus forts en briefs de recherche utilisables avant d’écrire un titre, de packager une vidéo ou d’étudier une niche. **Le mode démo fonctionne sans clé. Les scans live utilisent votre propre clé YouTube Data API ou une clé serveur. Licence MIT.**",
    "## Use it in 30 seconds": "## Utiliser Outlyr en 30 secondes",
    "| Mode | What to do |": "| Mode | Que faire |",
    "| **Try it now** | Open [outlyr-three.vercel.app](https://outlyr-three.vercel.app), the demo scan starts with labeled synthetic examples |": "| **Essayer maintenant** | Ouvrez [outlyr-three.vercel.app](https://outlyr-three.vercel.app), le scan démo démarre avec des exemples synthétiques étiquetés |",
    "| **Use your own quota** | Paste a YouTube Data API v3 key in the interface, validate it, apply it, then run a live scan |": "| **Utiliser votre propre quota** | Collez une clé YouTube Data API v3 dans l’interface, validez-la, appliquez-la, puis lancez un scan live |",
    "| **Public deployment** | Configure `YOUTUBE_API_KEY` or `GOOGLE_API_KEY` in Vercel so visitors do not need a key |": "| **Déploiement public** | Configurez `YOUTUBE_API_KEY` ou `GOOGLE_API_KEY` dans Vercel pour que les visiteurs n’aient pas besoin de clé |",
    "| **Run locally** | `npm install && npm run dev`, then open `http://localhost:3000` |": "| **Exécution locale** | `npm install && npm run dev`, puis ouvrez `http://localhost:3000` |",
    "> **Key safety**: Browser keys stay in local storage and are sent only to the application API route for validation and scans. They are not written to telemetry. Never commit a YouTube key.": "> **Sécurité des clés** : les clés navigateur restent dans le stockage local et sont envoyées uniquement à la route API de l’application pour validation et scans. Elles ne sont jamais écrites dans la télémétrie. Ne committez jamais une clé YouTube.",
    "## The research signals": "## Les signaux de recherche",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "Les vues sont la partie la plus faible du signal. Outlyr combine les preuves qui distinguent un breakout reproductible d’un upload chanceux :",
    "| Signal | What it tells you |": "| Signal | Ce qu’il indique |",
    "| **Channel-relative lift** | The core multiplier: video views divided by the channel median baseline. `2x` is meaningful, `5x` is strong, `10x` is exceptional |": "| **Lift relatif à la chaîne** | Le multiplicateur central : vues de la vidéo divisées par la baseline médiane de la chaîne. `2x` est significatif, `5x` est fort, `10x` est exceptionnel |",
    "| **Exact baselines** | Recent uploads segmented by Shorts versus long-form, with duration-aware comparable samples when enough evidence exists |": "| **Baselines exactes** | Uploads récents segmentés entre Shorts et long format, avec des échantillons comparables tenant compte de la durée lorsque suffisamment de preuves existent |",
    "| **Proxy transparency** | Subscriber-based estimates are visibly labeled and capped with lower confidence when deep channel sampling is unavailable |": "| **Transparence du proxy** | Les estimations basées sur les abonnés sont visiblement étiquetées et plafonnées avec une confiance plus faible lorsque l’échantillonnage profond de la chaîne est indisponible |",
    "| **Momentum** | Views per hour inside the current result set, useful for spotting videos still compounding now |": "| **Momentum** | Vues par heure dans l’ensemble de résultats actuel, utile pour repérer les vidéos qui continuent de composer maintenant |",
    "| **Evidence confidence** | Baseline quality, sample size and video age are exposed instead of hidden behind a single opaque score |": "| **Confiance des preuves** | La qualité de la baseline, la taille de l’échantillon et l’ancienneté de la vidéo sont exposées au lieu d’être cachées derrière un score opaque |",
    "| **Pattern radar** | Repeated topics and packaging mechanisms across independent videos, stronger evidence than one isolated hit |": "| **Radar de patterns** | Sujets répétés et mécanismes de packaging dans plusieurs vidéos indépendantes, une preuve plus solide qu’un hit isolé |",
    "| **Opportunity matrix** | Proven breakouts, emerging signals, competitive proof and watchlist-only videos separated visually |": "| **Matrice d’opportunités** | Breakouts prouvés, signaux émergents, preuves compétitives et vidéos réservées à la watchlist séparés visuellement |",
    "| **Similar breakout references** | Nearby examples matched by shared topics, title mechanisms, format, channel scale and score quality |": "| **Références de breakouts similaires** | Exemples proches trouvés par sujets partagés, mécanismes de titre, format, échelle de chaîne et qualité du score |",
    "| **Research brief export** | A localized Markdown brief with evidence, risks, packaging signals and an ethical adaptation plan |": "| **Export du brief de recherche** | Un brief Markdown localisé avec preuves, risques, signaux de packaging et plan d’adaptation éthique |",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **Enrichissement guidé par les signaux** | Les baselines profondes priorisent le lift prometteur des petites chaînes au lieu de gaspiller du quota sur la portée brute des chaînes |",
    "## Transparent scoring model": "## Modèle de score transparent",
    "Exact baselines use median views from comparable uploads. When enough baseline videos exist, Outlyr also computes a robust z score using median absolute deviation. Confidence reflects baseline quality, comparable sample size and video age.": "Les baselines exactes utilisent les vues médianes d’uploads comparables. Lorsque suffisamment de vidéos de baseline existent, Outlyr calcule aussi un score z robuste avec la déviation absolue médiane. La confiance reflète la qualité de la baseline, la taille de l’échantillon comparable et l’ancienneté de la vidéo.",
    "Public YouTube data cannot expose retention, click-through rate, private traffic sources or revenue. Outlyr is a research ranking system, not a prediction engine.": "Les données publiques YouTube ne peuvent pas révéler la rétention, le taux de clic, les sources privées de trafic ou les revenus. Outlyr est un système de classement pour la recherche, pas un moteur de prédiction.",
    "## Privacy by architecture, not by promise": "## Confidentialité par architecture, pas par promesse",
    "1. **No key collection**: YouTube keys are not written to telemetry or committed to the repository": "1. **Aucune collecte de clés** : les clés YouTube ne sont ni écrites dans la télémétrie ni committées dans le dépôt",
    "2. **Consent-first telemetry**: aggregate visitors, pages and actions only after consent": "2. **Télémétrie après consentement** : visiteurs, pages et actions agrégés uniquement après consentement",
    "3. **No sensitive query logging**: raw searches, video titles, channel names and watchlist contents are not collected": "3. **Aucun journal des requêtes sensibles** : recherches brutes, titres de vidéos, noms de chaînes et contenus de la watchlist ne sont pas collectés",
    "4. **Coarse geography only**: country or region only when the hosting platform supplies it, never precise location": "4. **Géographie grossière uniquement** : pays ou région seulement lorsque la plateforme d’hébergement le fournit, jamais de localisation précise",
    "5. **Local-first user state**: watchlist and browser keys remain in local storage": "5. **État utilisateur local d’abord** : la watchlist et les clés navigateur restent dans le stockage local",
    "6. **Readable policy**: operational details live in the [telemetry wiki](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)": "6. **Politique lisible** : les détails opérationnels sont dans le [wiki télémétrie](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)",
    "## Documentation map": "## Carte de la documentation",
    "| Doc | Content |": "| Document | Contenu |",
    "| [Methodology](https://outlyr-three.vercel.app/methodology) | Baselines, confidence, robust statistics and honest limits |": "| [Méthodologie](https://outlyr-three.vercel.app/methodology) | Baselines, confiance, statistiques robustes et limites honnêtes |",
    "| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | API key setup, telemetry operations, development and roadmap |": "| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | Configuration de la clé API, opérations de télémétrie, développement et roadmap |",
    "| [GitHub Pages](https://aixisstudio.github.io/Outlyr/) | Public product documentation and operational overview |": "| [GitHub Pages](https://aixisstudio.github.io/Outlyr/) | Documentation produit publique et vue d’ensemble opérationnelle |",
    "| [Issues](https://github.com/aixisstudio/Outlyr/issues) | Bugs, feature requests and ranking research experiments |": "| [Issues](https://github.com/aixisstudio/Outlyr/issues) | Bugs, demandes de fonctionnalités et expériences de recherche sur le classement |",
    "| [Discussions](https://github.com/aixisstudio/Outlyr/discussions) | Ideas, niche research questions and product feedback |": "| [Discussions](https://github.com/aixisstudio/Outlyr/discussions) | Idées, questions de recherche de niche et retours produit |",
    "## Internationalization": "## Internationalisation",
    "The interface and README set are available in the same eight languages as Wiretap:": "L’interface et l’ensemble des README sont disponibles dans les mêmes huit langues que Wiretap :",
    "| Code | Language | README |": "| Code | Langue | README |",
    "Language resolution mirrors Wiretap behavior. A saved choice wins first, then an exact browser locale, then Portuguese and Chinese regional mapping, then a supported language prefix, then English. The preference is stored under the Outlyr-specific `outlyr_lang` key.": "La résolution de langue reproduit le comportement de Wiretap. Un choix enregistré gagne d’abord, puis une locale exacte du navigateur, puis le mapping régional portugais et chinois, puis un préfixe de langue pris en charge, puis l’anglais. La préférence est stockée sous la clé `outlyr_lang`, spécifique à Outlyr.",
    "The route validates the complete filter object with zod. It returns ranked video analyses plus metadata about scan depth, exact baselines, estimated quota use, cache status and warnings.": "La route valide l’objet de filtre complet avec zod. Elle renvoie les analyses de vidéos classées ainsi que des métadonnées sur la profondeur du scan, les baselines exactes, l’usage estimé du quota, l’état du cache et les avertissements.",
    "`POST /api/youtube-key` validates a key with a lightweight `videos.list` call and returns actionable diagnostics for incomplete format, rejected keys, disabled APIs, restrictions, quota exhaustion and network failures.": "`POST /api/youtube-key` valide une clé avec un appel `videos.list` léger et renvoie des diagnostics actionnables pour un format incomplet, une clé rejetée, une API désactivée, des restrictions, un quota épuisé ou une panne réseau.",
    "## Development": "## Développement",
    "Node.js 24 recommended.": "Node.js 24 recommandé.",
    "Verification:": "Vérification :",
    "The test suite covers scoring, filtering, pattern clustering, similar-video matching, baseline prioritization, research briefs, language detection, dictionary parity and interpolation integrity. CI runs the complete verification chain on pushes and pull requests.": "La suite de tests couvre le scoring, le filtrage, le clustering de patterns, la correspondance de vidéos similaires, la priorisation des baselines, les briefs de recherche, la détection de langue, la parité des dictionnaires et l’intégrité de l’interpolation. La CI exécute toute la chaîne de vérification sur les pushes et les pull requests.",
    "## Architecture": "## Architecture",
    "## Operations": "## Opérations",
    "1. Production Next.js application: [Vercel](https://outlyr-three.vercel.app)": "1. Application Next.js de production : [Vercel](https://outlyr-three.vercel.app)",
    "2. Durable telemetry: Upstash Redis through Vercel Marketplace": "2. Télémétrie durable : Upstash Redis via Vercel Marketplace",
    "3. Static documentation: GitHub Pages from `docs/`": "3. Documentation statique : GitHub Pages depuis `docs/`",
    "4. Repository quality: CI, CodeQL, dependency review and Dependabot": "4. Qualité du dépôt : CI, CodeQL, dependency review et Dependabot",
    "5. Branch protection: pull requests and required checks on `main`": "5. Protection de branche : pull requests et checks requis sur `main`",
    "## Contribute": "## Contribuer",
    "Issues for bugs, [Discussions](https://github.com/aixisstudio/Outlyr/discussions) for ideas. Research pull requests are welcome when they improve baseline precision, confidence calibration, pattern extraction, localization quality or ethical adaptation guidance. Keep the scoring transparent and do not add dark-pattern engagement hacks.": "Les issues servent aux bugs, les [Discussions](https://github.com/aixisstudio/Outlyr/discussions) aux idées. Les pull requests de recherche sont bienvenues lorsqu’elles améliorent la précision des baselines, la calibration de la confiance, l’extraction de patterns, la qualité de localisation ou les conseils d’adaptation éthique. Gardez le scoring transparent et n’ajoutez pas de hacks d’engagement fondés sur des dark patterns.",
    "## License": "## Licence",
    "MIT. See [LICENSE](LICENSE).": "MIT. Voir [LICENSE](LICENSE).",
    "**If Outlyr helps you, a star means a lot.**": "**Si Outlyr vous aide, une étoile compte beaucoup.**"
})
LINE_OVERRIDES["es"].update({
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** es una aplicación open source de investigación de outliers de YouTube. Clasifica vídeos públicos por lift relativo al canal, momentum, participación, actualidad y apalancamiento de audiencia, y convierte las señales más fuertes en briefs de investigación que puedes usar antes de escribir un título, empaquetar un vídeo o estudiar un nicho. **El modo demo funciona sin clave. Los escaneos en vivo usan tu propia clave de YouTube Data API o una clave de servidor. Licencia MIT.**",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "Las visualizaciones son la parte más débil de la señal. Outlyr combina las pruebas que distinguen un breakout repetible de un upload afortunado:",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **Enriquecimiento guiado por señales** | Las baselines profundas priorizan el lift prometedor de canales pequeños en lugar de gastar cuota en el alcance bruto del canal |",
    "MIT. See [LICENSE](LICENSE).": "MIT. Consulta [LICENSE](LICENSE)."
})
LINE_OVERRIDES["de"].update({
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** ist eine Open-Source-Anwendung für YouTube-Outlier-Recherche. Sie rankt öffentliche Videos nach kanalrelativem Lift, Momentum, Engagement, Aktualität und Audience Leverage und verwandelt die stärksten Signale in Research Briefs, die Sie verwenden können, bevor Sie einen Titel schreiben, ein Video paketieren oder eine Nische untersuchen. **Der Demo-Modus funktioniert ohne Schlüssel. Live-Scans verwenden Ihren eigenen YouTube-Data-API-Schlüssel oder einen Server-Schlüssel. MIT-lizenziert.**",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "Aufrufe sind der schwächste Teil des Signals. Outlyr kombiniert die Belege, die einen wiederholbaren Breakout von einem glücklichen Upload unterscheiden:",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **Signalgesteuerte Anreicherung** | Tiefe Baselines priorisieren vielversprechenden Lift kleiner Kanäle, statt Quote für reine Kanalreichweite zu verschwenden |",
    "MIT. See [LICENSE](LICENSE).": "MIT. Siehe [LICENSE](LICENSE)."
})
LINE_OVERRIDES["ru"].update({
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** представляет собой open-source приложение для исследования аутлаеров YouTube. Оно ранжирует публичные видео по относительному лифту канала, импульсу, вовлечению, свежести и рычагу аудитории, а затем превращает самые сильные сигналы в исследовательские брифы, которые можно использовать перед написанием заголовка, упаковкой видео или изучением ниши. **Демо-режим работает без ключа. Живые сканирования используют ваш собственный ключ YouTube Data API или серверный ключ. Лицензия MIT.**",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "Сами по себе просмотры, самая слабая часть сигнала. Outlyr объединяет доказательства, которые отличают воспроизводимый прорыв от удачной загрузки:",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **Обогащение с учетом сигналов** | Глубокие бейзлайны сначала усиливают перспективный лифт маленьких каналов, а не расходуют квоту на простой охват канала |",
    "MIT. See [LICENSE](LICENSE).": "MIT. См. [LICENSE](LICENSE)."
})
LINE_OVERRIDES["ja"].update({
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** はオープンソースの YouTube アウトライアーリサーチアプリです。公開動画をチャンネル相対リフト、モメンタム、エンゲージメント、新しさ、オーディエンスレバレッジでランク付けし、最も強いシグナルを、タイトルを書く前、動画をパッケージする前、ニッチを調べる前に使えるリサーチブリーフへ変換します。 **デモモードはキーなしで動作します。ライブスキャンでは自分の YouTube Data API キーまたはサーバーキーを使用します。 MIT ライセンスです。**",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "ビューはシグナルの中で最も弱い部分です。Outlyr は、再現性のあるブレイクアウトと運だけの動画を区別する証拠を組み合わせます。",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **シグナル対応エンリッチメント** | 詳細なベースラインは、生のチャンネルリーチにクォータを無駄遣いするのではなく、有望な小規模チャンネルのリフトを優先します |",
    "MIT. See [LICENSE](LICENSE).": "MIT. [LICENSE](LICENSE) を参照してください。"
})
LINE_OVERRIDES["pt-BR"].update({
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** é um aplicativo open source de pesquisa de outliers do YouTube. Ele classifica vídeos públicos por lift relativo ao canal, momentum, engajamento, recência e alavancagem de audiência, e transforma os sinais mais fortes em briefs de pesquisa que você pode usar antes de escrever um título, empacotar um vídeo ou estudar um nicho. **O modo demo funciona sem chave. As varreduras ao vivo usam sua própria chave da YouTube Data API ou uma chave de servidor. Licenciado sob MIT.**",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "As visualizações são a parte mais fraca do sinal. Outlyr combina as evidências que distinguem um breakout repetível de um upload sortudo:",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **Enriquecimento orientado por sinais** | Baselines profundas priorizam o lift promissor de canais pequenos em vez de desperdiçar cota com o alcance bruto do canal |",
    "MIT. See [LICENSE](LICENSE).": "MIT. Consulte [LICENSE](LICENSE)."
})
LINE_OVERRIDES["zh-CN"].update({
    "**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**": "**Outlyr** 是一个开源的 YouTube 离群视频研究应用。它按频道相对提升、势头、参与度、新近度和受众杠杆对公开视频进行排名，并将最强信号转化为研究简报，帮助你在撰写标题、包装视频或研究细分领域之前做出判断。 **演示模式无需密钥。实时扫描使用你自己的 YouTube Data API 密钥或服务器密钥。采用 MIT 许可证。**",
    "Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:": "观看次数只是信号中最弱的一部分。Outlyr 将能够区分可复制突破和幸运上传的证据组合在一起：",
    "| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |": "| **信号感知增强** | 深度基线优先处理有潜力的小频道提升，而不是把配额浪费在原始频道覆盖范围上 |",
    "MIT. See [LICENSE](LICENSE).": "MIT。请参阅 [LICENSE](LICENSE)。"
})

INLINE_CODE_RE = re.compile(r"`[^`]*`")
MD_LINK_DEST_RE = re.compile(r"(\[[^\]]*\]\()([^)\s]+)(\))")
URL_RE = re.compile(r"https?://[^\s)]+")
PREFIX_RE = re.compile(r"^((?:#{1,6}\s+|>\s*|[-*]\s+|\d+\.\s+)?)(.*?)(\s*)$")
TABLE_SEPARATOR_RE = re.compile(r"^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$")


def protect(text: str) -> tuple[str, list[str]]:
    values: list[str] = []

    def replace(match: re.Match[str]) -> str:
        values.append(match.group(0))
        return f"__MD{len(values) - 1}__"

    def replace_destination(match: re.Match[str]) -> str:
        values.append(match.group(2))
        return match.group(1) + f"__MD{len(values) - 1}__" + match.group(3)

    text = MD_LINK_DEST_RE.sub(replace_destination, text)
    text = INLINE_CODE_RE.sub(replace, text)
    text = URL_RE.sub(replace, text)
    text = BRAND_RE.sub(replace, text)
    return text, values


def restore(text: str, values: list[str]) -> str | None:
    for index, original in enumerate(values):
        token = f"__MD{index}__"
        if token not in text:
            return None
        text = text.replace(token, original)
    if re.search(r"__MD\d+__", text):
        return None
    return text


def repair_markdown_links(text: str) -> str:
    text = re.sub(r"\]\s+\(", "](", text)
    text = re.sub(r"\]\s*（([^（）]+)）", r"](\1)", text)
    return text


def link_targets(text: str) -> list[str]:
    return re.findall(r"\[[^\]]*\]\(([^)]+)\)", text)


def translate_batch(texts: list[str], target: str) -> list[str] | None:
    joined = "\n".join(texts)
    query = urllib.parse.urlencode({
        "client": "gtx",
        "sl": "en",
        "tl": target,
        "dt": "t",
        "q": joined,
    })
    url = f"https://translate.googleapis.com/translate_a/single?{query}"
    try:
        with urllib.request.urlopen(url, timeout=25) as response:
            payload = json.loads(response.read())
        translated = "".join(part[0] for part in payload[0] if part and part[0])
        lines = translated.splitlines()
        if len(lines) == len(texts):
            return [line.strip() for line in lines]
    except Exception:
        return None
    return None


def translate_text(text: str, target: str) -> str:
    result = translate_batch([text], target)
    return result[0] if result else text


def structural(line: str, in_code: bool) -> bool:
    stripped = line.strip()
    if in_code or not stripped:
        return True
    if stripped.startswith("```"):
        return True
    if stripped.startswith(("<div", "</div", "<img", "<details", "</details", "<summary", "</summary", "<sub")):
        return True
    if stripped.startswith(("[![", "![", "|---", "| ---")) or TABLE_SEPARATOR_RE.match(stripped):
        return True
    if "README.fr.md" in stripped and "README.zh-CN.md" in stripped:
        return True
    if re.search(r"\[README(?:\.[a-zA-Z-]+)?\.md\]\(", stripped):
        return True
    return False


def prepare(line: str) -> tuple[str, str, str, list[str]] | None:
    match = PREFIX_RE.match(line)
    if not match:
        return None
    prefix, core, suffix = match.groups()
    if not core.strip():
        return None
    protected, values = protect(core)
    return prefix, core, protected, suffix, values


def translate_lines(lines: list[str], target: str) -> list[str]:
    output = list(lines)
    pending: list[tuple[int, str, str, str, list[str]]] = []
    in_code = False
    for index, line in enumerate(lines):
        if line.strip().startswith("```"):
            in_code = not in_code
            continue
        if line in LINE_OVERRIDES.get(target, {}):
            output[index] = LINE_OVERRIDES[target][line]
            continue
        if structural(line, in_code):
            continue
        if line == "## English":
            output[index] = f"## {LANGS[target]}"
            continue
        prepared = prepare(line)
        if prepared:
            pending.append((index, *prepared))

    for start in range(0, len(pending), 24):
        chunk = pending[start:start + 24]
        translated = translate_batch([item[3] for item in chunk], target)
        for position, item in enumerate(chunk):
            index, prefix, core, protected, suffix, values = item
            value = translated[position] if translated else translate_text(protected, target)
            restored = restore(value, values)
            if restored is None:
                restored = restore(translate_text(protected, target), values) or protected
            restored = repair_markdown_links(restored)
            source_line = lines[index]
            localized_line = prefix + restored + suffix
            if link_targets(source_line) != link_targets(localized_line):
                restored = core
                localized_line = prefix + restored + suffix
            if source_line.startswith("|") and source_line.endswith("|"):
                while restored.count("|") < source_line.count("|"):
                    restored = restored.rstrip() + " |"
                    localized_line = prefix + restored + suffix
            output[index] = localized_line
        time.sleep(0.2)
    return output


def clean(text: str) -> str:
    return text.replace("\u2014", ",").replace(" ,", ",")


def main() -> None:
    lines = SOURCE.read_text().splitlines()
    for target in LANGS:
        translated = translate_lines(lines, target)
        destination = ROOT / f"README.{target}.md"
        destination.write_text(clean("\n".join(translated)) + "\n")
        print(f"generated {destination.name}")


if __name__ == "__main__":
    main()
