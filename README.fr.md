<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**Trouvez les vidéos qui surpassent leur chaîne, pas seulement celles qui semblent grandes.**

Un million de vues peut être ordinaire. Outlyr montre quand une vidéo plus petite est le vrai breakout.

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[Ouvrir l’application](https://outlyr-three.vercel.app) ·
[Méthodologie](https://outlyr-three.vercel.app/methodology) ·
[Documentation](https://aixisstudio.github.io/Outlyr/) ·
[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·
[Discussions](https://github.com/aixisstudio/Outlyr/discussions) ·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## La question à laquelle les vues brutes ne répondent jamais

Tous les outils de recherche YouTube peuvent montrer ce qui semble gros. Outlyr demande si la vidéo a dépassé l’audience que sa chaîne attire normalement.

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

Cette différence est le produit. Outlyr compare chaque vidéo à la baseline de sa propre chaîne, puis explique les preuves, les risques et le mécanisme de packaging que vous pouvez adapter éthiquement. **Copiez le mécanisme, jamais la vidéo.**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## Français

**Outlyr** est une application open source de recherche d’outliers YouTube. Elle classe les vidéos publiques selon leur lift relatif à la chaîne, leur momentum, leur engagement, leur récence et leur levier d’audience, puis transforme les signaux les plus forts en briefs de recherche utilisables avant d’écrire un titre, de packager une vidéo ou d’étudier une niche. **Le mode démo fonctionne sans clé. Les scans live utilisent votre propre clé YouTube Data API ou une clé serveur. Licence MIT.**

## Utiliser Outlyr en 30 secondes

| Mode | Que faire |
|---|---|
| **Essayer maintenant** | Ouvrez [outlyr-three.vercel.app](https://outlyr-three.vercel.app), le scan démo démarre avec des exemples synthétiques étiquetés |
| **Utiliser votre propre quota** | Collez une clé YouTube Data API v3 dans l’interface, validez-la, appliquez-la, puis lancez un scan live |
| **Déploiement public** | Configurez `YOUTUBE_API_KEY` ou `GOOGLE_API_KEY` dans Vercel pour que les visiteurs n’aient pas besoin de clé |
| **Exécution locale** | `npm install && npm run dev`, puis ouvrez `http://localhost:3000` |

> **Sécurité des clés** : les clés navigateur restent dans le stockage local et sont envoyées uniquement à la route API de l’application pour validation et scans. Elles ne sont jamais écrites dans la télémétrie. Ne committez jamais une clé YouTube.

## Les signaux de recherche

Les vues sont la partie la plus faible du signal. Outlyr combine les preuves qui distinguent un breakout reproductible d’un upload chanceux :

| Signal | Ce qu’il indique |
|---|---|
| **Lift relatif à la chaîne** | Le multiplicateur central : vues de la vidéo divisées par la baseline médiane de la chaîne. `2x` est significatif, `5x` est fort, `10x` est exceptionnel |
| **Baselines exactes** | Uploads récents segmentés entre Shorts et long format, avec des échantillons comparables tenant compte de la durée lorsque suffisamment de preuves existent |
| **Transparence du proxy** | Les estimations basées sur les abonnés sont visiblement étiquetées et plafonnées avec une confiance plus faible lorsque l’échantillonnage profond de la chaîne est indisponible |
| **Momentum** | Vues par heure dans l’ensemble de résultats actuel, utile pour repérer les vidéos qui continuent de composer maintenant |
| **Confiance des preuves** | La qualité de la baseline, la taille de l’échantillon et l’ancienneté de la vidéo sont exposées au lieu d’être cachées derrière un score opaque |
| **Radar de patterns** | Sujets répétés et mécanismes de packaging dans plusieurs vidéos indépendantes, une preuve plus solide qu’un hit isolé |
| **Matrice d’opportunités** | Breakouts prouvés, signaux émergents, preuves compétitives et vidéos réservées à la watchlist séparés visuellement |
| **Références de breakouts similaires** | Exemples proches trouvés par sujets partagés, mécanismes de titre, format, échelle de chaîne et qualité du score |
| **Export du brief de recherche** | Un brief Markdown localisé avec preuves, risques, signaux de packaging et plan d’adaptation éthique |
| **Enrichissement guidé par les signaux** | Les baselines profondes priorisent le lift prometteur des petites chaînes au lieu de gaspiller du quota sur la portée brute des chaînes |

<details>
<summary><b>Toutes les fonctionnalités</b></summary>

Filtres avancés pour la taille du canal, le multiplicateur, les vues, l'engagement, l'âge, la langue, la région, la durée et le format · modes d'analyse rapide et approfondi · mise en cache du serveur soucieuse des quotas · cartes de répartition et tableau d'analyse dense · décomposition des scores · étiquettes de risque et de preuves · conseils d'adaptation · liste de surveillance dans le stockage local · exportation CSV et JSON · formatage localisé des nombres et des dates relatives · interface fluide réactive · télémétrie des produits axée sur la confidentialité · validation guidée des clés API avec diagnostics Google Cloud exploitables

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## Modèle de score transparent

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

Les baselines exactes utilisent les vues médianes d’uploads comparables. Lorsque suffisamment de vidéos de baseline existent, Outlyr calcule aussi un score z robuste avec la déviation absolue médiane. La confiance reflète la qualité de la baseline, la taille de l’échantillon comparable et l’ancienneté de la vidéo.

Les données publiques YouTube ne peuvent pas révéler la rétention, le taux de clic, les sources privées de trafic ou les revenus. Outlyr est un système de classement pour la recherche, pas un moteur de prédiction.

## Confidentialité par architecture, pas par promesse

1. **Aucune collecte de clés** : les clés YouTube ne sont ni écrites dans la télémétrie ni committées dans le dépôt
2. **Télémétrie après consentement** : visiteurs, pages et actions agrégés uniquement après consentement
3. **Aucun journal des requêtes sensibles** : recherches brutes, titres de vidéos, noms de chaînes et contenus de la watchlist ne sont pas collectés
4. **Géographie grossière uniquement** : pays ou région seulement lorsque la plateforme d’hébergement le fournit, jamais de localisation précise
5. **État utilisateur local d’abord** : la watchlist et les clés navigateur restent dans le stockage local
6. **Politique lisible** : les détails opérationnels sont dans le [wiki télémétrie](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)

## Carte de la documentation

| Document | Contenu |
|---|---|
| [Méthodologie](https://outlyr-three.vercel.app/methodology) | Baselines, confiance, statistiques robustes et limites honnêtes |
| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | Configuration de la clé API, opérations de télémétrie, développement et roadmap |
| [GitHub Pages](https://aixisstudio.github.io/Outlyr/) | Documentation produit publique et vue d’ensemble opérationnelle |
| [Issues](https://github.com/aixisstudio/Outlyr/issues) | Bugs, demandes de fonctionnalités et expériences de recherche sur le classement |
| [Discussions](https://github.com/aixisstudio/Outlyr/discussions) | Idées, questions de recherche de niche et retours produit |

## Internationalisation

L’interface et l’ensemble des README sont disponibles dans les mêmes huit langues que Wiretap :

| Code | Langue | README |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

La résolution de langue reproduit le comportement de Wiretap. Un choix enregistré gagne d’abord, puis une locale exacte du navigateur, puis le mapping régional portugais et chinois, puis un préfixe de langue pris en charge, puis l’anglais. La préférence est stockée sous la clé `outlyr_lang`, spécifique à Outlyr.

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

La route valide l’objet de filtre complet avec zod. Elle renvoie les analyses de vidéos classées ainsi que des métadonnées sur la profondeur du scan, les baselines exactes, l’usage estimé du quota, l’état du cache et les avertissements.

`POST /api/youtube-key` valide une clé avec un appel `videos.list` léger et renvoie des diagnostics actionnables pour un format incomplet, une clé rejetée, une API désactivée, des restrictions, un quota épuisé ou une panne réseau.

## Développement

Node.js 24 recommandé.

```bash
npm install
npm run dev
```

Vérification :

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

La suite de tests couvre le scoring, le filtrage, le clustering de patterns, la correspondance de vidéos similaires, la priorisation des baselines, les briefs de recherche, la détection de langue, la parité des dictionnaires et l’intégrité de l’interpolation. La CI exécute toute la chaîne de vérification sur les pushes et les pull requests.

## Architecture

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

## Opérations

1. Application Next.js de production : [Vercel](https://outlyr-three.vercel.app)
2. Télémétrie durable : Upstash Redis via Vercel Marketplace
3. Documentation statique : GitHub Pages depuis `docs/`
4. Qualité du dépôt : CI, CodeQL, dependency review et Dependabot
5. Protection de branche : pull requests et checks requis sur `main`

## Contribuer

Les issues servent aux bugs, les [Discussions](https://github.com/aixisstudio/Outlyr/discussions) aux idées. Les pull requests de recherche sont bienvenues lorsqu’elles améliorent la précision des baselines, la calibration de la confiance, l’extraction de patterns, la qualité de localisation ou les conseils d’adaptation éthique. Gardez le scoring transparent et n’ajoutez pas de hacks d’engagement fondés sur des dark patterns.

## Licence

MIT. Voir [LICENSE](LICENSE).

<div align="center">

**Si Outlyr vous aide, une étoile compte beaucoup.**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
