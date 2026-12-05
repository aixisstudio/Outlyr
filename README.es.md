<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**Encuentra los vídeos que superan a su canal, no solo los vídeos que parecen grandes.**

Un millón de visualizaciones puede ser normal. Outlyr muestra cuándo un vídeo más pequeño es el verdadero breakout.

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[Abre la aplicación](https://outlyr-three.vercel.app) ·
[Metodología](https://outlyr-three.vercel.app/methodology) ·
[Documentación](https://aixisstudio.github.io/Outlyr/) ·
[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·
[Discusiones](https://github.com/aixisstudio/Outlyr/discussions) ·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## La pregunta que las visualizaciones brutas nunca responden

Todas las herramientas de investigación de YouTube pueden mostrar lo que parece grande. Outlyr pregunta si el vídeo superó a la audiencia que su canal suele arrastrar.

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

Esa diferencia es el producto. Outlyr compara cada vídeo con la línea base del canal y luego explica la evidencia, el riesgo y el mecanismo de empaquetado que puedes adaptar éticamente. **Copia el mecanismo, nunca el vídeo.**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## Español

**Outlyr** es una aplicación open source de investigación de outliers de YouTube. Clasifica vídeos públicos por lift relativo al canal, momentum, participación, actualidad y apalancamiento de audiencia, y convierte las señales más fuertes en briefs de investigación que puedes usar antes de escribir un título, empaquetar un vídeo o estudiar un nicho. **El modo demo funciona sin clave. Los escaneos en vivo usan tu propia clave de YouTube Data API o una clave de servidor. Licencia MIT.**

## Úsalo en 30 segundos

| Modo | Qué hacer |
|---|---|
| **Pruébalo ahora** | Abra [outlyr-three.vercel.app](https://outlyr-three.vercel.app), el escaneo de demostración comienza con ejemplos sintéticos etiquetados |
| **Utilice su propia cuota** | Pegue una clave YouTube Data API v3 en la interfaz, valídela, aplíquela y luego ejecute un escaneo en vivo |
| **Implementación pública** | Configure `YOUTUBE_API_KEY` o `GOOGLE_API_KEY` en Vercel para que los visitantes no necesiten una clave |
| **Ejecutar localmente** | `npm install && npm run dev`, luego abra `http://localhost:3000` |

> **Seguridad de las claves**: las claves del navegador permanecen en el almacenamiento local y se envían únicamente a la ruta API de la aplicación para su validación y análisis. No están escritos en telemetría. Nunca confirme una clave YouTube.

## Las señales de la investigación

Las visualizaciones son la parte más débil de la señal. Outlyr combina las pruebas que distinguen un breakout repetible de un upload afortunado:

| Señal | Lo que te dice |
|---|---|
| **Incremento relativo al canal** | El multiplicador principal: vistas de video divididas por la línea de base mediana del canal. `2x` es significativo, `5x` es fuerte, `10x` es excepcional |
| **Líneas de base exactas** | Cargas recientes segmentadas por Shorts versus formato largo, con muestras comparables en función de la duración cuando existe evidencia suficiente |
| **Transparencia de proxy** | Las estimaciones basadas en suscriptores están visiblemente etiquetadas y limitadas con menor confianza cuando el muestreo profundo de canales no está disponible |
| **Impulso** | Vistas por hora dentro del conjunto de resultados actual, útiles para detectar videos que aún se están agravando |
| **Confianza en la evidencia** | La calidad de referencia, el tamaño de la muestra y la antigüedad del vídeo quedan expuestos en lugar de ocultos detrás de una única puntuación opaca |
| **Radar de patrón** | Temas repetidos y mecanismos de empaquetamiento en videos independientes, evidencia más fuerte que un hit aislado |
| **Matriz de oportunidades** | Brotes comprobados, señales emergentes, pruebas competitivas y videos solo en la lista de seguimiento separados visualmente |
| **Referencias de ruptura similares** | Ejemplos cercanos coincidentes por temas compartidos, mecanismos de títulos, formato, escala de canal y calidad de puntuación |
| **Exportación de resumen de investigación** | Un informe Markdown localizado con evidencia, riesgos, señales de empaque y un plan de adaptación ética |
| **Enriquecimiento guiado por señales** | Las baselines profundas priorizan el lift prometedor de canales pequeños en lugar de gastar cuota en el alcance bruto del canal |

<details>
<summary><b>Todas las funciones</b></summary>

Filtros avanzados para tamaño de canal, multiplicador, visualizaciones, participación, edad, idioma, región, duración y formato · modos de escaneo rápido y profundo · almacenamiento en caché de servidor con cuotas · tarjetas de desglose y tabla de análisis densa · descomposición de puntuación · etiquetas de riesgo y evidencia · guía de adaptación · lista de seguimiento en almacenamiento local · Exportación CSV y JSON · número localizado y formato de fecha relativa · interfaz fluida responsiva · telemetría de producto que prioriza la privacidad · validación guiada de clave API con diagnóstico procesable de Google Cloud

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## Modelo de puntuación transparente

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

Las líneas de base exactas utilizan vistas medianas de cargas comparables. Cuando existen suficientes vídeos de referencia, Outlyr también calcula una puntuación z sólida utilizando la desviación absoluta mediana. La confianza refleja la calidad inicial, el tamaño de la muestra comparable y la antigüedad del vídeo.

Los datos públicos YouTube no pueden exponer la retención, la tasa de clics, las fuentes de tráfico privadas o los ingresos. Outlyr es un sistema de clasificación de investigaciones, no un motor de predicción.

## Privacidad por arquitectura, no por promesa

1. **Sin recopilación de claves**: YouTube claves no se escriben en telemetría ni se confirman en el repositorio
2. **Telemetría basada en el consentimiento**: agregue visitantes, páginas y acciones solo después del consentimiento
3. **Sin registro de consultas confidenciales**: no se recopilan búsquedas sin procesar, títulos de videos, nombres de canales ni contenidos de listas de seguimiento.
4. **Solo geografía aproximada**: país o región solo cuando la plataforma de alojamiento lo proporciona, nunca ubicación precisa
5. **Estado de primer usuario local**: las claves de la lista de seguimiento y del navegador permanecen en el almacenamiento local
6. **Política legible**: los detalles operativos se encuentran en el [wiki de telemetría](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)

## Mapa de documentación

| Médico | Contenido |
|---|---|
| [Metodología](https://outlyr-three.vercel.app/methodology) | Líneas de base, confianza, estadísticas sólidas y límites honestos |
| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | Configuración de clave API, operaciones de telemetría, desarrollo y hoja de ruta |
| [GitHub Páginas](https://aixisstudio.github.io/Outlyr/) | Documentación pública del producto y descripción operativa |
| [Problemas](https://github.com/aixisstudio/Outlyr/issues) | Errores, solicitudes de funciones y experimentos de investigación de clasificación |
| [Discusiones](https://github.com/aixisstudio/Outlyr/discussions) | Ideas, preguntas de investigación de nichos y comentarios sobre productos |

## Internacionalización

La interfaz y el conjunto README están disponibles en los mismos ocho idiomas que Wiretap:

| Código | Idioma | LÉAME |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

La resolución del lenguaje refleja el comportamiento de Wiretap. Primero gana una elección guardada, luego una configuración regional exacta del navegador, luego un mapeo regional en portugués y chino, luego un prefijo de idioma admitido y luego inglés. La preferencia se almacena en la clave `outlyr_lang` específica de Outlyr.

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

La ruta valida el objeto de filtro completo con zod. Devuelve análisis de vídeo clasificados además de metadatos sobre la profundidad del escaneo, líneas de base exactas, uso estimado de cuota, estado de caché y advertencias.

`POST /api/youtube-key` valida una clave con una llamada `videos.list` ligera y devuelve diagnósticos procesables para formato incompleto, claves rechazadas, API deshabilitadas, restricciones, agotamiento de cuotas y fallas de red.

## Desarrollo

Se recomienda Node.js 24.

```bash
npm install
npm run dev
```

Verificación:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

El conjunto de pruebas cubre puntuación, filtrado, agrupación de patrones, coincidencia de videos similares, priorización de líneas de base, resúmenes de investigación, detección de lenguaje, paridad de diccionario e integridad de interpolación. CI ejecuta la cadena de verificación completa en solicitudes push y pull.

## Arquitectura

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

## Operaciones

1. Aplicación de producción Next.js: [Vercel](https://outlyr-three.vercel.app)
2. Telemetría duradera: Upstash Redis a Vercel Marketplace
3. Documentación estática: GitHub Páginas de `docs/`
4. Calidad del repositorio: CI, CodeQL, revisión de dependencias y Dependabot
5. Protección de sucursales: solicitudes de extracción y comprobaciones requeridas en `main`

## Contribuir

Problemas para errores, [Discusiones](https://github.com/aixisstudio/Outlyr/discussions) para ideas. Las solicitudes de extracción de investigación son bienvenidas cuando mejoran la precisión de la línea de base, la calibración de confianza, la extracción de patrones, la calidad de la localización o la orientación de adaptación ética. Mantenga la puntuación transparente y no agregue trucos de interacción con patrones oscuros.

## Licencia

MIT. Consulta [LICENSE](LICENSE).

<div align="center">

**Si Outlyr te ayuda, una estrella significa mucho.**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
