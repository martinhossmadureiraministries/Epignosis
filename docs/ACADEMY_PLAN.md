# Epígnosis Koiné — Plano da Academia de Grego Bíblico (nativo Android)

> Estado: aprovado como direção de produto (2026-12-07). Produto = **aplicação nativa Android (Capacitor 8 → APK/AAB)**, **100% offline**, sem conta obrigatória. O preview web serve apenas desenvolvimento e testes DOM.

## 1. Princípios fixos

1. **O ensino é o centro; os jogos são reforço.** Não se criam novos jogos até o 1.º ano estar sólido. A Arena (19 jogos) fica subordinada às competências das lições e à remediação de erros.
2. **Do zero absoluto a professor, exegeta e tradutor**, imitando a *arquitetura didática e taxonomia* das grandes gramáticas — com **redação original em português** e exemplos reais do **SBLGNT/MorphGNT**. Obras comerciais (Mounce, Merkle & Plummer, Kibuuka, Wallace, *Going Deeper*, Runge, Campbell, Silva, Paroschi, Nida & Taber, Beekman & Callow, Metzger, BDAG, Louw & Nida, NA28) entram apenas como **referência bibliográfica por capítulo/secção**, nunca copiadas para o código ou APK. Referências auxiliares de domínio público (Abbott-Smith, Thayer/Strong/Dodson com avisos metodológicos, Burton, Robertson *Word Pictures*) são sinalizadas como tais.
3. **Sem IA generativa no produto.** A correção «de tutor» é determinística e pedagógica: decomposição morfêmica, pistas progressivas, proposições/critérios de tradução, rubricas e verificador anti-falácia.
4. **Publicação por unidade com qualidade total**, precedida por **1 lição-modelo aprovada**. Nada de lições-resumo de enchimento.
5. **Migração não destrutiva:** XP, sequência, SM-2 e histórico da v1.x preservados; as 41 lições atuais passam a «Revisão Rápida (ed. anterior)» mapeada às cadeiras, com diagnóstico de unidade para confirmar domínio real.

## 2. Navegação nativa (5 destinos)

- **Hoje:** plano diário (SM-2 devido → lição → voz alta → leitura), ritmo Regular (45–60 min/dia) ou Intensivo (90+ min/dia), próximo marco e estado da voz.
- **Academia:** Semestres 1–6 → Cadeiras (`GR101`…`GR605`) → Unidades (4–6 lições + revisão espiral + prova de unidade) → Exames de Semestre / Portefólio. Inclui «Acompanhar nos livros» (capítulos/secções das edições do aluno).
- **Leitura NT:** *Reader’s Edition* automático por limiar (`<30× → <20× → <12× → <10×`) cruzado com frequência real dos 137.554 tokens e domínio SM-2; pré-estudo de lemas raros do capítulo; trilho **1 João integral → Marcos 1–16 → Fp/Gl/Rm → períodos longos (Ef 1:3–14; Fp 2:5–11; Hb 1:1–4) → amostras Hb/At/Ap**; camadas `Texto · Glossas seletivas · Realce sintático · Esquema de cláusulas/discurso`.
- **Treino:** Vocabulário SM-2 por faixa (`≥50× / ≥35× / ≥30× / ≥20× / ≥12×`) e cadeira; **Parsing Trainer** decomposto; **Revisão Espiral**; **Arena** etiquetada por competência.
- **Bancada:** Tradução & Exegese (rascunho às cegas + ficha de decisões / tradução anotada), Caderno de notas pessoais local, Glossário Técnico EN→PT («não confundir com…» + exemplo SBLGNT), Guia Anti-Falácias; no cabeçalho: Perfil, Voz & Pronúncia, Diagnóstico e Backup.

## 3. Mapa de Semestres e Cadeiras

| Semestre | Horizonte | Cadeiras | Modelo metodológico | Meta verificável |
|---|---|---|---|---|
| **Sem. 1 — Som, Escrita & Sistema Nominal** | Fase 1 (meses 1–3) | **GR101** Fonética, Escrita & Leitura em Voz Alta *(10–12 lições)*<br>**GR102** Frase Fundamental & Morfologia Nominal *(20–24 lições)* | Mounce · Merkle & Plummer · Kibuuka | Ler politónico em voz alta com silabação/acento; artigo, 1.ª (regra α/η pós `ε/ι/ρ`), 2.ª e 3.ª declinações por tema; adjetivos (3 posições), pronomes, preposições por caso; ~180–220 lemas; exame parcial cumulativo. |
| **Sem. 2 — Sistema Verbal & Primeiras Leituras** | Fase 1 (meses 3–6) | **GR201** Indicativo, Contratos & Partes Principais *(18–20)*<br>**GR202** Modos, Infinitivo, Particípio & `-μι` *(18–22)*<br>**GR203** Oficina de Leitura I — 1 Jo 1–3, João/Marcos *(6–8)* | Mounce · Merkle & Plummer | Parsing explicando aumento/reduplicação + tema + morfema + desinência; 2.º aoristo, `-θη-`, `-κ-`, contratos, `εἰμί`, deponentes, 6 partes principais, subjuntivo/imperativo/optativo de leitura, infinitivo articular, particípios plenos, `-μι`/`οἶδα`; ~**320–400 lemas**; Exame do 1.º Ano. |
| **Sem. 3 — Sintaxe Exegética I & Fluência I** | Fase 2 (meses 7–10) | **GR301** Casos · **GR302** Artigo, Pronomes, Condições & Subordinadas · **GR303** Leitura II — **1 João integral** + **Marcos 1–8** | Wallace · *Going Deeper* · Reader’s `<30×` | Justificar sentidos de casos com alternativas; Colwell e Sharp com condições/exceções; condições sem mecanismo ingénuo; leitura contínua com glossas só `<30×`. |
| **Sem. 4 — Sintaxe Exegética II & Fluência II** | Fase 2 (meses 11–14) | **GR401** Particípios, Infinitivos & Períodos · **GR402** Aspeto em Contexto & Diagramação · **GR403** Leitura III — **Marcos 9–16**, Fp/Gl/Rm | Wallace · *Going Deeper* · Reader’s `<20× → <12×` | Analisar Ef 1:3–14, Fp 2:5–11, Rm 5–8, Hb 1:1–4; justificar usos adverbiais/substantivos e infinitivo articular. |
| **Sem. 5 — Semântica, Aspeto & Discurso** | Fase 3 (meses 15–24) | **GR501** Semântica Lexical & Falácias · **GR502** Aspeto Verbal & Voz Média nos Debates · **GR503** Gramática do Discurso & Argumento | Silva · Campbell · Runge · domínios semânticos próprios | Detetar falácia da raiz, transferência total, anacronismo, palavra-conceito; comparar modelos de aspeto/voz sem dogmatismo; mapa discursivo de carta curta/perícope. |
| **Sem. 6 — Especialista: Filologia, Texto, Tradução & Docência** | Fase 4 (ano 3+) | **GR601** Método Lexicográfico & Filologia Koiné · **GR602** Crítica Textual na Prática · **GR604** Teoria & Prática da Tradução Bíblica · **GR605** Didática & Portefólio de Professor/Tradutor | Método BDAG / Louw & Nida · BDF / Robertson · Paroschi → Metzger/NA28 · Nida & Taber · Beekman & Callow | Entrada lexical contextual; anomalias/semitismos/sólecismos (Ap 1:4); oficinas textuais (Mc 16; Jo 7:53–8:11; Rm 5:1; 1 Tm 3:16; 1 Jo 5:7–8…); equivalência formal/funcional, proposições, implícitos/elipses, metáforas, perguntas retóricas, coesão; **portefólio de tradução anotada + plano de aula**. |

## 4. Anatomia obrigatória da lição (`AcademyLesson`)

1. Objetivos verificáveis + pré-requisitos (`competencyId`).
2. Exposição original: regra → lógica morfêmica → paradigma (completo ou recorte deliberado) → exceções/armadilhas → exemplo SBLGNT.
3. Ouvir & ler em voz alta: sílaba → palavra → frase (Erasmiana padrão; Koiné alternável).
4. Vocabulário da lição: 10–18 lemas por frequência real (`strongs`, `freqNT`, classe, glossa curta PT, nota de uso sem falácia etimológica, 1 ocorrência real) → entra no SM-2 da unidade.
5. Parsing decomposto (≥10 itens): segmentos + análise completa + diagnóstico específico de cada distrator/erro típico.
6. Workbook: GR→PT às cegas com verificação por proposições/critérios + gabarito comentado e alternativas legítimas; PT→GR curto controlado com formas/acentos aceites; perguntas «explique a forma».
7. Leitura bíblica real guiada: qualquer versículo via repositório do corpus (SQLite nativo / lazy), sem despejar o NT no IndexedDB.
8. Avaliação formativa + cumulativa (≥8–12 itens variados): domínio ≥80%, revisão espiral de regras antigas e remediação por competência; jogo da Arena apenas como reforço opcional dirigido.

**Didática:** quatro frentes equilibradas (input compreensível ~95–98% de cobertura lexical · foco explícito na forma · produção com sentido GR↔PT e leitura em voz alta · fluência por releitura) + recuperação ativa, repetição espaçada, intercalação e revisão espiral.

## 5. Voz nativa e offline (implementado em `v1.3.1` e expandido em `v1.4+`)

- **Camada A — Voz didática offline no APK:** G2P politónico (silabação, acento agudo/grave/circunflexo, espíritos, ditongos, iota subscrito, gama nasal, `αυ/ευ` surdo/sonoro) → fonemas **Erasmianos** (padrão) ou **Koiné** → síntese articulatória/formante local audível, cancelável e sem corte de 6 palavras. Expansão `v1.4+`: unidades Opus/difones de licença permissiva ou gravadas para núcleo do 1.º ano.
- **Camada B — TTS nativo Android (`el-GR`, grego moderno):** usado em Koiné quando disponível e em «Comparar com grego moderno»; ponte própria `EpignosisVoice` aguarda `onInit`, verifica `setLanguage()` (`LANG_MISSING_DATA`/`LANG_NOT_SUPPORTED`), distingue voz local de voz de rede/não instalada e deteta retorno `ERROR` síncrono de `speak()`.
- **Camada C — Nunca silêncio mudo:** qualquer falha nativa cai de imediato para a Camada A e emite aviso visível (`VoiceNoticeHost`) com ação «Instalar / configurar voz grega». Instalação tenta `INSTALL_TTS_DATA` → `CHECK_TTS_DATA` → definições TTS → loja do motor Google, confirmando `startActivity` real; re-diagnostica ao regressar à app.

## 6. Dados, migração e portas de qualidade

- `AcademySemester / AcademyCourse / AcademyUnit / AcademyLesson` estendem o currículo atual sem quebrar rotas antigas; `competencyId` liga lição ↔ exercício ↔ erro ↔ revisão espiral ↔ prova ↔ Arena.
- `ReaderProfile` (limiar + `knownStrongs` SM-2), `TranslationProject` (rubrica anotada), `NotebookEntry` local e `GlossaryTerm` em Dexie versionado; **Backup v2** com validação e `Merge/Replace`, mantendo leitura de backups v1. `estudo-pessoal/` fica fora do Git.
- **Porta automática de qualidade:** NFC; formas citadas como SBLGNT existem no versículo e batem com MorphGNT (formas artificiais de paradigma marcadas); Strongs/frequências reais válidos; ≥10 parsing + workbook + avaliação por competências; sem gabaritos ambíguos não justificados; `verify` + `cap:sync` verdes + QA nativo.
- **Porta filológica/didática:** principiante segue sem material externo; lógica antes de decoreba; exceções e debates apresentados com equilíbrio; 1 lição-modelo aprovada antes de escalar cada cadeira.

## 7. Marcos de entrega

1. **`v1.3.1` — Voz fiável:** Camadas A/B/C iniciais + diagnóstico em Definições + matriz automatizada de falhas → APK assinado para validação no aparelho.
2. **`v1.4.0` — Fundação da Academia:** shell em 5 áreas, motor `AcademyLesson`, SM-2 por lição, competências, migração das 41 lições, Backup v2, Glossário EN→PT inicial, **GR101 completa** + lição-modelo e Unidade 1 de **GR102**.
3. **`v1.5.x` — 1.º Ano completo:** resto de GR102, GR201/GR202, Exame do 1.º Ano, Reader’s `<30×` e GR203 (início de 1 João).
4. **`v2.0.x` — Sem. 3–4:** sintaxe exegética + 1 João integral + Marcos 1–16 + Fp/Gl/Rm + Reader’s `<20× → <12×` + períodos.
5. **`v2.5 / v3.0` — Sem. 5–6:** semântica/aspeto/discurso + verificador anti-falácia; filologia, crítica textual, GR604 Tradução e GR605 Didática/Portefólio.

## 8. Estado de execução — `v1.4.0` (fundação + lição-modelo GR101.1 em validação)

> Gate ativo do utilizador: **unidade por unidade com 1 lição-modelo aprovada primeiro** e **«Só crie o apk quando eu te pedir»**. Por isso `v1.4.0` entrega a fundação completa + **GR101 · 1.1** para validação antes de escalar GR101 e abrir GR102 U1 — sem tag de release nem build de APK/AAB nesta etapa.

### Entregue nesta etapa
- **Shell em 5 áreas:** `Hoje · Academia · Leitura · Treino · Bancada` (`App.tsx`), mantendo as 41 lições anteriores como **Revisão Rápida**, a Arena congelada em 19 jogos, o Interlinear clássico e a Tradução às Cegas.
- **Modelo & motor:** `src/lib/academy/{types,competencies,engine}.ts` (`schema: 'academy.v1'`, `competencyId`, `FormSourceKind` distingue NT de paradigma, EWMA 40/60 por competência, gate global ≥80% **e** cada competência ≥80% diretamente ou via check de remediação).
- **Lição-modelo `GR101 · 1.1` (`gr101-u1-l1`):** 8 blocos completos em `src/data/academy/gr101/u1l1.ts` + player em `src/pages/AcademyLessonPage.tsx` e `src/components/academy/`:
  1. Objetivos, rotina Regular/Intensiva e referências companheiras (Mounce · Merkle & Plummer · Kibuuka);
  2. Exposição original em 5 secções com tabelas e 6 armadilhas com guião «Como corrigiria um estudante»;
  3. Voz alta em 7 ecos (normal / lento 0.70× / sílabas & IPA pelo G2P próprio / autoavaliação 1–3);
  4. 12 lemas ≥55× no NT enviados ao SM-2 de forma idempotente (sem reiniciar cartões existentes);
  5. 12 itens de análise decomposta (morfológica e fonológico-silábica; formas SBLGNT verificadas vs. paradigmas);
  6. Workbook: 3 GR→PT às cegas com rubrica proposicional, chave comentada e alternativas legítimas; 2 PT→GR com `GreekKeyboard` politónico e veredito `exato / diacríticos / ν móvel / incorreto`; 2 «explicar-forma» com noções exigidas e resposta-modelo;
  7. Leitura guiada real de **Jo 1:1–4 + 1 Jo 1:5** (fora da antiga allowlist de 15 versículos), por blocos de sentido, com pré-estudo `<30×` e 3 tarefas de observação;
  8. Avaliação de 14 itens + 8 checks `rc-*`: salta para a secção/armadilha exata, aceita conclusão por check aprovado ou por nova ronda focada, e grava XP **apenas** na economia única existente (`completeLesson`).
- **Persistência & Backup:** Dexie **`version(8)` puramente aditiva** (`academyProgress`, `competencyMastery`, `academyDrafts`, `notebookEntries`, `readerProfile`); `AcademyRepository`; **Backup v2** (`src/lib/backup.ts`) com exportação das novas coleções, leitura/migração de v1, Merge (máximo/união) e Replace com snapshot de segurança.
- **Leitura Contínua (`/leitura`):** trilha 1 João → Marcos → Fp · Gl · Rm + qualquer livro/capítulo dos 27; estágios `Ano 1 <30× · Sem. 3 <20× · Sem. 4 <12× · Sem. 4+ Puro` persistidos em `readerProfile`; modos `Reader seletivo / Todas as glossas / Grego puro`; Almeida sob procura; pré-estudo agregado do capítulo → SM-2; nota exegética direta no Caderno.
  - **Camada `READER_GLOSS_PT` (`src/data/readerGlossPt.ts`):** glossas breves em PT aplicadas no fallback Web **e** no mapeamento SQLite nativo para todo o 1 João e passagens-modelo da Bancada, sem alterar a curadoria principal de 546 lemas nem deixar inglês cru nesses trechos.
- **Bancada (`/bancada/:aba`):** `Caderno` (CRUD + pesquisa + ligação à Leitura), `Glossário EN→PT` (33 termos por domínio), `Anti-Falácias` (10 guias: alegação → diagnóstico → método → exemplo), `Períodos longos` (Ef 1:3–14; Fp 2:5–11; Rm 5:1–11; Rm 8:1–11→39; Hb 1:1–4 com esqueleto clausular e texto/Almeida lazy) e `Decisões GR602/604` (Jo 1:1c; Rm 5:1; Mc 1:41; Tt 2:13; Hb 2:9 com trade-offs e justificação própria guardada no Caderno).

### Checklist de validação de GR101.1 (antes de escalar)
1. Ritmo e extensão da exposição: dá para concluir o bloco 2 em ~15 min sem consultar Mounce?
2. Voz alta (bloco 3): velocidade normal vs. `Lento` (0.70×) e IPA/sílabas ajudam a ler `ἦν`, `ἀρχῇ`, `ἄγγελος`, `Γαΐῳ`, `ἀγγελία`?
3. Paradigmas vs. NT: a marcação explícita de formas de paradigma (`λύω`, `ἀνάγγελον`, `συγγενής`, `Μαΐα`) evita confusão com formas reais do SBLGNT?
4. Léxico: 12 lemas ≥55× por lição é a carga certa para o seu ritmo Regular?
5. Análise decomposta (bloco 5): os segmentos clicáveis bastam antes de introduzir 1.ª/2.ª declinação plena em GR102?
6. Workbook (bloco 6): rubrica proposicional GR→PT + tolerância controlada PT→GR (base certa sem sinais → feedback de diacríticos) está exigente mas justa?
7. Leitura guiada (bloco 7): passar de Jo 1:1–4 para 1 Jo 1:5 e depois para 1 Jo 1 inteiro em `/leitura` faz uma ponte natural?
8. Avaliação (bloco 8): 80% global + 80% por competência com check `rc-*` e salto para a armadilha exata corrige sem frustrar?
9. Bancada: terminologia EN→PT (`rough breathing → espírito áspero`, etc.) e casos Rm 5:1 / Mc 1:41 / Hb 2:9 refletem o nível de rigor desejado?
10. Backup v2: exportar/importar (incluindo ficheiro v1 antigo) preserva lições, rascunhos, competências e notas?

### Evidência de qualidade nesta etapa
- `npm run verify` verde: typecheck + ESLint + `corpus:build` + **110/110 testes Node** (incl. currículo/NFC/MorphGNT, Dexie v8 aditiva, Backup v2/v1→v2, Reader PT sem inglês em 1 João/modelo e montagem DOM das 5 áreas) + build Vite.
- Playwright Chromium (390×844 e 1366×900) sobre o preview: percurso dos 8 blocos, idempotência SM-2, workbook GR↔PT, `1 Jo 1:5`, gate 13/14 (93%) bloqueado → salto `#t2-gamma` → 14/14 (100%) com XP único e persistência após reload; percurso independente 13/14 + check `rc-gamma` aprovado; Leitura Contínua + nota; Glossário/Decisão Rm 5:1/Período Ef 1/Caderno; download de Backup v2; **0 `pageerror`**.
- `npx cap sync android` executado localmente; **nenhum** Gradle/APK/AAB, tag ou workflow de release acionado.

## 9. Estado de execução — tramo seguinte: GR101 Unidade 1 completa + abertura de GR102 Unidade 1

Após a aprovação e fusão da lição-modelo `GR101 · 1.1` (PR #13, `main` em `e0085d2`), o currículo passa de lição única para **trilho por unidades** sem desbloquear lições ainda não redigidas.

### Entregue neste tramo
- **Promoção de `GR101 · 1.1`:** `status: 'published'`, metadados de leitura (`anchorLabel`, `readingTrackHint`, `summaryWatchPt`), ponte `m1-l1` e deduplicação de `o2.expectedTokens` (avaliação por conjunto exato de superfícies NFC).
- **10 competências novas (`src/lib/academy/competencies.ts`):**
  - GR101: `gr101.phon.syllabification`, `gr101.phon.accent_rules`, `gr101.phon.clitics`, `gr101.lex.witness_walk`;
  - GR102: `gr102.clause.core`, `gr102.morph.article`, `gr102.morph.decl1`, `gr102.morph.decl2`, `gr102.syntax.prep_case`, `gr102.lex.household_glory`.
- **`GR101 · 1.2` (`gr101/u1l2.ts`, ponte `m1-l2`):** fronteiras silábicas, subscrito vs. trema, elisão (`δι’`, `μετ’`, `κατ’`) vs. crase (`κἀγώ`, `τοὔνομα`), agudo→grave em fluxo e pistas iniciais de artigo/caso em **Jo 1:5–11** (fora da antiga allowlist de 15 versículos); 13 lemas reais, 12 itens de análise, workbook GR↔PT + 2 «explicar-forma», 14 itens + 7 checks `rc-*`.
- **`GR101 · 1.3` (`gr101/u1l3.ts`, ponte `m1-l3`):** proclíticos (`ὁ, ἡ, οἱ, αἱ, εἰς, ἐν, ἐκ, εἰ`), `οὐ / οὐκ / οὐχ`, enclíticos (`εἰμι, ἐστι(ν), μου` vs. tónico `ἐμοί` e oxítono `Ἐγώ εἰμι`), ν móvel, leitura por cola e **revisão espiral intercalada de 1.1–1.2** (γ nasal, σ/ς, consoantes duplas `ψ`, subscrito vs. trema, elisão vs. crase, espíritos e primeiras formas verbais/nominais). Leitura em **1 Jo 1:6–10 + Jo 8:12**, com apoio de Mt 8:9 e Mt 6:23; 14 lemas, 12 itens de análise, 16 itens de avaliação + 9 checks `rc-*`.
- **`GR102 · 1.1` (`gr102/u1l1.ts`, ponte `m2-l1`):** frase fundamental e copular (ordem vs. caso; O–S–V em `θεὸν οὐδεὶς ἑώρακεν`), artigo e concordância em género/número/caso, 1.ª declinação (`η` contínua, `α` pura pós `ε, ι, ρ` — `ἡμέρα, ἐξουσία, ἁμαρτία, ἀλήθεια` — e mista `δόξα`, com masculinos em `-ης` como `προφήτης`), 2.ª declinação `-ος` e neutros `-ον` (nom./ac./voc. pl. `-α` em `τέκνα θεοῦ`, distinguindo homógrafos) e primeiras preposições por caso (`ἐκ/ἐξ` + gen.; `εἰς` + ac.), preparando 3.ª declinação (`χάρις, ὄνομα, θέλημα, αἷμα`, `σάρξ`) sem forçá-las a 1.ª/2.ª. Leitura em **Jo 1:12–14, 16–18 + 3 Jo 1:1**; 17 lemas, 12 itens de análise, 15 itens + 6 checks `rc-*`.
- **Seletores partilhados (`src/lib/academy/curriculumProgress.ts`):**
  - «Hoje» (`DashboardView`) e o cartão principal de `/academia` apontam para a **primeira lição publicada ainda não concluída** e para o **primeiro bloco por percorrer** (concluir fora de ordem não salta lições anteriores; com todas concluídas, apontam para revisão da última);
  - `/academia` agrupa cartões por unidade (`GR101 · U1` 1.1–1.3 e `GR102 · U1` 1.1), separa os painéis de competências de GR101 e GR102 e mostra a contagem real de lições ativas por cadeira no mapa dos 6 semestres;
  - o bloco 8 concluído oferece **«Próxima lição · <código>»** quando existe lição seguinte, ou «Voltar à Academia» na última; «Guardar síntese no Caderno» é genérico para qualquer lição.
- **Leitura Contínua (`/leitura`):** parâmetro explícito `?livro=&cap=` (ou `?verso=`) passa a prevalecer mesmo quando a rota já está montada (antes `useState(initialSel)` só lia o URL no primeiro mount); `activeVerses` impede mostrar versículos do capítulo anterior sob o cabeçalho novo durante o carregamento. Callouts contextuais ligam **1 Jo 1** a GR101 · 1.1/1.3 e **Jo 1** a GR101 · 1.1–1.2 e GR102 · 1.1.
- **Glossas Reader PT:** +21 entradas em `READER_GLOSS_PT` aplicadas no fallback Web e no mapeamento SQLite, cobrindo os tokens não curados das novas passagens sem deixar definições `[Base EN]` cruas no bloco 7.

### Verificações deste tramo
- `academyCurriculum.test.ts`:
  - Teste 2 valida as **4 lições** (inclui `expectedTokens` únicos em NFC e `ACADEMY_LESSONS.length >= 4` no fim, após reportar erros por lição);
  - Teste 3 corre G2P sobre todos os itens de voz alta/parsing das 4 lições;
  - Teste 5 estende a cobertura sem inglês cru a `JHN.1.10, 1.13, 1.18`, `JHN.8.12`, `3JN.1.1`, `MAT.8.9` e `LUK.3.16`;
  - Teste 6 verifica ordem/publicação do trilho, deduplicação Strong para SM-2 idempotente, revisão espiral avaliada em 1.3 (`gamma_nasal`, `breathings_accents`, `vowels`, `syllabification`, `clitics`), gate global + por competência + `rc-*` nas 4 lições e os seletores de progressão/adjacência.
- `appMount.test.tsx` (passo 7): verifica painéis GR101 e GR102, cartões das 4 lições, `1 João 1:10` (`mensagem, anúncio`) e troca de query string em rota montada para **João 1:18** (`seio, regaço`).
- **Evidência final:** `npm run verify` verde com **111/111 testes Node** + build Vite; `npx cap sync android` local concluído (sem Gradle/APK). Playwright Chromium mobile (390×844) e desktop (1366×900) percorreu os 8 blocos das **4 lições** em sequência: SM-2 idempotente em cada bloco 4, feedback de distrator no bloco 5, rubrica GR→PT + PT→GR exato/diacríticos + autosave após reload no bloco 6, todas as observações exatas e zero `[Base EN]` no bloco 7, gate bloqueado em 13/14 (1.1), 13/14 (1.2), 15/16 (1.3) e 14/15 (GR102 · 1.1) antes de `rc-*` / nova ronda 100%, avanço de «Hoje» a cada conclusão até `4/4 na trilha`, XP `40 → 100 → 140 → 200` sem duplicação ao recorrigir (`200 → 200`), troca `1 Jo 1 → Jo 1` (51 vv.) por query string sem remount, 4 sínteses no Caderno, Treino + 7 rotas antigas intactas, **0 `pageerror` e 0 erros de consola**.
- Mantêm-se intactos: shell de 5 áreas, 41 lições N1–N5, 19 jogos da Arena, `/vocabulario/*`, `/traducao`, `/perfil`, `/definicoes`, Dexie v8 aditiva e Backup v2/v1→v2. **Sem tag `v*`, sem workflow de release e sem build de APK/AAB** até pedido explícito do utilizador.

### Próximo passo (após validação deste tramo)
Completar **GR102 Unidade 1** (`1.2` artigo/posições e concordância plena; `1.3` pronomes pessoais/demonstrativos/relativos iniciais; `1.4` revisão espiral e consolidação de frase nominal/copular + preposições por caso) e abrir a Unidade 2 (3.ª declinação por famílias de radical + adjetivos em 3 posições), mantendo 1 lição-modelo aprovada por cadeira antes de escalar.
