#!/usr/bin/env python3
"""Generate Outlyr locale dictionaries from the English interface keys.

The script intentionally keeps English keys as stable translation ids. Placeholder
tokens are protected while translations are generated, then restored and validated.
"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
OUT = SRC / "lib" / "i18n" / "locales"
CACHE = ROOT / ".translation-cache.json"
LANGS = ["en", "fr", "es", "de", "ru", "ja", "pt-BR", "zh-CN"]

EXTRA_KEYS = [
    # Formats, topics and packaging signals
    "long", "short", "general", "your niche",
    "AI workflows", "creator growth", "money systems", "productivity", "fitness", "coding", "design", "education",
    "numbered promise", "mistake avoidance", "timeboxed outcome", "comparison tension", "curiosity gap",
    "beginner promise", "authority proof", "negative leverage", "question hook", "money or growth stakes",
    "short form mechanics", "small channel breakout",
    "Channel lift", "Momentum", "Audience leverage",
    # Generated evidence and risk labels
    "{multiplier}x its channel baseline",
    "{multiplier}x baseline, a strong breakout",
    "{multiplier}x baseline, worth studying",
    "small channel signal, low audience carryover",
    "recent upload with active compounding",
    "engagement density above benchmark",
    "statistical outlier by robust z score",
    "baseline estimated from channel size",
    "few comparable uploads in baseline",
    "very recent, velocity can be unstable",
    "small absolute sample of views",
    # Generated adaptation guidance
    "Keep the proven promise structure, then swap the subject for a fresh angle inside {topic}.",
    "Use a specific number, but make the list smaller or sharper than the reference.",
    "Open with the costliest mistake first, then promise the correction sequence.",
    "Keep the time constraint concrete and credible for your audience.",
    "Frame the old method against the new method in the first line and thumbnail.",
    "Withhold the mechanism, not the payoff. The viewer should know what they will gain.",
    "Compress the setup into the first second and design the final beat to loop.",
    "Package the payoff in the title, then structure the opening around one visible proof asset.",
    "food systems", "comparison",
    "Outlyr research brief", "Source", "Performance", "Evidence", "Risks", "Packaging signals", "Adaptation plan",
    "No strong evidence captured", "No major evidence risk flagged",
    "creator systems", "AI automation", "personal finance", "fitness transformation", "saas build in public", "thumbnail design", "learning science",
    # Filter option labels
    "Any language", "Any", "English", "French", "Spanish", "Portuguese", "German", "Italian", "Dutch", "Japanese", "Korean", "Hindi",
    "Global", "United States", "France", "United Kingdom", "Canada", "Germany", "Brazil", "India", "Japan", "Australia",
    "7 days", "30 days", "90 days", "6 months", "12 months", "All time", "{count} days",
    "Tiny <10K", "Small 10K-100K", "Mid 100K-1M", "Large 1M+",
    # API key setup and validation diagnostics
    "Create or select a Google Cloud project",
    "Enable YouTube Data API v3",
    "Create an API key in Credentials",
    "Validation unavailable",
    "The local validation endpoint could not be reached.",
    "Check that the Outlyr server is running, then try again.",
    "Missing key", "Provide a YouTube Data API key to validate.", "Paste the complete key, then run validation again.",
    "Quota exhausted", "The key is recognized, but its YouTube Data API quota is currently exhausted.",
    "Wait for the daily quota reset or use another Google Cloud project. Outlyr caching reduces repeated scan costs.",
    "YouTube API not enabled", "The key exists, but YouTube Data API v3 is not enabled for its Google Cloud project.",
    "Open the API library in Google Cloud, enable YouTube Data API v3, then validate the key again.",
    "Key restriction blocks validation",
    "Google Cloud recognized the key, but its application restrictions block this server-side validation call.",
    "For a server key, remove browser referrer restrictions or add an IP restriction that includes your deployment. Keep the API restriction limited to YouTube Data API v3.",
    "Key rejected", "Google Cloud rejected this API key.",
    "Check for missing characters, confirm the key still exists and verify that it is restricted only as intended.",
    "YouTube validation failed", "Try again in a moment. If the problem persists, inspect the key restrictions and API status in Google Cloud.",
    "Key format incomplete", "This does not look like a complete YouTube Data API key.",
    "Paste the full key without spaces. YouTube API keys are usually long alphanumeric strings with underscores or hyphens.",
    "Key validated", "YouTube Data API v3 accepted this key. The validation used a lightweight videos.list call.",
    "Apply the key to start a live scan. Keep it private and restricted in Google Cloud.",
    "Validation unreachable", "Outlyr could not reach the YouTube validation endpoint.",
    "Check the network connection or deployment egress rules, then try again.",
    # Server warnings and methodology content
    "Demo mode uses synthetic labeled examples. Add a YouTube Data API key for live research.",
    "Demo scoring took longer than expected on this device.",
    "No channel median baseline could be computed in this scan. Scores use cautious subscriber proxies.",
    "Some baselines are estimated. Use deep scan for stronger evidence.",
    "YouTube returned no videos for this query and time window.",
    "Relative lift before raw reach",
    "A million views can be ordinary on a huge channel. Outlyr compares each video with the channel's own median recent uploads, so a breakout on a small channel can rank beside a breakout on a large one.",
    "Momentum catches what is happening now",
    "Views per hour is normalized inside the result set. It never replaces relative lift, it only helps surface videos still compounding while you research them.",
    "Confidence is visible",
    "Exact baselines use comparable uploads. Subscriber proxy baselines are clearly marked and receive lower confidence because public subscriber count is a weaker predictor of expected views.",
    "Patterns beat isolated hits",
    "The radar groups repeated topics, title mechanisms and small channel breakouts. Several independent hits using the same mechanism are stronger evidence than one lucky upload.",
    "Exact baseline",
    "Recent uploads are segmented by format. Shorts are compared with Shorts and long videos with long videos. When enough examples exist, durations within half to double the target length are preferred.",
    "Proxy baseline",
    "When a channel cannot be sampled deeply, expected reach is estimated from subscriber count and format. It is capped at lower confidence and labeled in the interface.",
    "Robust statistics",
    "Median and median absolute deviation resist distortion from previous hits. When enough baseline videos exist, Outlyr also calculates a robust z score.",
    "Honest limits",
    "Public data cannot reveal retention, click through rate, traffic source or revenue. Outlyr is a research ranking system, not a prediction engine.",
]

# Human-reviewed overrides for high visibility product copy.
OVERRIDES = {
    "fr": {
        "Find videos that beat their channel, not just videos that look big.": "Trouvez les vidéos qui surpassent leur chaîne, pas seulement celles qui semblent grandes.",
        "Scan outliers": "Scanner les outliers",
        "Search a niche, topic, format or promise": "Rechercher une niche, un sujet, un format ou une promesse",
        "Breakout board": "Tableau des breakouts",
        "Pattern radar": "Radar de patterns",
        "Data source": "Source de données",
        "Exact baselines only": "Baselines exactes uniquement",
        "Copy the mechanism, not the video": "Copiez le mécanisme, pas la vidéo",
        "Export brief": "Exporter le brief",
        "signal scanner": "scanner de signaux",
        "Apply": "Appliquer",
        "Validate": "Valider",
        "Outlyr score": "Score Outlyr",
        "Outliers in view": "Outliers visibles",
        "Median lift": "Lift médian",
        "Mean confidence": "Confiance moyenne",
        "channel baseline multiple": "multiple de la baseline chaîne",
        "baseline evidence quality": "qualité des preuves de baseline",
        "channel relative research": "recherche relative à la chaîne",
        "confidence aware": "confiance mesurée",
        "Scanning evidence": "Analyse des preuves",
        "proven breakouts": "breakouts prouvés",
        "emerging signals": "signaux émergents",
        "competitive proof": "preuve compétitive",
        "watchlist only": "à surveiller",
        "prime": "prioritaire",
        "emerging": "émergent",
        "competitive": "compétitif",
        "views": "vues",
        "Similar breakout references": "Références de breakout similaires",
        "Shorts + long form": "Shorts + long format",
        "demo mode": "mode démo",
        "live api": "api live",
        "baseline": "baseline",
        "median baseline": "baseline médiane",
        "estimated baseline": "baseline estimée",
        "Multiplier": "Multiplicateur",
        "Velocity": "Vélocité",
        "Engagement": "Engagement",
        "Refresh scan": "Relancer le scan",
        "Outlyr ranks public YouTube videos by relative lift, momentum, engagement and statistical evidence so you can copy the mechanism behind a breakout, never the video itself.": "Outlyr classe les vidéos YouTube publiques selon leur lift relatif, leur momentum, leur engagement et la solidité statistique, afin de copier le mécanisme d’un breakout, jamais la vidéo elle-même.",
        "Use a server key for public deployments, or validate a browser key for personal live scans.": "Utilisez une clé côté serveur pour les déploiements publics, ou validez une clé navigateur pour vos scans live personnels.",
        "Demo mode uses synthetic labeled examples. Add a YouTube Data API key for live research.": "Le mode démo utilise des exemples synthétiques documentés. Ajoutez une clé YouTube Data API pour la recherche live.",
        "creator systems": "systèmes pour créateurs",
        "AI automation": "automatisation IA",
        "personal finance": "finance personnelle",
        "fitness transformation": "transformation physique",
        "saas build in public": "SaaS en public",
        "thumbnail design": "design de miniatures",
        "learning science": "sciences de l’apprentissage",
    },
    "es": {
        "Breakout board": "Panel de breakouts",
        "Pattern radar": "Radar de patrones",
        "Data source": "Fuente de datos",
        "Scan outliers": "Analizar outliers",
        "Fast": "Rápido",
        "Deep": "Profundo",
        "exact": "exactas",
        "Apply": "Aplicar",
        "Validate": "Validar",
        "Outlyr score": "Puntuación Outlyr",
        "Outliers in view": "Outliers visibles",
        "Median lift": "Lift mediano",
        "Mean confidence": "Confianza media",
        "channel baseline multiple": "múltiplo de la baseline del canal",
        "baseline evidence quality": "calidad de evidencia de baseline",
        "channel relative research": "investigación relativa al canal",
        "confidence aware": "confianza medida",
        "Scanning evidence": "Analizando evidencia",
        "proven breakouts": "breakouts probados",
        "competitive proof": "prueba competitiva",
        "watchlist only": "solo vigilancia",
        "prime": "prioritario",
        "views": "visualizaciones",
        "Export brief": "Exportar brief",
        "Similar breakout references": "Referencias de breakout similares",
        "Shorts + long form": "Shorts + formato largo",
        "demo mode": "modo demo",
        "live api": "api en vivo",
        "median baseline": "baseline mediana",
        "estimated baseline": "baseline estimada",
        "Velocity": "Velocidad",
        "Refresh scan": "Actualizar escaneo",
    },
    "de": {
        "Data source": "Datenquelle",
        "Fast": "Schnell",
        "Deep": "Tief",
        "exact": "exakte",
        "Scan outliers": "Outlier scannen",
        "Breakout board": "Breakout-Board",
        "Pattern radar": "Pattern-Radar",
        "Apply": "Anwenden",
        "Validate": "Validieren",
        "Outlyr score": "Outlyr-Score",
        "Outliers in view": "Outlier im Blick",
        "Median lift": "Medianer Lift",
        "Mean confidence": "Mittlere Konfidenz",
        "channel baseline multiple": "Kanal-Baseline-Multiple",
        "baseline evidence quality": "Qualität der Baseline-Evidenz",
        "channel relative research": "kanalrelative Recherche",
        "confidence aware": "konfidenzbewusst",
        "Scanning evidence": "Evidenz wird gescannt",
        "proven breakouts": "bewiesene Breakouts",
        "competitive proof": "Wettbewerbsnachweis",
        "watchlist only": "nur Watchlist",
        "prime": "prioritär",
        "views": "Aufrufe",
        "Export brief": "Brief exportieren",
        "Similar breakout references": "Ähnliche Breakout-Referenzen",
        "Shorts + long form": "Shorts + Langformat",
        "demo mode": "Demo-Modus",
        "live api": "Live-API",
        "median baseline": "Median-Baseline",
        "estimated baseline": "geschätzte Baseline",
        "Velocity": "Velocity",
        "Refresh scan": "Scan aktualisieren",
    },
    "ru": {
        "Breakout board": "Панель прорывов",
        "Pattern radar": "Радар паттернов",
        "Data source": "Источник данных",
        "Fast": "Быстрый",
        "Deep": "Глубокий",
        "exact": "точные",
        "Scan outliers": "Сканировать аутлаеры",
        "Apply": "Применить",
        "Validate": "Проверить",
        "Outlyr score": "Оценка Outlyr",
        "Outliers in view": "Аутлаеры в выборке",
        "Median lift": "Медианный лифт",
        "Mean confidence": "Средняя уверенность",
        "channel baseline multiple": "множитель базы канала",
        "baseline evidence quality": "качество доказательств базы",
        "channel relative research": "исследование относительно канала",
        "confidence aware": "с учетом уверенности",
        "Scanning evidence": "Анализ доказательств",
        "proven breakouts": "подтвержденные прорывы",
        "competitive proof": "конкурентное доказательство",
        "watchlist only": "только наблюдение",
        "prime": "приоритетный",
        "views": "просмотры",
        "Export brief": "Экспортировать бриф",
        "Similar breakout references": "Похожие примеры прорывов",
        "Shorts + long form": "Shorts + длинный формат",
        "demo mode": "демо-режим",
        "live api": "live api",
        "median baseline": "медианная база",
        "estimated baseline": "оценочная база",
        "Velocity": "Скорость",
        "Refresh scan": "Обновить скан",
    },
    "ja": {
        "Breakout board": "ブレイクアウト一覧",
        "Pattern radar": "パターンレーダー",
        "Data source": "データソース",
        "Fast": "高速",
        "Deep": "詳細",
        "exact": "正確",
        "Scan outliers": "アウトライアーをスキャン",
        "Apply": "適用",
        "Validate": "検証",
        "Outlyr score": "Outlyrスコア",
        "Outliers in view": "表示中のアウトライアー",
        "Median lift": "中央値リフト",
        "Mean confidence": "平均信頼度",
        "channel baseline multiple": "チャンネルベースライン倍率",
        "baseline evidence quality": "ベースライン証拠の品質",
        "channel relative research": "チャンネル相対リサーチ",
        "confidence aware": "信頼度対応",
        "Scanning evidence": "証拠を分析中",
        "proven breakouts": "実証済みブレイクアウト",
        "competitive proof": "競争力のある証拠",
        "watchlist only": "監視のみ",
        "prime": "優先",
        "views": "再生回数",
        "Export brief": "ブリーフを書き出す",
        "Similar breakout references": "類似ブレイクアウト参照",
        "Shorts + long form": "ショート + 長尺",
        "demo mode": "デモモード",
        "live api": "ライブAPI",
        "median baseline": "中央値ベースライン",
        "estimated baseline": "推定ベースライン",
        "Velocity": "速度",
        "Refresh scan": "スキャンを更新",
    },
    "pt-BR": {
        "Breakout board": "Painel de breakouts",
        "Pattern radar": "Radar de padrões",
        "Data source": "Fonte de dados",
        "Scan outliers": "Analisar outliers",
        "Fast": "Rápido",
        "Deep": "Profundo",
        "exact": "exatas",
        "Apply": "Aplicar",
        "Validate": "Validar",
        "Outlyr score": "Pontuação Outlyr",
        "Outliers in view": "Outliers visíveis",
        "Median lift": "Lift mediano",
        "Mean confidence": "Confiança média",
        "channel baseline multiple": "múltiplo da baseline do canal",
        "baseline evidence quality": "qualidade da evidência de baseline",
        "channel relative research": "pesquisa relativa ao canal",
        "confidence aware": "confiança medida",
        "Scanning evidence": "Analisando evidências",
        "proven breakouts": "breakouts comprovados",
        "competitive proof": "prova competitiva",
        "watchlist only": "somente observação",
        "prime": "prioritário",
        "views": "visualizações",
        "Export brief": "Exportar brief",
        "Similar breakout references": "Referências de breakout semelhantes",
        "Shorts + long form": "Shorts + formato longo",
        "demo mode": "modo demo",
        "live api": "api ao vivo",
        "median baseline": "baseline mediana",
        "estimated baseline": "baseline estimada",
        "Velocity": "Velocidade",
        "Refresh scan": "Atualizar varredura",
    },
    "zh-CN": {
        "Breakout board": "突破视频面板",
        "Pattern radar": "模式雷达",
        "Data source": "数据来源",
        "Fast": "快速",
        "Deep": "深度",
        "exact": "精确",
        "Scan outliers": "扫描离群视频",
        "Apply": "应用",
        "Validate": "验证",
        "Outlyr score": "Outlyr 分数",
        "Outliers in view": "当前离群视频",
        "Median lift": "中位提升倍数",
        "Mean confidence": "平均置信度",
        "channel baseline multiple": "频道基线倍数",
        "baseline evidence quality": "基线证据质量",
        "channel relative research": "频道相对研究",
        "confidence aware": "置信度感知",
        "Scanning evidence": "正在分析证据",
        "proven breakouts": "已验证的突破",
        "competitive proof": "竞争性证据",
        "watchlist only": "仅观察",
        "prime": "优先",
        "views": "观看次数",
        "Export brief": "导出简报",
        "Similar breakout references": "相似突破参考",
        "Shorts + long form": "短视频 + 长视频",
        "demo mode": "演示模式",
        "live api": "实时 API",
        "median baseline": "中位数基线",
        "estimated baseline": "估算基线",
        "Velocity": "速度",
        "Refresh scan": "刷新扫描",
    },
}

CORE_TERMINOLOGY = {
    "fr": {"Channel lift": "Lift chaîne", "Momentum": "Momentum", "Audience leverage": "Levier d’audience", "Recency": "Récence", "median views": "vues médianes", "sample": "échantillon", "comparable uploads": "uploads comparables", "Watch source": "Voir la source", "Views": "Vues", "Multi": "Mult", "VPH": "VPH", "Engage": "Engagement", "{count} subs": "{count} abonnés", "{count} subscribers": "{count} abonnés", "Short": "Short", "Long": "Long", "Format": "Format", "Open source": "Ouvrir la source", "Micro": "Micro", "Emerging": "Émergentes", "Established": "Établies", "Large": "Grandes"},
    "es": {"Channel lift": "Lift del canal", "Momentum": "Momentum", "Audience leverage": "Apalancamiento de audiencia", "Recency": "Actualidad", "median views": "visualizaciones medianas", "sample": "muestra", "comparable uploads": "uploads comparables", "Watch source": "Ver fuente", "Views": "Visualizaciones", "Multi": "Mult", "VPH": "VPH", "Engage": "Interacción", "{count} subs": "{count} suscriptores", "{count} subscribers": "{count} suscriptores", "Short": "Short", "Long": "Largo", "Format": "Formato", "Open source": "Abrir fuente", "Micro": "Micro", "Emerging": "Emergentes", "Established": "Establecidos", "Large": "Grandes"},
    "de": {"Channel lift": "Kanal-Lift", "Momentum": "Momentum", "Audience leverage": "Audience-Leverage", "Recency": "Aktualität", "median views": "Median-Aufrufe", "sample": "Stichprobe", "comparable uploads": "vergleichbare Uploads", "Watch source": "Quelle ansehen", "Views": "Aufrufe", "Multi": "Multi", "VPH": "VPH", "Engage": "Engagement", "{count} subs": "{count} Abonnenten", "{count} subscribers": "{count} Abonnenten", "Short": "Short", "Long": "Lang", "Format": "Format", "Open source": "Quelle öffnen", "Micro": "Mikro", "Emerging": "Wachsend", "Established": "Etabliert", "Large": "Groß", "Exact baselines only": "Nur exakte Baselines", "Minimum views": "Mindestaufrufe", "median views": "Median-Aufrufe"},
    "ru": {"Channel lift": "Лифт канала", "Momentum": "Импульс", "Audience leverage": "Рычаг аудитории", "Recency": "Свежесть", "median views": "медианные просмотры", "sample": "выборка", "comparable uploads": "сопоставимые загрузки", "Watch source": "Смотреть источник", "Views": "Просмотры", "Multi": "Множитель", "VPH": "VPH", "Engage": "Вовлечение", "{count} subs": "{count} подписчиков", "{count} subscribers": "{count} подписчиков", "Short": "Short", "Long": "Длинное", "Format": "Формат", "Open source": "Открыть источник", "Micro": "Микро", "Emerging": "Растущие", "Established": "Устоявшиеся", "Large": "Крупные"},
    "ja": {"Channel lift": "チャンネルリフト", "Momentum": "モメンタム", "Audience leverage": "オーディエンスレバレッジ", "Recency": "新しさ", "median views": "中央値再生回数", "sample": "サンプル", "comparable uploads": "比較可能なアップロード", "Watch source": "ソースを見る", "Views": "再生回数", "Multi": "倍率", "VPH": "VPH", "Engage": "エンゲージ", "{count} subs": "{count} 登録者", "{count} subscribers": "{count} 登録者", "Short": "ショート", "Long": "長尺", "Format": "形式", "Open source": "ソースを開く", "Micro": "マイクロ", "Emerging": "新興", "Established": "確立", "Large": "大型"},
    "pt-BR": {"Channel lift": "Lift do canal", "Momentum": "Momentum", "Audience leverage": "Alavancagem de audiência", "Recency": "Recência", "median views": "visualizações medianas", "sample": "amostra", "comparable uploads": "uploads comparáveis", "Watch source": "Ver fonte", "Views": "Visualizações", "Multi": "Mult", "VPH": "VPH", "Engage": "Engajamento", "{count} subs": "{count} inscritos", "{count} subscribers": "{count} inscritos", "Short": "Short", "Long": "Longo", "Format": "Formato", "Open source": "Abrir fonte", "Micro": "Micro", "Emerging": "Emergentes", "Established": "Estabelecidos", "Large": "Grandes"},
    "zh-CN": {"Channel lift": "频道提升", "Momentum": "势头", "Audience leverage": "受众杠杆", "Recency": "新近度", "median views": "中位数观看次数", "sample": "样本", "comparable uploads": "可比上传", "Watch source": "查看来源", "Views": "观看次数", "Multi": "倍数", "VPH": "VPH", "Engage": "互动", "{count} subs": "{count} 订阅者", "{count} subscribers": "{count} 订阅者", "Short": "短视频", "Long": "长视频", "Format": "格式", "Open source": "打开来源", "Micro": "微型", "Emerging": "成长中", "Established": "成熟", "Large": "大型"},
}
for language, entries in CORE_TERMINOLOGY.items():
    OVERRIDES.setdefault(language, {}).update(entries)

PLACEHOLDER_RE = re.compile(r"\{(\w+)\}")
KEY_RE = re.compile(r'\bt\("((?:[^"\\]|\\.)*)"(?:\s*,)?')


def extract_static_keys() -> list[str]:
    keys: list[str] = []
    for path in SRC.rglob("*.tsx"):
        text = path.read_text()
        for match in KEY_RE.finditer(text):
            key = match.group(1)
            if key not in keys:
                keys.append(key)
    return keys


def protect(text: str) -> tuple[str, list[str]]:
    names: list[str] = []
    def replace(match: re.Match[str]) -> str:
        names.append(match.group(0))
        return f"__PH{len(names) - 1}__"
    return PLACEHOLDER_RE.sub(replace, text), names


def restore(text: str, names: list[str]) -> str | None:
    restored = text
    for index, original in enumerate(names):
        token = f"__PH{index}__"
        if token not in restored:
            return None
        restored = restored.replace(token, original)
    return re.sub(r"__PH\d+__", "", restored)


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
        with urllib.request.urlopen(url, timeout=20) as response:
            payload = json.loads(response.read())
        translated = "".join(part[0] for part in payload[0] if part and part[0])
        lines = translated.splitlines()
        if len(lines) == len(texts):
            return [line.strip() for line in lines]
    except Exception:
        return None
    return None


def translate_key(key: str, target: str) -> str:
    protected, names = protect(key)
    result = translate_batch([protected], target)
    if result and (restored := restore(result[0], names)):
        return restored
    return key


def load_cache() -> dict[str, dict[str, str]]:
    if CACHE.exists():
        return json.loads(CACHE.read_text())
    return {}


def main() -> None:
    keys = extract_static_keys()
    for key in EXTRA_KEYS:
        if key not in keys:
            keys.append(key)
    keys.sort(key=str.casefold)
    cache = load_cache()
    all_translations: dict[str, dict[str, str]] = {"en": {key: key for key in keys}}

    for lang in LANGS[1:]:
        cache.setdefault(lang, {})
        missing = [key for key in keys if key not in cache[lang]]
        for start in range(0, len(missing), 20):
            chunk = missing[start:start + 20]
            protected_chunk: list[str] = []
            original_names: list[list[str]] = []
            for key in chunk:
                protected, names = protect(key)
                protected_chunk.append(protected)
                original_names.append(names)
            translated = translate_batch(protected_chunk, lang)
            for index, key in enumerate(chunk):
                value = translated[index] if translated else None
                restored = restore(value, original_names[index]) if value else None
                if restored is None:
                    restored = translate_key(key, lang)
                cache[lang][key] = restored
            time.sleep(0.15)
        overrides = OVERRIDES.get(lang, {})
        all_translations[lang] = {
            key: overrides.get(key, cache[lang].get(key, key)).replace("\u2014", ", ")
            for key in keys
        }
        print(f"{lang}: {len(all_translations[lang])} entries")

    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=2, sort_keys=True))
    OUT.mkdir(parents=True, exist_ok=True)
    for lang in LANGS:
        body = json.dumps(all_translations[lang], ensure_ascii=False, indent=2, sort_keys=True)
        filename = OUT / f"{lang}.ts"
        filename.write_text(
            'import type { TranslationDictionary } from "../config";\n\n'
            f"const dictionary: TranslationDictionary = {body};\n\nexport default dictionary;\n"
        )
    print(f"generated {len(keys)} keys for {len(LANGS)} locales")


if __name__ == "__main__":
    main()
