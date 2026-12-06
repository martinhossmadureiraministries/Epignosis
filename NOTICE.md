# NOTICE — Atribuições, Fontes Textuais e Licenciamento

**Epignósis Koiné** (v1.0.0+)
Detentor do projeto e da identidade visual: **Martin Hoss Madureira Ministries** (Luanda, Angola).
Código da aplicação © 2026 Martin Hoss Madureira Ministries.

Este documento regista a proveniência e os termos de licenciamento de todos os textos antigos,
dados morfológicos, traduções, fontes tipográficas, imagens e bibliotecas distribuídos com a app.

---

## 1. Texto Grego do Novo Testamento e Análise Morfológica

- **SBLGNT — The Greek New Testament: SBL Edition**
  - Editado por Michael W. Holmes; Society of Biblical Literature (SBL) & Logos Bible Software (2010).
  - Termos de utilização: concessão gratuita (*royalty-free license*) para uso pessoal, académico,
    ministerial e comercial, inclusive em software, mediante atribuição. O aparato crítico completo
    permanece propriedade da SBL; a v1.0.0 distribui apenas leituras e anotações selecionadas
    para fins pedagógicos.
  - Site oficial: https://www.sblgnt.com/
- **MorphGNT / SBLGNT Morphological Parsing & Strong's Numbers**
  - Análise gramatical de código aberto mantida por James Tauber e colaboradores (projeto MorphGNT),
    derivada do trabalho de análise morfológica do SBLGNT. Licenciado sob termos abertos (CC / BSD
    conforme ficheiro de origem em https://github.com/morphgnt/sblgnt).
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
- **Dicionário Strong:** a numeração de referência (*Strong's Exhaustive Concordance*, 1890) está em
  domínio público. As definições em português exibidas na app são redações próprias e concisas para estudo.

## 4. Identidade Visual e Multimédia

- **Logótipo "EK" (pergaminho, monograma dourado e chama) e mockup de referência mobile:**
  fornecidos pelo autor/ministério para uso exclusivo do projeto *Epignósis Koiné*. Todos os ícones
  adaptativos, splash screens e recortes foram gerados a partir deste original via `scripts/build-brand-assets.mjs`.
- **Fotografia de manuscrito grego (`koine-manuscript-hero.webp`):**
  imagem gerada por IA durante o desenvolvimento do protótipo; otimizada localmente para WebP.
- **Áudio fonético v1.0.0:** vozes sintetizadas pelo motor nativo do dispositivo (Android TTS / Web Speech)
  através de `@capacitor-community/text-to-speech`; nenhum ficheiro de áudio de terceiros é empacotado.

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
