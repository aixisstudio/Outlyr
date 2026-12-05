<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**Finde Videos, die ihren Kanal übertreffen, nicht nur Videos, die groß aussehen.**

Eine Million Aufrufe können gewöhnlich sein. Outlyr zeigt, wann ein kleineres Video der echte Breakout ist.

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[App öffnen](https://outlyr-three.vercel.app) ·
[Methodik](https://outlyr-three.vercel.app/methodology) ·
[Dokumentation](https://aixisstudio.github.io/Outlyr/) ·
[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·
[Diskussionen](https://github.com/aixisstudio/Outlyr/discussions) ·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## Die eine Frage, die rohe Aufrufzahlen nie beantworten

Jedes YouTube-Recherchetool kann zeigen, was groß aussieht. Outlyr fragt, ob das Video das Publikum übertroffen hat, das sein Kanal normalerweise mitbringt.

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

Dieser Unterschied ist das Produkt. Outlyr vergleicht jedes Video mit der eigenen Ausgangslage des Kanals und erläutert dann die Beweise, das Risiko und den Verpackungsmechanismus, den Sie ethisch anpassen können. **Kopieren Sie den Mechanismus, niemals das Video.**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## Deutsch

**Outlyr** ist eine Open-Source-Anwendung für YouTube-Outlier-Recherche. Sie rankt öffentliche Videos nach kanalrelativem Lift, Momentum, Engagement, Aktualität und Audience Leverage und verwandelt die stärksten Signale in Research Briefs, die Sie verwenden können, bevor Sie einen Titel schreiben, ein Video paketieren oder eine Nische untersuchen. **Der Demo-Modus funktioniert ohne Schlüssel. Live-Scans verwenden Ihren eigenen YouTube-Data-API-Schlüssel oder einen Server-Schlüssel. MIT-lizenziert.**

## Verwenden Sie es in 30 Sekunden

| Modus | Was zu tun ist |
|---|---|
| **Jetzt ausprobieren** | Öffnen Sie [outlyr-three.vercel.app](https://outlyr-three.vercel.app), der Demo-Scan beginnt mit beschrifteten synthetischen Beispielen |
| **Verwenden Sie Ihr eigenes Kontingent** | Fügen Sie einen YouTube Data API v3-Schlüssel in die Schnittstelle ein, validieren Sie ihn, wenden Sie ihn an und führen Sie dann einen Live-Scan durch |
| **Öffentliche Bereitstellung** | Konfigurieren Sie `YOUTUBE_API_KEY` oder `GOOGLE_API_KEY` in Vercel, sodass Besucher keinen Schlüssel benötigen |
| **Lokal ausführen** | `npm install && npm run dev`, dann öffnen Sie `http://localhost:3000` |

> **Schlüsselsicherheit**: Browserschlüssel bleiben im lokalen Speicher und werden nur zur Validierung und zum Scannen an die API-Route der Anwendung gesendet. Sie werden nicht in die Telemetrie geschrieben. Übertragen Sie niemals einen YouTube-Schlüssel.

## Die Forschungssignale

Aufrufe sind der schwächste Teil des Signals. Outlyr kombiniert die Belege, die einen wiederholbaren Breakout von einem glücklichen Upload unterscheiden:

| Signal | Was es Ihnen sagt |
|---|---|
| **Kanalrelativer Anstieg** | Der Kernmultiplikator: Videoaufrufe dividiert durch den mittleren Basiswert des Kanals. `2x` ist bedeutungsvoll, `5x` ist stark, `10x` ist außergewöhnlich |
| **Genaue Basislinien** | Aktuelle Uploads, segmentiert nach Shorts im Vergleich zur Langform, mit dauerbezogenen Vergleichsbeispielen, wenn genügend Beweise vorhanden sind |
| **Proxy-Transparenz** | Abonnentbasierte Schätzungen werden sichtbar gekennzeichnet und mit geringerer Zuverlässigkeit begrenzt, wenn kein Deep-Channel-Sampling verfügbar ist |
| **Momentum** | Aufrufe pro Stunde innerhalb des aktuellen Ergebnissatzes, nützlich zum Erkennen von Videos, die jetzt noch zusammenlaufen |
| **Beweissicherheit** | Basisqualität, Stichprobengröße und Videoalter werden offengelegt und nicht hinter einer einzigen undurchsichtigen Bewertung verborgen |
| **Musterradar** | Wiederholte Themen und Verpackungsmechanismen in unabhängigen Videos, stärkere Beweise als ein einzelner Treffer |
| **Chancenmatrix** | Bewährte Ausbrüche, aufkommende Signale, Wettbewerbsnachweise und reine Watchlist-Videos visuell getrennt |
| **Ähnliche Breakout-Referenzen** | Beispiele in der Nähe, abgestimmt auf gemeinsame Themen, Titelmechanismen, Format, Kanalskala und Bewertungsqualität |
| **Forschungskurz-Export** | Ein lokalisiertes Markdown-Briefing mit Beweisen, Risiken, Verpackungssignalen und einem ethischen Anpassungsplan |
| **Signalgesteuerte Anreicherung** | Tiefe Baselines priorisieren vielversprechenden Lift kleiner Kanäle, statt Quote für reine Kanalreichweite zu verschwenden |

<details>
<summary><b>Alle Produktfunktionen</b></summary>

Erweiterte Filter für Kanalgröße, Multiplikator, Ansichten, Engagement, Alter, Sprache, Region, Dauer und Format · schnelle und tiefe Scan-Modi · Quotenbewusstes Server-Caching · Breakout-Karten und dichte Analysetabelle · Score-Zerlegung · Risiko- und Beweisbezeichnungen · Anpassungsanleitung · Beobachtungsliste im lokalen Speicher · CSV- und JSON-Export · lokalisierte Zahlen- und relative Datumsformatierung · reaktionsfähige Fluidschnittstelle · Datenschutzorientierte Produkttelemetrie · geführte API-Schlüsselvalidierung mit umsetzbarer Google Cloud-Diagnose

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## Transparentes Bewertungsmodell

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

Genaue Basislinien verwenden mittlere Aufrufe aus vergleichbaren Uploads. Wenn genügend Basisvideos vorhanden sind, berechnet Outlyr auch einen robusten Z-Score anhand der mittleren absoluten Abweichung. Das Vertrauen spiegelt die Basisqualität, die vergleichbare Stichprobengröße und das Videoalter wider.

Öffentliche YouTube-Daten können keine Aufbewahrung, Klickrate, private Verkehrsquellen oder Einnahmen offenlegen. Outlyr ist ein Forschungsrankingsystem, keine Vorhersagemaschine.

## Privatsphäre durch Architektur, nicht durch Versprechen

1. **Keine Schlüsselsammlung**: YouTube-Schlüssel werden nicht in die Telemetrie geschrieben oder im Repository festgeschrieben
2. **Consent-First-Telemetrie**: Aggregieren Sie Besucher, Seiten und Aktionen nur nach Einwilligung
3. **Keine sensible Abfrageprotokollierung**: Rohsuchen, Videotitel, Kanalnamen und Watchlist-Inhalte werden nicht erfasst
4. **Nur grobe Geografie**: Land oder Region nur, wenn die Hosting-Plattform dies bereitstellt, niemals genauer Standort
5. **Local-First-Benutzerstatus**: Watchlist- und Browserschlüssel bleiben im lokalen Speicher
6. **Lesbare Richtlinie**: Betriebsdetails finden Sie im [Telemetrie-Wiki](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)

## Dokumentationskarte

| Doc | Inhalt |
|---|---|
| [Methodik](https://outlyr-three.vercel.app/methodology) | Ausgangswerte, Vertrauen, belastbare Statistiken und ehrliche Grenzen |
| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | API-Schlüssel-Setup, Telemetrieoperationen, Entwicklung und Roadmap |
| [GitHub Seiten](https://aixisstudio.github.io/Outlyr/) | Öffentliche Produktdokumentation und Betriebsübersicht |
| [Probleme](https://github.com/aixisstudio/Outlyr/issues) | Fehler, Funktionsanfragen und Ranking-Forschungsexperimente |
| [Diskussionen](https://github.com/aixisstudio/Outlyr/discussions) | Ideen, Nischenforschungsfragen und Produktfeedback |

## Internationalisierung

Die Schnittstelle und der README-Satz sind in denselben acht Sprachen wie Wiretap verfügbar:

| Code | Sprache | README |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

Die Sprachauflösung spiegelt das Verhalten von Wiretap wider. Zuerst gewinnt eine gespeicherte Auswahl, dann ein genaues Browsergebietsschema, dann eine portugiesische und chinesische Regionalzuordnung, dann ein unterstütztes Sprachpräfix und dann Englisch. Die Präferenz wird unter dem Outlyr-spezifischen Schlüssel `outlyr_lang` gespeichert.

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

Die Route validiert das komplette Filterobjekt mit zod. Es liefert nach Rang sortierte Videoanalysen sowie Metadaten zur Scantiefe, zu genauen Baselines, zur geschätzten Kontingentnutzung, zum Cache-Status und zu Warnungen.

`POST /api/youtube-key` validiert einen Schlüssel mit einem einfachen `videos.list`-Aufruf und gibt umsetzbare Diagnosen für unvollständiges Format, abgelehnte Schlüssel, deaktivierte APIs, Einschränkungen, Kontingentausschöpfung und Netzwerkfehler zurück.

## Entwicklung

Node.js 24 empfohlen.

```bash
npm install
npm run dev
```

Überprüfung:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

Die Testsuite umfasst Bewertung, Filterung, Muster-Clustering, Matching ähnlicher Videos, Basispriorisierung, Forschungsberichte, Spracherkennung, Wörterbuchparität und Interpolationsintegrität. CI führt die komplette Verifizierungskette für Push- und Pull-Anfragen durch.

## Architektur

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

## Operationen

1. Produktion Next.js-Anwendung: [Vercel](https://outlyr-three.vercel.app)
2. Dauerhafte Telemetrie: Upstash Redis bis Vercel Marketplace
3. Statische Dokumentation: GitHub Seiten von `docs/`
4. Repository-Qualität: CI, CodeQL, Abhängigkeitsüberprüfung und Dependabot
5. Zweigschutz: Pull-Requests und erforderliche Prüfungen für `main`

## Mitmachen

Probleme für Fehler, [Diskussionen](https://github.com/aixisstudio/Outlyr/discussions) für Ideen. Forschungs-Pull-Anfragen sind willkommen, wenn sie die Basisgenauigkeit, die Vertrauenskalibrierung, die Musterextraktion, die Lokalisierungsqualität oder die Anleitung zur ethischen Anpassung verbessern. Halten Sie die Bewertung transparent und fügen Sie keine Dark-Pattern-Engagement-Hacks hinzu.

## Lizenz

MIT. Siehe [LICENSE](LICENSE).

<div align="center">

**Wenn Outlyr Ihnen hilft, bedeutet ein Stern viel.**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
