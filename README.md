# Epignósis Koiné — Grego Bíblico & Exegese

> **ἐπίγνωσις τῆς ἀληθείας** — Aplicação **local-first** (**Android nativo Capacitor 8**, com build web para desenvolvimento/preview) em português (pt-PT) para aprender a ler o Novo Testamento em Grego Koiné: do alfabeto politónico à sintaxe exegética e crítica textual, com estudo local offline e gravações humanas online opcionais, sem conta obrigatória e sem Firebase.

[![CI](https://img.shields.io/badge/CI-tsc%20%C2%B7%20eslint%20%C2%B7%2087%20testes%20%C2%B7%20build-4A0D18)](#desenvolvimento)
[![Android](https://img.shields.io/badge/Android-Capacitor%208%20%C2%B7%20API%2024%E2%80%9336-2E5B3E)](./docs/ANDROID_RELEASE.md)
[![Offline](https://img.shields.io/badge/Dados-100%25%20Local--First-7A5312)](#arquitetura-local-first)
[![License](https://img.shields.io/badge/Código-Apache--2.0-06142E)](./LICENSE)

---

> **Em desenvolvimento para 1.4.0:** a Leitura Contínua inclui um leitor opcional online por capítulo, com gravações de Eddy Lanz servidas pela fonte externa. A autorização foi comunicada pelo responsável do projeto; os termos concretos e os testes em Android permanecem por confirmar. A alternativa offline B1 é experimental e requer verificação de licença antes da distribuição. Consulte [áudio humano](docs/AUDIO_HUMANO_PILOTO.md) e [voz B1](docs/VOICE_B1.md).

**Horizonte de aprendizagem:** leitura autónoma, tradução, exegese e ensino do NT, com extensão planeada à Septuaginta e aos Pais da Igreja. O NT é o único corpus de leitura já integrado; veja [o plano e os limites](docs/HORIZONTE_LEITURA_GREGA.md). Na Leitura Contínua, «Começar leitura sem apoio» permite tentar antes de revelar os apoios. O rascunho é temporário e deve ser copiado antes de sair ou recarregar.

## O que há de novo na v1.3.1 — «Voz sem Falhas Silenciosas» + Plano da Academia

- **Camada A · voz didática 100% offline incluída no APK (`greekG2P.ts` + `offlineGreekVoice.ts`)**: conversão politónica palavra a palavra (NFD, ditongos próprios/impróprios, iota subscrito, diérese, espírito áspero, γ-nasal `γγ/γκ/γξ/γχ`, `αυ/ευ/ηυ` surdos vs. sonoros, silabificação por ataques oclusiva+líquida e contorno de acento agudo/circunflexo) + sintetizador glotal de 3 formantes com oclusivas, aspiradas, fricativas, nasais e líquidas, **sem o antigo corte de 6 palavras**. Na **Erasmiana académica (predefinida)** é sempre esta voz que fala — nunca o `el-GR` de grego moderno; **Koiné séc. I** também fica disponível offline.
- **Camada B · ponte nativa própria `EpignosisVoice` (`EpignosisVoicePlugin.java`)**: aguarda `onInit` (com timeout), verifica `isLanguageAvailable` e o retorno de `setLanguage` (`LANG_MISSING_DATA`/`LANG_NOT_SUPPORTED`), seleciona voz `el*` local (`localService` / sem `notInstalled` / sem rede), atribui áudio a `USAGE_MEDIA`, verifica o retorno síncrono de `speak()`, deteta `onError`, `SPEAK_TIMEOUT` e conclusão instantânea sem `onStart` (`SPEAK_SILENT_DONE`), e distingue vozes locais, de rede e por instalar. `<queries>` Android 11+ para `TTS_SERVICE`, `CHECK_TTS_DATA`, `INSTALL_TTS_DATA` e `TTS_SETTINGS`.
- **Camada C · aviso e instalação verificada (`voicePlan.ts`, `tts.ts`, `VoiceNoticeHost`, `VoiceDiagnosticsPanel`)**: qualquer falha de voz nativa em Koiné/comparação toca imediatamente a Camada A **e** mostra aviso explícito; instalação guiada só confirma abertura real de Activity (`INSTALL_TTS_DATA` → `CHECK_TTS_DATA` → definições TTS → Play Store `com.google.android.tts`), com **re-verificação automática ao regressar à app**. Definições expõem os estados `pronta_offline`, `pronta_online`, `faltam_dados_de_voz`, `motor_sem_grego`, `a_iniciar`, `erro`, motor predefinido, vozes `el*` locais/rede/por instalar, testes de letras, palavra, Jo 1:1a e nativa el-GR, e último erro selecionável + relatório copiável.
- **Rumo do produto**: Arena congelada nos **19 jogos**; plano completo da Academia seminal 100% offline e sem IA em [`docs/ACADEMY_PLAN.md`](docs/ACADEMY_PLAN.md) (GR101–GR605, 8 blocos por lição, leitura contínua precoce, Bancada e Backup v2 a partir da v1.4.0). Na `1.4.0`, **GR102 está completo** (`GR101 · 1.1–1.3` + `GR102 · 1.1–3.4`, **15 lições**); para avaliar a qualidade pedagógica e exegética das lições, siga [`docs/GUIA_TESTE_LICOES.md`](docs/GUIA_TESTE_LICOES.md).

## O que há de novo na v1.3.0 — «Synápsis & Semântica Viva»

- **+2 jogos semânticos sobre o SBLGNT real (19 jogáveis no total; restam 4 até v1.5)**:
  - **Campos Semânticos 4×4 — Synápsis** (`c2`): 16 lemas em 4 campos lexicais com armadilhas de sinonímia parcial (`καιρός/χρόνος`, `ἔλεος/οἰκτιρμός/σπλάγχνον`, `δύναμις/ἐξουσία/ἰσχύς/κράτος`), deteção «falta 1», gotas de tinta, pistas com custo e **nota exegética + TTS** ao fechar cada campo (12 campos validados contra `strongsIndex`).
  - **Radar Semântico** (`c4`): 22 passagens reais verificadas no SBLGNT sobre 9 lemas polissémicos (`σάρξ`, `κόσμος`, `πνεῦμα`, `ψυχή`, `πίστις`, `λόγος`, `παράκλητος`, `σῴζω`, `κρίνω`) — alvo realçado no versículo (incluindo 2.ª ocorrência), pista contextual, 3 sentidos plausíveis e round-robin que nunca repete o mesmo lema em rondas seguidas.
- **+4 lições N2/N3 para as lacunas mais detetadas nos jogos (41 lições · 14 módulos)**: **`2.8`** *Regência das Preposições* (`διά` + gen./acus., `εἰς` vs. `ἐν`, `ἐκ`, `πρός`, `ὑπό`), **`2.9`** *Pronomes em Contexto* (`αὐτός` pessoal/intensivo/idêntico, relativo, reflexivo `ἑαυτοῦ` vs. recíproco `ἀλλήλων`, `τίς`/`τις`), **`3.8`** *Morfologia do Particípio* (`-ων` vs. 2.º aoristo oxítono `-ών`, `καταβαῖνον`, `-σας`, perfeito `-κώς`, perifrástico) e **`3.9`** *Modos Não-Indicativos* (subjuntivo `ω/η`, imperativo presente vs. aoristo, optativo `μὴ γένοιτο`, infinitivo articular).
- **Ciclo fechado Jogo → Lição → Jogo**: os CTAs pós-partida e as lições ligadas transportam `?fromGame=<id>`; a lição mostra banner de origem, preserva o parâmetro entre os 4 passos e, após quiz aprovado (≥70%), apresenta CTA primário **«Voltar a {jogo}»** para aplicar a regra com os erros anteriores priorizados no rematch.
- **Kit partilhado de jogos (`GameUi.tsx`) em todos os 19 jogos**: `GameHud` uniforme com animação de pontos e sequência, `GameOptionButton` (≥52 px, escala grega das Definições respeitada), `GameFeedback` com TTS da forma correta, atalhos de desktop (`1–9`/`A–I`, `Enter`, `R` no ditado, letras gregas físicas na Tinta), rematch com foco nos erros da partida anterior (`sessionStorage`), revisão dos erros no pós-jogo e explicação explícita quando XP = 0 (anti-automação <4 s ou teto diário).
- **Correções de UX e lógica detetadas em auditoria visual (19/19 jogos)**: cabeçalho compacto com «Como jogar / Lições» expansível (tabuleiro acima da dobra em 390×844); `blitz` abre em modo **Toque 4-botões** em ecrãs táteis e corrige o desfasamento entre os botões e o item mais baixo (agora marcado `ALVO`, máx. 2 itens); `tinta` troca a ilustração alta por tinteiro horizontal, deduplica erros por palavra e só revela diacríticos depois do bónus politónico; `c1` (Léxis) usa teclado compacto com teclas coloridas e sem barra de acentos; `a3` corrige o corte do realce em `ᾳ` e renderiza `(ᾳ, ῃ, ῳ)` em Gentium Plus; `a4`/`diario`/lições usam `GreekRichText` em frases mistas; botões «Próximo» mortos antes de responder foram removidos.

### Da v1.2.0 — «Bancada Exegética»

- **Entrada imediata na sua fase (N1–N5)**: o `PhaseJumpCard` em Lições e Nivelamento permite entrar diretamente em qualquer nível (incluindo N4 *Sintaxe & Exegese* e N5 *Crítica Textual*) sem moer o alfabeto. Usa `savePlacement(level)`: bónus único de 30 XP (`placement:first`), nenhuma lição é auto-concluída e «Continuar lição» (`getContinueLocation`) respeita a fase escolhida. Adicionadas as lições **`4.8`** (*Análise de Períodos Longos: Ef 1:3–14 e Fp 2:5–11*) e **`5.8`** (*Do Grego à Pátria do Texto: Crítica Textual na Prática*) — **37 lições** no total.
- **Bancada Exegética redesenhada (leitura contínua + realce sintático)**: leitura contínua de capítulo inteiro (`Cap.` / `Vers.`), modos `Texto` (grego limpo com realce) / `Glossas` / `Puro`, realce por **Verbos** (indicativo vs subjuntivo/imperativo/optativo vs particípio vs infinitivo), **Casos**, **Particípios** e **Discurso** derivados da análise MorphGNT, `GreekRichText` para marcação `**grego**` nas lições e inspetor `WordStudyPanel` com toque na palavra, TTS e adição ao SM-2.
- **+3 jogos jogáveis (17 no total)**: *Ouvido do Escriba* (`a2`, ditado auditivo SBLGNT com TTS oculto até revelar), *Cirurgia Verbal* (`b1`, transformação morfológica: aumento, reduplicação, 2.º aoristo, `-θην` passivo e futuro deponente) e *Arquiteto de Paradigmas* (`b3`, reconstrução de células em 1.ª/2.ª/3.ª declinações reais do NT). Restam 6 na roadmap até v1.5.
- **Jogos ligados às lições com remediação adaptativa (`lessonRemediation`)**: todos os 17 jogos jogáveis (+6 do roteiro) exibem as **lições ligadas**; cada erro é classificado por competência (`StudyTopic` explícito + análise do rótulo morfológico) e gera sugestões personalizadas **no fim da partida**, na **Arena**, no **Curso** e no **Início**. Respeita o progresso: sugere primeiro a base por estudar, depois o aprofundamento e, se já concluiu toda a cadeia, a revisão da lição com pior quiz. O Desafio Diário também alimenta o diagnóstico sem migração de schema.
- **UI/UX profissional de alto nível**: superfícies elevadas (`surface-card`), cabeçalhos com `Pill onDark`, barra sticky de progresso na lição que avança também os pontos da exposição, ficha móvel (`Sheet`) do léxico sem emojis partidos, tabelas de paradigmas responsivas sem corte em 360 px, controlo `Escala de leitura grega` (100–130%) nas Definições com pré-visualização ao vivo, e tema escuro Navy revisto.

### Da v1.1.0

- **Novo Testamento Grego COMPLETO (SBLGNT + MorphGNT)**: **27 livros · 7.927 versículos · 137.554 tokens morfológicos · 5.332 códigos Strong**, importados de fontes upstream pinadas por commit (`npm run corpus:import`) com reconciliação Strong clássica/estendida via TAGNT. As 26 omissões do SBLGNT face ao TR (ex.: Jo 7:53–8:11, Mc 9:44) são sinalizadas no leitor e saltadas na navegação versículo a versículo.
- **SQLite v2 imutável + FTS5 completo** (`26 MB` raw · `~7,9 MiB` comprimido no APK): tokens normalizados por chave estrangeira (`morph_code`), índice `verses_fts` com grego original e coluna `greek_unaccented` (pesquisa sem acentos/espíritos), `has_sigla` em 4.475 versículos e metadados verificados por `manifest.json` (SHA-256).
- **Léxico Grego–Português expandido para 5.332 lemas** (Dexie v7): **546 lemas curados em português** com frequência real no NT (91 base + todos os lemas com ≥ 26 ocorrências) e **4.786 lemas** com definição Strong/Dodson (domínio público, sinalizada na UI) até concluir a curadoria. Dicionário Strong com 3 vistas (`Curado em PT` · `NT completo` · `No meu baralho`), filtros combináveis, pesquisa com debounce e lista de ocorrências reais no NT; qualquer Strong pode ser adicionado manualmente ao SM-2 (novos cartões curados entram 10/sessão).
- **Leitor Interlinear e Tradução às Cegas em todo o NT**: qualquer um dos 27 livros pode ser lido palavra a palavra (glossa, lema Strong, análise morfológica, áudio `el-GR` e botão `+` SM-2) e traduzido às cegas com guardar no caderno sob procura (lazy-load do corpus; nunca despeja 7.927 versículos no IndexedDB).
- **Arena com 14 jogos jogáveis** (+6 novos sobre dados reais do NT): *Circuito das 24 Letras & Unciais* (inclui *scriptio continua*), *Trilha dos Ditongos* (próprios/impróprios com iota subscrito e diérese), *Falsos Amigos Grego–Português*, *Léxis* (Wordle grego politónico com diacríticos), *Intruso Morfológico* (validado contra o corpus completo) e *Restaurador de Manuscritos* (lacunas reais com distratares morfológicos).
- **Foco nativo Android + arranque sem corrida**: `vite-plugin-pwa`/Service Worker removidos da distribuição (o WebView Android serve tudo localmente; o build web mantém-se para desenvolvimento/testes DOM). O `ProgressProvider` conclui o seed/migração Dexie **antes** de subscrever o `liveQuery` read-only, eliminando erros de `Readwrite transaction in liveQuery context` no arranque a frio.

### Base da v1.0.x
- Identidade *Scriptorium* (`#F5EAD2` · `#4A0D18` · `#D4A548` · `#06142E`), fontes offline (Gentium Plus politónico, Cormorant Garamond, Plus Jakarta Sans), tema claro/escuro/sistema AA e alvos ≥ 44–48 px.
- Zero Firebase em runtime; `react-router` v8 (`HashRouter` nativo); shell Android `ao.martinhossmadureira.epignosiskoine` com edge-to-edge, botão Voltar, háptica, TTS nativo, notificações locais, SAF/Documentos para backups e verificador manual de atualizações.

---

## Funcionalidades

### 1. Currículo em 5 Níveis · 14 Módulos · 41 Lições (4 passos por lição)
Rota: `/curso/:nivelId/:moduloId/:licaoId/:passo` (`exposicao → laboratorio → leitura → quiz`). O passo atual fica persistido; **"Continuar lição"** retoma exatamente onde parou.

1. **Nível 1 — Fundamentos de Leitura**: alfabeto uncial/minúsculo, sigma final `ς`, ditongos próprios/impróprios, espíritos, silabação, acentuação, Erasmiano vs Koiné Reconstruída.
2. **Nível 2 — Morfologia Nominal**: artigo, 1ª/2ª/3ª declinações, casos, adjetivos e pronomes com tabelas interativas e treino na grelha.
3. **Nível 3 — Sistema Verbal**: tempos, vozes, modos, verbos contratos, `-μι` e as 6 partes principais com montador morfêmico de `λύω`.
4. **Nível 4 — Sintaxe Exegética**: genitivo subjetivo/objetivo, dativo, regra de Colwell, particípios adverbiais/substantivos, *constructio ad sensum*, aspeto verbal.
5. **Nível 5 — Lexicologia & Crítica Textual**: campos semânticos, *hapax legomena*, *nomina sacra*, 1Tm 3:16, Mc 16:9–20, Jo 7:53–8:11, numeração LXX/TM e introdução a 1 Clemente/Didaquê.

Inclui **Teste de Nivelamento** (`/nivelamento`) com 10 perguntas diagnósticas (2 por nível) e **salto direto de fase N1–N5** (`PhaseJumpCard`). Aprovação por lição exige **≥ 70%**; **100%** concede bónus único de perfeição.

### 2. Arena de Jogos (19 jogos jogáveis — congelada em 19 desde a v1.3.1)

**Os 2 novos da v1.3.0:**
- **Campos Semânticos 4×4 (Synápsis)** (`c2`) — 16 lemas do NT em 4 campos semânticos com sinonímia parcial e notas exegéticas ao ligar.
- **Radar Semântico** (`c4`) — sentido contextual exato de 9 lemas polissémicos em 22 passagens reais do SBLGNT.

**Os 3 novos da v1.2.0:**
- **Ouvido do Escriba** (`a2`) — ditado auditivo de cláusulas SBLGNT: ouça (`el-GR`) antes de ver o grego e escolha a forma exata.
- **Cirurgia Verbal** (`b1`) — transforme a forma-base no tempo/voz/modo/pessoa exigidos (aumento temporal/silábico, reduplicação, 2.º aoristo, aoristo passivo `-θην`, futuro deponente).
- **Arquiteto de Paradigmas** (`b3`) — reconstrua a célula em falta em paradigmas reais (`λόγος`, `ἔργον`, `τιμή`, `γραφή`, `ἀλήθεια`, `νεανίας`, `σῶμα`, `σάρξ`, `πόλις`, `βασιλεύς`).

**Da v1.1.0 (corpus NT real):**

**Os 6 novos da v1.1.0 (corpus NT real):**
- **Circuito das 24 Letras & Unciais** (`uncial_circuit`) — pares uncial ↔ minúscula + rondas de *scriptio continua* (separar palavras de versículos reais sem espaços).
- **Trilha dos Ditongos** (`diphthong_trail`) — identificação de ditongos próprios/impróprios (`αι, ει, οι, αυ, ευ, ου, ηυ, υι, ᾳ, ῃ, ῳ`), preservando iota subscrito e diérese na divisão silábica.
- **Falsos Amigos Grego–Português** (`false_friends`) — contrastes semânticos reais (ex.: `καιρός` ≠ cair, `πειρασμός` ≠ apenas pecado).
- **Léxis — Palavra Grega do Dia** (`lexis`) — dedução de lemas gregos de 4–6 letras em NFC com avaliação em 2 passagens (exatos consomem inventário antes das letras presentes).
- **Intruso Morfológico** (`intruder`) — 4 formas gregas partilham traço morfológico real (tempo/modo/caso/número/pessoa) e uma é intrusa; validado contra os 137.554 tokens do NT.
- **Restaurador de Manuscritos** (`manuscript_restorer`) — preencher lacunas em cláusulas reais SBLGNT escolhendo entre 4 formas gregas morfologicamente plausíveis.

**Clássicos (v1.0.x):**
- **Tinta do Escriba** (`tinta`) — 6 gotas de tinta; palavras de João 1, *hapax* e resgate dos seus cartões SM-2 em risco, com ronda bónus de grafia politónica no `<GreekKeyboard />`.
- **Caça-Palavras Morfológico** (`word_search`) — grelha 8×8 por toque início→fim (ou passo a passo em linha reta).
- **Ordem das Palavras SBLGNT** (`word_order`) — reconstrução de cláusulas reais do NT.
- **Memória Bíblica** (`memory`) — pares Forma ↔ Análise Morfológica ou Lema ↔ Glosa.
- **Transliteração Relâmpago** (`blitz`) — física em `requestAnimationFrame` com `transform` direto no DOM (zero re-render a 60 fps), modo Teclado Latino e modo **Toque 4-botões** para telemóvel.
- **Detetive de Raízes** (`roots`) — famílias lexicais Strong sem falsos cognatos.
- **Desafio Diário** (`diario`) — 7 perguntas determinísticas por data local (fonética, morfologia, léxico e sintaxe) + partilha em quadrados 🟨⬛ sem spoilers.
- **Palavra do Dia** (`palavra-do-dia`) — lema diário com áudio, nota exegética, versículo do corpus e revisão SM-2 imediata.

Os erros com código Strong reduzem ligeiramente a facilidade (EF − 0,10, mín. 1,30) e trazem o cartão para revisão. O catálogo completo de expansão (RPG *Guardiões da Koiné*, *Crítico do Códice*, *Cirurgia Verbal*, *Ditado Cego*, etc.) está em `src/games/registry.ts`.

### 3. Leitor Interlinear, Tradução às Cegas, Dicionário Strong & SM-2
- **Interlinear SBLGNT/MorphGNT (27 livros completos)**: glossas e transliteração alternáveis; toque numa palavra para ouvir, ver lema Strong, análise morfológica real (inclui `RC`, graus comparativo/superlativo, particípios, pronomes), frequência no NT e adicionar ao SM-2 (`+`). No Android, pesquisa diretamente no **SQLite FTS5 nativo** (com ou sem diacríticos gregos).
- **Dicionário Strong (`Vocabulário → Dicionário Strong`)**: 5.332 lemas com frequência real no NT, vistas `Curado em PT (546)` / `NT completo (5.332)` / `No meu baralho`, filtros por classe e faixa de frequência, ocorrências reais com salto para o leitor e botão **Adicionar ao SM-2**.
- **Tradução às Cegas em qualquer livro do NT**: guardar rascunho **não** revela o gabarito; "Revelar gabarito" é explícito; "Nova tentativa" recomeça com gabarito oculto sem duplicar XP; versículos fora das 15 perícopes anotadas mostram tradução interlinear literal palavra a palavra como referência e podem ser guardados no caderno sob procura.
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
   Dexie v7 (IndexedDB `KoineStudioOfflineDB`)   CapacitorSQLite READ-ONLY v2 (imutável no APK)
   srsCards(&strongs) · lessonProgress ·         epignosis_corpus.db (node:sqlite + FTS5)
   blindTranslations · gameRuns · xpLedger ·     verses · tokens · morph_codes · lexicon · verses_fts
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
- **Node.js ≥ 22.13.0** (recomendado **22.22.3+** (CI e Release fixados em 22.22.3) LTS) e **npm 10+**.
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
| `npm test` | **69 testes** `node:test` via `tsx` + loader `scripts/register-test-assets.mjs` (ortografia, fonética, MorphGNT, SM-2, XP, lógica dos 6 novos jogos, integridade do NT completo + `node:sqlite` FTS5 real, Dexie v6→v7 e testes DOM `jsdom` de `<App />` e jogos interativos completos) |
| `npm run build` / `npm run build:native` | Build web de desenvolvimento / build WebView nativo Android |
| `npm run verify` | Pipeline completo de verificação usado no CI (`typecheck` + `lint` + `test` + `build`) |
| `npm run brand:build` | Reconstrói ícones de marca/hero a partir de `docs/brand/` (`sharp`) |
| `npm run corpus:import` | Descarrega upstreams pinados (SBLGNT/MorphGNT/Strong XML/TAGNT) e gera `src/data/generated/*` |
| `npm run corpus:build` / `npm run corpus:db` | Compila `dist-corpus/epignosis_corpus.db` **schema v2** (`node:sqlite`, FTS5 com `greek_unaccented`, FKs/integridade + `manifest.json` SHA-256) |
| `npm run cap:sync` | Corpus + build nativo + injeção do `.db` em `dist/assets/databases` + `cap sync android` + `native:icons` |
| `npm run assets:generate` | Ícones adaptativos e splash Android (`@capacitor/assets`) |
| `npm run signing:setup` / `npm run signing:secrets` | Gera keystore release fora do Git / publica os 4 GitHub Secrets |

---

## Android & Releases Assinados

Consulte o guia completo de build/assinatura em **[`docs/ANDROID_RELEASE.md`](./docs/ANDROID_RELEASE.md)** e o roteiro de validação das lições e do update sobre `v1.3.1` em **[`docs/GUIA_TESTE_LICOES.md`](./docs/GUIA_TESTE_LICOES.md)**.

Resumo: com o keystore configurado (`ANDROID_SIGNING` ou os 4 secrets `ANDROID_KEYSTORE_*` já ativos no repositório), publicar uma tag (`git fetch origin main --quiet && git tag v1.1.0 origin/main && git push origin v1.1.0`) executa `.github/workflows/android-release.yml`, que corre `verify` (94 testes), sincroniza o SQLite v2, compila e assina **`arm64-v8a`**, **`armeabi-v7a`**, **`universal`** (APK) + **`AAB`**, valida as assinaturas com `apksigner`/`jarsigner`, gera **`SHA256SUMS.txt`** e publica diretamente no **GitHub Release**.

---

## Licenciamento e Fontes

- Código da aplicação: **Apache-2.0** ([`LICENSE`](./LICENSE)).
- Textos, dados morfológicos, traduções, fontes e marca: ver **[`NOTICE.md`](./NOTICE.md)**.
- **Não** são incluídos NA28/UBS5 nem Rahlfs-Hanhart. NT completo em SBLGNT (© SBL/Logos, licença royalty-free com atribuição) + análises MorphGNT (**CC BY-SA 3.0**) + reconciliação TAGNT Tyndale House / STEPBible (**CC BY 4.0**) + Strong 1890 / Dodson, WH/TR/Tischendorf/RP e Almeida (domínio público). Os ficheiros gerados derivados do corpus MorphGNT (`src/data/generated/*`, `dist-corpus/epignosis_corpus.db`) seguem **CC BY-SA 3.0**.
