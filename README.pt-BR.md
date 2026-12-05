<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**Encontre os vídeos que superam o canal, não apenas os vídeos que parecem grandes.**

Um milhão de visualizações pode ser comum. Outlyr mostra quando um vídeo menor é o verdadeiro breakout.

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[Abra o aplicativo](https://outlyr-three.vercel.app) ·
[Metodologia](https://outlyr-three.vercel.app/methodology) ·
[Documentação](https://aixisstudio.github.io/Outlyr/) ·
[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·
[Discussões](https://github.com/aixisstudio/Outlyr/discussions) ·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## A pergunta que as visualizações brutas nunca respondem

Toda ferramenta de pesquisa do YouTube pode mostrar o que parece grande. Outlyr pergunta se o vídeo superou o público que seu canal normalmente carrega.

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

Essa diferença é o produto. Outlyr compara cada vídeo com a linha de base do próprio canal e depois explica as evidências, o risco e o mecanismo de empacotamento que você pode adaptar eticamente. **Copie o mecanismo, nunca o vídeo.**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## Português

**Outlyr** é um aplicativo open source de pesquisa de outliers do YouTube. Ele classifica vídeos públicos por lift relativo ao canal, momentum, engajamento, recência e alavancagem de audiência, e transforma os sinais mais fortes em briefs de pesquisa que você pode usar antes de escrever um título, empacotar um vídeo ou estudar um nicho. **O modo demo funciona sem chave. As varreduras ao vivo usam sua própria chave da YouTube Data API ou uma chave de servidor. Licenciado sob MIT.**

## Use-o em 30 segundos

| Modo | O que fazer |
|---|---|
| **Experimente agora** | Abra [outlyr-three.vercel.app](https://outlyr-three.vercel.app), a verificação de demonstração começa com exemplos sintéticos rotulados |
| **Use sua própria cota** | Cole uma chave YouTube Data API v3 na interface, valide-a, aplique-a e execute uma verificação ao vivo |
| **Implantação pública** | Configure `YOUTUBE_API_KEY` ou `GOOGLE_API_KEY` em Vercel para que os visitantes não precisem de uma chave |
| **Executar localmente** | `npm install && npm run dev` e abra `http://localhost:3000` |

> **Segurança de chaves**: as chaves do navegador permanecem no armazenamento local e são enviadas apenas para a rota da API do aplicativo para validação e varreduras. Eles não são escritos para telemetria. Nunca confirme uma chave YouTube.

## Os sinais de pesquisa

As visualizações são a parte mais fraca do sinal. Outlyr combina as evidências que distinguem um breakout repetível de um upload sortudo:

| Sinal | O que isso diz a você |
|---|---|
| **Aumento relativo ao canal** | O multiplicador principal: visualizações de vídeo divididas pela linha de base mediana do canal. `2x` é significativo, `5x` é forte, `10x` é excepcional |
| **Linhas de base exatas** | Carregamentos recentes segmentados por Shorts versus formato longo, com amostras comparáveis ​​com base na duração quando existem evidências suficientes |
| **Transparência do proxy** | As estimativas baseadas em assinantes são visivelmente rotuladas e limitadas com menor confiança quando a amostragem profunda do canal não está disponível |
| **Momentum** | Visualizações por hora dentro do conjunto de resultados atual, útil para detectar vídeos que ainda estão aumentando agora |
| **Confiança nas evidências** | A qualidade da linha de base, o tamanho da amostra e a idade do vídeo são expostos em vez de ocultos atrás de uma única pontuação opaca |
| **Radar padrão** | Tópicos repetidos e mecanismos de empacotamento em vídeos independentes, evidências mais fortes do que um hit isolado |
| **Matriz de oportunidades** | Breakouts comprovados, sinais emergentes, provas competitivas e vídeos apenas para listas de observação separados visualmente |
| **Referências de breakout semelhantes** | Exemplos próximos correspondentes a tópicos compartilhados, mecanismos de título, formato, escala de canal e qualidade de pontuação |
| **Exportação de resumo de pesquisa** | Um resumo Markdown localizado com evidências, riscos, sinais de embalagem e um plano de adaptação ética |
| **Enriquecimento orientado por sinais** | Baselines profundas priorizam o lift promissor de canais pequenos em vez de desperdiçar cota com o alcance bruto do canal |

<details>
<summary><b>Todas as funcionalidades</b></summary>

Filtros avançados para tamanho do canal, multiplicador, visualizações, envolvimento, idade, idioma, região, duração e formato · modos de verificação rápida e profunda · cache de servidor com cota consciente · cartões de breakout e tabela de análise densa · decomposição de pontuação · rótulos de risco e evidência · orientação de adaptação · lista de observação em armazenamento local · exportação de CSV e JSON · número localizado e formatação de data relativa · interface fluida responsiva · telemetria de produto com privacidade em primeiro lugar · validação guiada de chave de API com diagnósticos acionáveis do Google Cloud

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## Modelo de pontuação transparente

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

As linhas de base exatas usam visualizações medianas de uploads comparáveis. Quando existem vídeos de linha de base suficientes, Outlyr também calcula uma pontuação z robusta usando o desvio absoluto mediano. A confiança reflete a qualidade da linha de base, o tamanho comparável da amostra e a idade do vídeo.

Os dados públicos YouTube não podem expor retenção, taxa de cliques, fontes de tráfego privado ou receita. Outlyr é um sistema de classificação de pesquisa, não um mecanismo de previsão.

## Privacidade por arquitetura, não por promessa

1. **Sem coleta de chaves**: as chaves YouTube não são gravadas na telemetria ou confirmadas no repositório
2. **Telemetria que prioriza o consentimento**: agrega visitantes, páginas e ações somente após consentimento
3. **Sem registro de consultas confidenciais**: pesquisas brutas, títulos de vídeos, nomes de canais e conteúdos de listas de observação não são coletados
4. **Somente geografia aproximada**: país ou região somente quando a plataforma de hospedagem fornece, nunca localização precisa
5. **Estado do usuário local primeiro**: a lista de observação e as chaves do navegador permanecem no armazenamento local
6. **Política legível**: detalhes operacionais estão disponíveis na [wiki de telemetria](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)

## Mapa de documentação

| Documento | Conteúdo |
|---|---|
| [Metodologia](https://outlyr-three.vercel.app/methodology) | Linhas de base, confiança, estatísticas robustas e limites honestos |
| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | Configuração de chave API, operações de telemetria, desenvolvimento e roteiro |
| [GitHub Páginas](https://aixisstudio.github.io/Outlyr/) | Documentação pública do produto e visão geral operacional |
| [Problemas](https://github.com/aixisstudio/Outlyr/issues) | Bugs, solicitações de recursos e experimentos de pesquisa de classificação |
| [Discussões](https://github.com/aixisstudio/Outlyr/discussions) | Ideias, questões de pesquisa de nicho e feedback de produtos |

## Internacionalização

A interface e o conjunto README estão disponíveis nos mesmos oito idiomas que Wiretap:

| Código | Idioma | LEIA-ME |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

A resolução da linguagem reflete o comportamento de Wiretap. Uma escolha salva vence primeiro, depois a localidade exata do navegador, depois o mapeamento regional em português e chinês, depois um prefixo de idioma suportado e, por fim, o inglês. A preferência é armazenada na chave `outlyr_lang` específica de Outlyr.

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

A rota valida o objeto de filtro completo com zod. Ele retorna análises de vídeo classificadas, além de metadados sobre profundidade de varredura, linhas de base exatas, uso estimado de cota, status de cache e avisos.

`POST /api/youtube-key` valida uma chave com uma chamada `videos.list` leve e retorna diagnósticos acionáveis ​​para formato incompleto, chaves rejeitadas, APIs desativadas, restrições, esgotamento de cota e falhas de rede.

## Desenvolvimento

Node.js 24 recomendado.

```bash
npm install
npm run dev
```

Verificação:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

O conjunto de testes abrange pontuação, filtragem, agrupamento de padrões, correspondência de vídeos semelhantes, priorização de linha de base, resumos de pesquisa, detecção de idioma, paridade de dicionário e integridade de interpolação. O CI executa toda a cadeia de verificação em solicitações push e pull.

## Arquitetura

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

## Operações

1. Aplicativo Next.js de produção: [Vercel](https://outlyr-three.vercel.app)
2. Telemetria durável: Upstash Redis por meio do Vercel Marketplace
3. Documentação estática: GitHub Páginas de `docs/`
4. Qualidade do repositório: CI, CodeQL, revisão de dependência e Dependabot
5. Proteção de ramificação: pull requests e verificações necessárias em `main`

## Contribua

Problemas para bugs, [Discussões](https://github.com/aixisstudio/Outlyr/discussions) para ideias. Solicitações de pull de pesquisa são bem-vindas quando melhoram a precisão da linha de base, calibração de confiança, extração de padrões, qualidade de localização ou orientação de adaptação ética. Mantenha a pontuação transparente e não adicione hacks de engajamento de padrão escuro.

## Licença

MIT. Consulte [LICENSE](LICENSE).

<div align="center">

**Se Outlyr ajuda você, uma estrela significa muito.**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
