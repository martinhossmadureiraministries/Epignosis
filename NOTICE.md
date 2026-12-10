# NOTICE — Atribuições, Fontes Textuais e Licenciamento

**Epignósis Koiné** (v1.1.0)
Detentor do projeto e da identidade visual: **Martin Hoss Madureira Ministries** (Luanda, Angola).
Código da aplicação © 2026 Martin Hoss Madureira Ministries.

Este documento regista a proveniência e os termos de licenciamento de todos os textos antigos,
dados morfológicos, traduções, fontes tipográficas, imagens e bibliotecas distribuídos com a app.

---

## 1. Texto Grego do Novo Testamento e Análise Morfológica

- **SBLGNT — The Greek New Testament: SBL Edition**
  - *The Greek New Testament: SBL Edition (SBLGNT)*, editado por Michael W. Holmes. Copyright © 2010 pela
    Society of Biblical Literature e Logos Bible Software.
  - Utilizado sob a **SBLGNT Royalty-Free License** (https://www.sblgnt.com/license/): uso pessoal,
    académico, ministerial e comercial mediante atribuição (não é necessário pedir permissão para
    incluir menos de 500 versículos sem aparato; o texto completo mantém os direitos e atribuição da SBL).
  - Na **v1.1.0**, a app inclui o **NT Grego completo**: 27 livros · 7.927 versículos · 137.554 tokens
    (sem aparato crítico da SBL; as 26 omissões do SBLGNT face ao TR estão sinalizadas no leitor).
  - Site oficial: https://www.sblgnt.com/
- **Corpus MorphGNT (fontes pinadas por commit em `scripts/import-morphgnt-full.mts`):**
  - **`morphgnt/sblgnt`** @ `aaed91e57c8e4a8dc9a2383e129ca5e75fe6393d` — análise morfológica palavra a
    palavra (James Tauber e colaboradores), licenciada sob **CC BY-SA 3.0** (texto grego sob licença SBLGNT).
  - **`morphgnt/morphological-lexicon`** @ `0dca2af89f413cbb24f617ddbdc347e9d798ddf3` — léxico morfológico,
    numeração GK e glosses curtas de Dodson (**CC BY-SA 3.0** / materiais em domínio público).
  - **`morphgnt/strongs-dictionary-xml`** @ `dd6758b82f46b620804a8ea677d715844679eea1` — *Strong's Greek
    Dictionary* (1890), **domínio público** (estrutura XML do projeto MorphGNT).
  - **`STEPBible/STEPBible-Data` (TAGNT)** @ `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` — *Translators
    Amalgamated Greek NT*, Tyndale House Cambridge / STEPBible.org, licenciado sob **CC BY 4.0**; usado
    exclusivamente para reconciliar códigos Strong estendidos e clássicos por versículo.
  - **Termos Share-Alike dos dados derivados:** os ficheiros gerados `src/data/generated/ntCompactCorpus.json`,
    `strongsIndex.json`, `bookCatalog.json`, `curatedFreq.json`, `ntGamePack.json` e a base
    `dist-corpus/epignosis_corpus.db` (SQLite v2) incorporam análises derivadas de MorphGNT e são
    disponibilizados sob **CC BY-SA 3.0**, preservando a atribuição SBLGNT e STEPBible/Tyndale House (CC BY 4.0).
- **Westcott & Hort (1881), Tischendorf 8ª ed., Scrivener Textus Receptus (1894) e Byzantine/Robinson-Pierpont**
  - Edições em **domínio público**, utilizadas nas lições de crítica textual (v1.5) para comparação de variantes.
- **Restrição explícita:** esta aplicação **NÃO** incorpora nem redistribui NA28/NA29 (Nestle-Aland),
  UBS5, nem Rahlfs-Hanhart *Septuaginta* (edições protegidas por direitos de autor vigentes).

## 2. Septuaginta (LXX) e Pais Apostólicos

- **Septuaginta (LXX):** texto base de domínio público (edição diplomática de **Henry Barclay Swete**,
  *The Old Testament in Greek*, e transcrições abertas da LXX de Van Ess / Open Greek and Latin).
- **Pais Apostólicos (1 Clemente, Didaquê, Inácio, Pastor de Hermas):**
  - Edições críticas antigas (Lightfoot/Harmer, Gebhardt-Harnack-Zahn, Funk-Bihlmeyer antigas) em **domínio público**.
  - Transcrições digitais **First1KGreek / Open Greek and Latin (OGL)**, licenciadas sob
    **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.
  - Quando trechos First1KGreek forem incluídos (a partir da v1.5), os respetivos excertos e adaptações
    pedagógicas mantêm-se sob CC BY-SA 4.0 com atribuição no ecrã do Laboratório de Tradução.

## 3. Traduções em Português

- **Bíblia Sagrada — Tradução de João Ferreira de Almeida (edições históricas em domínio público):**
  textos de referência bíblica citados no Leitor Interlinear e no Laboratório de Tradução.
- **Traduções literais interlineares, glosas contextuais, definições léxicas e notas exegéticas:**
  conteúdo pedagógico original redigido para o *Epignósis Koiné* (© 2026 Martin Hoss Madureira Ministries).
- **Dicionário Strong & Léxico Grego–Português (5.332 entradas Strong na v1.1.0):**
  - A numeração de referência (*Strong's Exhaustive Concordance*, 1890) e as definições inglesas de base
    (Strong 1890 / Jeffrey Dodson 2010) estão em **domínio público**.
  - **546 lemas curados em português** (91 base + 455 lemas com ≥ 26 ocorrências no NT, priorizados por
    frequência real SBLGNT): redações originais com classe gramatical, glosa curta, definição completa,
    raiz/campo semântico e exemplo bíblico (© 2026 Martin Hoss Madureira Ministries).
  - Os restantes **4.786 lemas** apresentam temporariamente a definição inglesa de domínio público
    sinalizada na UI como `[Base Strong/Dodson em inglês — curadoria PT pendente]`, acompanhada de
    frequência real e ocorrências exatas no NT.

## 4. Identidade Visual e Multimédia

- **Gravações online do Novo Testamento:** leitura por Eddy Lanz, disponível em
  https://www.lanz.li/index.php/9-overview-article/13-sbl-greek-new-testament-audio-mp3-files.
  O responsável do projeto informou ter autorização para integrar estas gravações; os termos específicos
  não foram fornecidos para verificação. Os ficheiros são servidos pelo sítio externo, não incluídos no APK.
  Consultar `docs/AUDIO_HUMANO_PILOTO.md` para limitações, privacidade e verificações antes da publicação.
- **Logótipo "EK" (pergaminho, monograma dourado e chama) e mockup de referência mobile:**
  fornecidos pelo autor/ministério para uso exclusivo do projeto *Epignósis Koiné*. Todos os ícones
  adaptativos, splash screens e recortes foram gerados a partir deste original via `scripts/build-brand-assets.mjs`.
- **Fotografia de manuscrito grego (`koine-manuscript-hero.webp`):**
  imagem gerada por IA durante o desenvolvimento do protótipo; otimizada localmente para WebP.
- **Áudio de pronúncia experimental B1:** utiliza `espeak-ng` 1.0.2 (motor eSpeak NG 1.52-dev compilado
  para WebAssembly por Ian Armour), licenciado sob **GPL-3.0-or-later**. Código e projeto do pacote:
  https://github.com/ianmarmour/espeak-ng.js; projeto eSpeak NG: https://github.com/espeak-ng/espeak-ng;
  distribuição exata: https://registry.npmjs.org/espeak-ng/-/espeak-ng-1.0.2.tgz. A app aplica um filtro
  de suavização próprio e inclui o motor WASM no bundle. A licença Apache 2.0 do código próprio é compatível
  com GPLv3, mas a distribuição do conjunto ligado ao eSpeak deve cumprir as condições GPL aplicáveis;
  não se deve apresentar o conjunto simplesmente como sendo apenas Apache 2.0. **Antes de publicar um APK**,
  confirmar a disponibilização do código-fonte correspondente ao WASM exato e dos respetivos scripts de
  compilação, avisos e demais obrigações aplicáveis; a origem exata do código C usado no binário npm ainda
  não foi confirmada. Consulte `docs/VOICE_B1.md`.
- **Motor de reserva:** o sintetizador próprio anterior mantém-se para falhas do eSpeak e Koiné offline;
  o TTS do dispositivo continua opcional para comparação em grego moderno.

## 5. Fontes Tipográficas (SIL Open Font License 1.1)

Todas as fontes são distribuídas localmente (offline) via `@fontsource/*` sob **SIL OFL 1.1**:
- **Gentium Plus** — SIL International (cobertura politónica grega completa; texto grego e transliteração).
- **Cormorant Garamond** — Christian Thalmann / Catharsis Fonts (títulos editoriais e monograma).
- **Plus Jakarta Sans** — Tokotype / Gumpita Rahayu (interface de utilizador).
- **Ícones UI (`lucide-react`):** Licença ISC (Lucide Contributors).

## 6. Software de Código Aberto (Resumo)

- **Capacitor 8** (`@capacitor/*`): MIT License — Ionic / Outliant.
- **Plugins comunitários e Capawesome** (`@capacitor-community/*`, `@capawesome/*`): MIT License.
- **React 19 & React Router 8:** MIT License — Meta Platforms, Inc. / Shopify Inc. (Remix).
- **Dexie.js:** Apache License 2.0 — David Fahlander / Dexie.js contributors.
- **Vite, Tailwind CSS v4, TypeScript, ESLint:** MIT / Apache-2.0 respetivamente.

As cópias integrais das licenças de cada dependência transitiva encontram-se nos respetivos pacotes
`node_modules/<pacote>/LICENSE` e podem ser consultadas em `/definicoes/licencas` dentro da aplicação.
