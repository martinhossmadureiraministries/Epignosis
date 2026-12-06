# Epignósis Koiné — Grego Bíblico & Exegese

> **ἐπίγνωσις τῆς ἀληθείας** — Plataforma **local-first** (PWA Web + app Android nativo Capacitor 8) em português (pt-PT) para aprender a ler o Novo Testamento em Grego Koiné: do alfabeto politónico à sintaxe exegética e crítica textual, **100% offline**, sem conta obrigatória e sem Firebase.

[![CI](https://img.shields.io/badge/CI-tsc%20%C2%B7%20eslint%20%C2%B7%2041%20testes%20%C2%B7%20build-4A0D18)](#verificação-e-ci)
[![Android](https://img.shields.io/badge/Android-Capacitor%208%20%C2%B7%20API%2024%E2%80%9336-2E5B3E)](./docs/ANDROID_RELEASE.md)
[![Offline](https://img.shields.io/badge/Dados-100%25%20Local--First-7A5312)](#arquitetura-local-first)
[![License](https://img.shields.io/badge/Código-Apache--2.0-06142E)](./LICENSE)

---

## O que há de novo na v1.0.0

- **Identidade Scriptorium**: paleta pergaminho `#F5EAD2` · bordô `#4A0D18` · ouro `#D4A548` · navy `#06142E`, tipografia offline (Gentium Plus com `greek-ext` politónico, Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono), tema claro/escuro/sistema com contraste AA e alvos de toque ≥ 44–48 px.
- **Remoção total do Firebase** em runtime, testes, scripts e shell Android (ficheiros antigos arquivados apenas para referência histórica em `docs/archive/firebase/`).
- **Base de dados local Dexie v6** com migração transacional para chaves **Strong canónicas** (`G3056`, não lemas ambíguos), fusão de duplicados, deduplicação concorrente de seed e livro-razão de XP (`xpLedger`) idempotente.
- **`react-router` v8** com 5 abas (`Início · Lições · Jogos · Vocabulário · Perfil`), `BrowserRouter` na PWA e `HashRouter` no WebView Android.
- **Shell Android nativo** `ao.martinhossmadureira.epignosiskoine` com SQLite FTS5 imutável (read-only), edge-to-edge, botão Voltar, háptica, TTS nativo (`el-GR` + instalador de voz), notificações locais com verificação de alarme exato, keep-awake, SAF/Documentos para backups e verificador manual de atualizações.

---

## Funcionalidades

### 1. Currículo em 5 Níveis · 12 Módulos · 35 Lições (4 passos por lição)
Rota: `/curso/:nivelId/:moduloId/:licaoId/:passo` (`exposicao → laboratorio → leitura → quiz`). O passo atual fica persistido; **"Continuar lição"** retoma exatamente onde parou.

1. **Nível 1 — Fundamentos de Leitura**: alfabeto uncial/minúsculo, sigma final `ς`, ditongos próprios/impróprios, espíritos, silabação, acentuação, Erasmiano vs Koiné Reconstruída.
2. **Nível 2 — Morfologia Nominal**: artigo, 1ª/2ª/3ª declinações, casos, adjetivos e pronomes com tabelas interativas e treino na grelha.
3. **Nível 3 — Sistema Verbal**: tempos, vozes, modos, verbos contratos, `-μι` e as 6 partes principais com montador morfêmico de `λύω`.
4. **Nível 4 — Sintaxe Exegética**: genitivo subjetivo/objetivo, dativo, regra de Colwell, particípios adverbiais/substantivos, *constructio ad sensum*, aspeto verbal.
5. **Nível 5 — Lexicologia & Crítica Textual**: campos semânticos, *hapax legomena*, *nomina sacra*, 1Tm 3:16, Mc 16:9–20, Jo 7:53–8:11, numeração LXX/TM e introdução a 1 Clemente/Didaquê.

Inclui **Teste de Nivelamento** (`/nivelamento`) com 10 perguntas diagnósticas (2 por nível) que recomenda o ponto de entrada. Aprovação por lição exige **≥ 70%**; **100%** concede bónus único de perfeição.

### 2. Arena de Jogos (8 jogos jogáveis + 15 na rota v1.1–v1.5)
- **Tinta do Escriba** (`tinta`) — 6 gotas de tinta; palavras de João 1, *hapax* e resgate dos seus cartões SM-2 em risco, com ronda bónus de grafia politónica no `<GreekKeyboard />`.
- **Caça-Palavras Morfológico** (`word_search`) — grelha 8×8 por toque início→fim (ou passo a passo em linha reta).
- **Ordem das Palavras SBLGNT** (`word_order`) — reconstrução de cláusulas reais do NT.
- **Memória Bíblica** (`memory`) — pares Forma ↔ Análise Morfológica ou Lema ↔ Glosa.
- **Transliteração Relâmpago** (`blitz`) — física em `requestAnimationFrame` com `transform` direto no DOM (zero re-render a 60 fps), modo Teclado Latino e modo **Toque 4-botões** para telemóvel.
- **Detetive de Raízes** (`roots`) — famílias lexicais Strong sem falsos cognatos.
- **Desafio Diário** (`diario`) — 7 perguntas determinísticas por data local (fonética, morfologia, léxico e sintaxe) + partilha em quadrados 🟨⬛ sem spoilers.
- **Palavra do Dia** (`palavra-do-dia`) — lema diário com áudio, nota exegética, versículo do corpus e revisão SM-2 imediata.

Os erros com código Strong reduzem ligeiramente a facilidade (EF − 0,10, mín. 1,30) e trazem o cartão para revisão. O catálogo completo de expansão (RPG *Guardiões da Koiné*, *Crítico do Códice*, *Cirurgia Verbal*, *Ditado Cego*, etc.) está em `src/games/registry.ts`.

### 3. Leitor Interlinear, Tradução às Cegas & SM-2
- **Interlinear SBLGNT/MorphGNT**: glossas e transliteração alternáveis; toque numa palavra para ouvir, ver lema Strong, análise morfológica real (inclui `RC`, graus comparativo/superlativo, particípios, pronomes), frequência no NT e adicionar ao SM-2. No Android, pesquisa também no **SQLite FTS5 nativo** (incluindo colunas sem diacríticos gregos).
- **Tradução às Cegas**: guardar rascunho **não** revela o gabarito; "Revelar gabarito" é explícito; "Nova tentativa" recomeça com gabarito oculto sem duplicar XP. Importação offline de JSON MorphGNT suportada.
- **SM-2 por Strong**: frente/verso Grego→PT ou PT→Grego, atalhos de teclado (`Espaço`, `1–4`), lapso reaprende em **10 minutos** (em vez de saltar 24 h), filtros por classe gramatical e 5 faixas de frequência no NT.
- **Teclado Politónico `<GreekKeyboard />`**: 7 marcas cumulativas (espírito brando/áspero, agudo/grave/circunflexo, iota subscrito, diérese), normalização **NFC**, unciais e sigma final `ς` automático. Modo estrito por defeito, com opção de letras base em Definições.

### 4. Economia de XP anti-farm
- Lição concluída (1.ª vez): **40 XP** + **20 XP** se 100%; tradução às cegas (1.ª gravação): **15 XP**; nivelamento: **30 XP**.
- Revisões SM-2: **2 XP/revisão** até **120 XP/dia**.
- Jogos: `⌊pontos / 4⌋` se duração ≥ 4 s, máx. **120 XP/jogo/dia** e **300 XP/dia** no total de jogos.
- Desafio Diário: `25 + 5×acertos + 15 (se 7/7)` uma única vez por data local.

---

## Arquitetura Local-First

```text
┌────────────────────────────── UI React 19 + Tailwind v4 (@theme) ─────────────────────────────┐
│  App.tsx (5 abas) · LessonPlayerPage · Games (Registry) · VocabularyPage · SettingsPage       │
└───────────────┬───────────────────────────────────────────┬───────────────────────────────────┘
                │ useProgress (liveQuery)                   │ SettingsContext
                ▼                                           ▼
   ProgressRepository (contrato único)           Preferences nativo / localStorage
   src/repositories/progressRepository.ts
                │
                ▼ (mutável — única fonte de verdade do progresso)
   Dexie v6 (IndexedDB `KoineStudioOfflineDB`)   CapacitorSQLite READ-ONLY (imutável no APK)
   srsCards(&strongs) · lessonProgress ·         epignosis_corpus.db (node:sqlite + FTS5)
   blindTranslations · gameRuns · xpLedger ·     verses · tokens · lexicon · verses_fts
   dailyChallenges · dailyActivity · userStats   (nunca guarda dados do utilizador)
```

- Uma futura sincronização opcional (ex.: Supabase) pode implementar `ProgressRepository` sem alterar os ecrãs — **não está ativa** por decisão do produto.
- Backups versionados (`format: 'epignosis-koine-backup'`, `version: 1`, máx. 25 MB) com validação estrita, **Merge** (preserva melhores notas/cartões mais avançados) e **Replace**, gerando sempre um **snapshot de segurança** pré-importação.

---

## Rotas

| Rota | Ecrã |
| :--- | :--- |
| `/` | Início — hero manuscrito, continuar lição, Palavra do Dia, Desafio Diário, KPIs, série 7 dias, proficiência e medalhas |
| `/licoes` | Currículo completo por nível e módulo |
| `/curso/:nivelId/:moduloId/:licaoId/:passo` | Lição em 4 passos |
| `/nivelamento` | Teste diagnóstico de 10 perguntas |
| `/jogos` e `/jogos/:jogoId` | Catálogo e runner de jogos (HUD, tempo ativo, resultado e XP) |
| `/vocabulario/sm2` · `/vocabulario/lexico` · `/vocabulario/interlinear` | Revisão SM-2, dicionário Strong e leitor |
| `/traducao` | Tradução às cegas |
| `/perfil` · `/definicoes` | Perfil/medalhas e preferências/backup/atualizações |

---

## Desenvolvimento

### Pré-requisitos
- **Node.js ≥ 22.13.0** (recomendado **22.22.0+** LTS) e **npm 10+**.
- Para Android local: **JDK 21** + **Android SDK 36** (ou Android Studio).

```bash
npm ci
npm run dev          # http://localhost:3000
npm run verify       # typecheck + eslint + testes + build PWA
```

### Scripts

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Servidor Vite (porta 3000, `0.0.0.0`) |
| `npm run typecheck` / `npm run lint` | `tsc --noEmit` estrito / ESLint 10 + `react-hooks` 7 |
| `npm test` | 41 testes `node:test` via `tsx` (ortografia, fonética, MorphGNT, SM-2, métricas, jogos, currículo, diário, Dexie v6 e repositório) |
| `npm run build` / `npm run build:native` | Build PWA (com Service Worker) / build WebView nativo (sem SW) |
| `npm run verify` | Pipeline completo de verificação usado no CI |
| `npm run brand:build` | Reconstrói ícones PWA/marca/hero a partir de `docs/brand/` (`sharp`) |
| `npm run corpus:build` | Compila `dist-corpus/epignosis_corpus.db` (`node:sqlite`, FTS5, validação de FKs/integridade) |
| `npm run cap:sync` | Corpus + build nativo + injeção do `.db` em `dist/assets/databases` + `cap sync android` + `native:icons` |
| `npm run assets:generate` | Ícones adaptativos e splash Android (`@capacitor/assets`) |
| `npm run signing:setup` / `npm run signing:secrets` | Gera keystore release fora do Git / publica os 4 GitHub Secrets |

---

## Android & Releases Assinados

Consulte o guia completo em **[`docs/ANDROID_RELEASE.md`](./docs/ANDROID_RELEASE.md)**.

Resumo: após `npm run signing:setup && npm run signing:secrets` na sua máquina, publicar uma tag (`git tag v1.0.0 && git push origin v1.0.0`) executa `.github/workflows/android-release.yml`, que verifica tudo, compila e assina **`arm64-v8a`**, **`armeabi-v7a`**, **`universal`** (APK) + **`AAB`**, valida as assinaturas com `apksigner`/`jarsigner`, gera **`SHA256SUMS.txt`** e publica diretamente no **GitHub Release**.

---

## Licenciamento e Fontes

- Código da aplicação: **Apache-2.0** ([`LICENSE`](./LICENSE)).
- Textos, dados morfológicos, traduções, fontes e marca: ver **[`NOTICE.md`](./NOTICE.md)**.
- **Não** são incluídos NA28/UBS5 nem Rahlfs-Hanhart. NT em SBLGNT (licença SBL/Logos royalty-free com atribuição) + análises MorphGNT + edições em domínio público (WH/TR/Tischendorf/RP, Swete/Van Ess LXX) + Almeida (domínio público); Pais Apostólicos First1KGreek sob CC BY-SA 4.0 quando incluídos.
