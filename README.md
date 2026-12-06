# Koiné Studio — Grego Bíblico & Exegese

> **Plataforma Progressive Web App (PWA) 100% offline-first para o estudo completo do Grego Koiné do Novo Testamento**, com banco de dados local **IndexedDB (Dexie.js)** e sincronização multi-dispositivo opcional via **Firebase Auth + Cloud Firestore**.

[![CI — Koiné Studio](https://img.shields.io/badge/CI-GitHub%20Actions-1D4E89)](#integração-contínua-ci)
[![PWA Offline](https://img.shields.io/badge/PWA-100%25%20Offline-0F766E)](#arquitetura-offline--pwa)
[![TypeScript](https://img.shields.io/badge/TypeScript-React%2019-3178C6)](#stack-técnica)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-B45309)](./LICENSE)

---

## Visão Geral

O **Koiné Studio** transforma o navegador ou smartphone em um seminário portátil de Grego Koiné Bíblico. Todo o currículo, dicionário léxico Strong, corpus SBLGNT, áudios fonéticos sintetizados via Web Audio API e o histórico de repetição espaçada (SM-2) funcionam **sem conexão com a internet** no IndexedDB local.

Quando você quiser continuar seus estudos entre diferentes celulares ou computadores, basta conectar sua conta Google no **Dashboard** para mesclar e sincronizar todo o progresso com o **Firebase Firestore**.

---

## Funcionalidades Principais

### 1. Arquitetura do Curso (4 Módulos Progressivos)
Currículo teológico estruturado em 4 módulos e 16 lições interativas com questionários de fixação:
- **Módulo 1 — Alfabeto e Fonética**: Maiúsculas (unciais) e minúsculas, sigma final (`σ`/`ς`), gama nasal, ditongos, espíritos áspero/brando e acentos politônicos (agudo, grave, circunflexo). Comparador de áudio nativo em pronúncia **Erasmiana** e **Koiné Reconstruída**.
- **Módulo 2 — Morfologia Nominal**: Estudo das três declinações, cinco casos (Nominativo, Genitivo, Dativo, Acusativo e Vocativo), artigos, adjetivos e pronomes com **tabela interativa clicável** por terminação e gênero.
- **Módulo 3 — O Sistema Verbal Grego**: Tempos (Presente, Imperfeito, Futuro, Aoristo, Perfeito e Mais-que-perfeito), vozes (Ativa, Média, Passiva) e modos (Indicativo, Subjuntivo, Optativo, Imperativo, Infinitivo e Particípio), com decomposição morfema por morfema de `λύω`.
- **Módulo 4 — Sintaxe Avançada e Exegese**: Genitivo subjetivo vs. objetivo, usos adverbiais e substantivos dos particípios, orações condicionais (1ª a 4ª classes) e análise de discurso no Novo Testamento.

### 2. Cinco Jogos Educativos de Fixação
Minijogos desenhados para evitar fadiga gramatical e acelerar o reconhecimento morfológico:
1. **Caça-Palavras Morfológico** (`/jogos/word_search`): Encontre na grade a forma grega exata correspondente a uma descrição gramatical (ex.: Aoristo Ativo Indicativo de `λύω` → `ἔλυσα`).
2. **Quebra-Cabeça de Ordem de Palavras (SBLGNT)** (`/jogos/word_order`): Reconstrua versículos embaralhados na ordem do texto crítico SBLGNT observando terminações de caso e ênfase sintática.
3. **Jogo da Memória de Paradigmas** (`/jogos/memory`): Associe formas gregas flexionadas à sua análise morfológica exata.
4. **Desafio de Transliteração Relâmpago** (`/jogos/blitz`): Arcade cronometrado onde palavras gregas descem na tela e você digita a transliteração correta antes que atinjam a base.
5. **Detetive de Raízes (Etimologia)** (`/jogos/roots`): Conecte palavras derivadas no Novo Testamento a partir de uma raiz grega (ex.: `γραφ-`, `πιστ-`, `σω-`).

### 3. Laboratório de Tradução Bíblica Offline
- **Leitor Interlinear Inteligente** (`/laboratorio/interlinear`): Corpus pré-carregado do SBLGNT + importação de arquivos `.json` (SBLGNT / MorphGNT). Ao tocar em qualquer palavra grega, exibe lema, código Strong, análise morfológica completa, frequência no NT e definição léxica, permitindo enviá-la com um clique ao caderno SM-2.
- **Modo "Tradução às Cegas"** (`/laboratorio/traducao-cegas`): Exibe o texto grego puro sem tradução; após registrar sua própria tradução em português, compara lado a lado com a **Tradução Literal (Morfossintática)** e a **Tradução Clássica (Almeida)**.
- **Caderno de Vocabulário SM-2 por Frequência & Strong** (`/laboratorio/vocabulario-sm2`): Algoritmo de repetição espaçada **SuperMemo-2 (SM-2)** indexado por lema e código Strong (`G3056`, `G26`, etc.), organizado em 5 faixas de frequência no NT:
  - Núcleo (`50+` ocorrências — cobre ~80% do NT)
  - Frequente (`20–49×`)
  - Intermediário (`10–19×`)
  - Raro (`2–9×`)
  - *Hapax Legomena* (`1×`)

### 4. Dashboard de Proficiência, Emblemas e Sync Firebase
- **Autenticação Google + Merge Bidirecional** (`/dashboard`): Login seguro via Firebase Auth (`signInWithPopup`) com mesclagem inteligente entre o IndexedDB local e o Cloud Firestore, preservando o progresso feito offline em qualquer smartphone.
- **Gráfico de Progresso Diário**: Visualização interativa dos últimos **7 ou 14 dias** de revisões SM-2, lições concluídas, traduções e jogos, além de contagem de sequência diária (*streak*).
- **Nível de Proficiência por Módulo**: Cálculo automático em porcentagem e classificação (`Iniciante`, `Aprendiz`, `Intermediário`, `Proficiente`, `Exegeta`).
- **Sistema de Emblemas (8 Conquistas)**:
  - *Primeiro Logos*, *Coluna do Seminário*, *Guardião do Léxico*, *Léxico Vivo*, *Caçador de Hapax*, *Escriba da Koiné*, *Atleta da Morfologia* e *Constância Exegética*.

---

## Rotas e Hiperligações Internas

A aplicação utiliza roteamento client-side com hiperligações semânticas (`<a href="...">`) e `history.pushState`, com `navigateFallback: '/index.html'` no Service Worker para funcionar offline em qualquer rota:

| Rota | Tela |
| :--- | :--- |
| `/` | Página inicial com visão geral e atalhos |
| `/dashboard` | Painel de progresso diário, proficiência, emblemas e login Firebase |
| `/curso` | Curso progressivo de Grego Koiné (módulo padrão) |
| `/curso/:moduleId` | Acesso direto a um módulo (`mod1`, `mod2`, `mod3`, `mod4`) |
| `/jogos` e `/jogos/:gameId` | Arena de jogos (`word_search`, `word_order`, `memory`, `blitz`, `roots`) |
| `/laboratorio/interlinear` | Leitor interlinear SBLGNT + importador JSON |
| `/laboratorio/traducao-cegas` | Oficina de Tradução às Cegas |
| `/laboratorio/vocabulario-sm2` | Flashcards SM-2 por frequência e código Strong |

---

## Stack Técnica

- **Frontend**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4
- **PWA Offline**: `vite-plugin-pwa` (Workbox precaching de assets, fontes e fallback SPA offline)
- **Banco Local**: Dexie.js v4 (IndexedDB `KoineStudioOfflineDB`, schema v2)
- **Nuvem & Auth**: Firebase Authentication (Google Sign-In) + Cloud Firestore com regras validadas por ESLint (`@firebase/eslint-plugin-security-rules`)
- **Áudio**: Web Speech API (`el-GR`) + síntese Web Audio API para fonética e efeitos sonoros
- **Testes**: `node:test` nativo executado via `tsx`

---

## Estrutura do Projeto

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/          # Templates de bug e sugestão
│   ├── PULL_REQUEST_TEMPLATE.md # Checklist para Pull Requests
│   └── workflows/ci.yml         # Pipeline CI (testes, tsc, eslint rules e build)
├── public/                      # Ícones PWA (SVG, PNG 192/512, maskable, favicon)
├── src/
│   ├── assets/images/           # Imagens locais empacotadas no build
│   ├── components/
│   │   ├── games/               # TransliterationBlitz.tsx
│   │   ├── CourseView.tsx       # Curso em 4 módulos + tabelas interativas
│   │   ├── DashboardView.tsx    # Gráficos diários, proficiência, emblemas e Auth
│   │   ├── ErrorBoundary.tsx    # Tratamento resiliente de erros Firestore/UI
│   │   ├── GamesHubView.tsx     # Hub dos 5 jogos educativos
│   │   ├── PWAControls.tsx      # Botão de instalação PWA e status offline
│   │   └── TranslationLabView.tsx # Interlinear, Tradução às Cegas e SM-2
│   ├── data/
│   │   ├── courseData.ts        # Lições, alfabeto, ditongos e paradigmas
│   │   ├── gamesData.ts         # Desafios de jogos e rodadas SBLGNT
│   │   ├── lexiconData.ts       # Léxico inicial com Strong e frequência no NT
│   │   └── sblgntCorpus.ts      # Passagens pré-carregadas do NT grego
│   ├── db/
│   │   └── koineDb.ts           # Dexie IndexedDB v2 (verses, lexicon, srsCards, dailyActivity...)
│   ├── lib/
│   │   ├── dashboardMetrics.ts  # Séries diárias, streaks, proficiência e emblemas (+ .test.ts)
│   │   ├── firebase.ts          # Inicialização Firebase Auth/Firestore e handleFirestoreError
│   │   ├── firebaseSync.ts      # Merge bidirecional Dexie <-> Firestore
│   │   ├── greekAudio.ts        # Pronúncia Erasmiana/Koiné e SFX
│   │   ├── greekGamesLogic.ts   # Gerador de caça-palavras, ordem, memória e raízes (+ .test.ts)
│   │   ├── greekPhonetics.ts    # Transliteração e parser diacrítico politônico (+ .test.ts)
│   │   ├── morphGntParser.ts    # Decodificador morfológico MorphGNT e importador JSON (+ .test.ts)
│   │   ├── router.ts            # Roteador SPA com hiperligações internas
│   │   └── sm2.ts               # Algoritmo SM-2 com normalização Strong (+ .test.ts)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── eslint.config.js             # Configuração ESLint para firestore.rules
├── firebase-applet-config.json  # Configuração pública do projeto Firebase Web
├── firebase-blueprint.json      # Schema documental das coleções Firestore
├── firestore.rules              # Regras de segurança com validação estrita por usuário
├── security_spec.md             # Matriz de invariantes e casos adversariais
├── vite.config.ts               # Configuração Vite + VitePWA
└── package.json
```

---

## Como Executar Localmente

### Pré-requisitos
- **Node.js 20+** (recomendado Node 22 LTS)
- **npm 10+**

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/SEU-USUARIO/koine-studio.git
cd koine-studio

# 2. Instale as dependências
npm install

# 3. (Opcional) Configure variáveis de ambiente para produção/hosting
cp .env.example .env

# 4. Inicie o servidor de desenvolvimento na porta 3000
npm run dev
```

Acesse `http://localhost:3000` no navegador.

### Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor Vite na porta `3000` |
| `npm test` | Executa todos os testes unitários em `src/lib/*.test.ts` |
| `npm run lint` | Verifica a tipagem estrita com `tsc --noEmit` |
| `npm run lint:rules` | Audita `firestore.rules` com `@firebase/eslint-plugin-security-rules` |
| `npm run build` | Gera o bundle de produção e Service Worker PWA em `dist/` |
| `npm run preview` | Pré-visualiza localmente o build gerado em `dist/` |

---

## Configuração do Firebase (Para Forks / Novo Projeto)

O repositório já inclui `firebase-applet-config.json` e `firestore.rules` configurados para a instância principal. Se você fizer um **fork** para usar seu próprio projeto Firebase:

1. Copie `firebase-applet-config.example.json` para `firebase-applet-config.json` com as credenciais Web públicas do seu Console Firebase.
2. No Console Firebase, ative **Authentication → Google** e **Cloud Firestore**.
3. Adicione o domínio onde hospedará o app em **Authentication → Settings → Authorized domains**.
4. Implante as regras de segurança contidas em `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```

> **Segurança**: Todas as coleções (`private/profile`, `srsCards`, `lessonProgress`, `blindTranslations`, `dailyActivity`, `gameStats`) ficam isoladas sob `/users/{userId}/...`, exigindo `request.auth.uid == userId`, `email_verified == true`, validação estrita de schema e carimbo temporal do servidor (`request.time`).

---

## Importação de Corpus SBLGNT / MorphGNT (JSON)

No **Leitor Interlinear** (`/laboratorio/interlinear`), você pode importar novos capítulos ou livros do Novo Testamento em formato JSON offline usando a estrutura abaixo:

```json
[
  {
    "id": "ROM.8.1",
    "bookOrder": 45,
    "chapter": 8,
    "verse": 1,
    "refLabel": "Romanos 8:1",
    "greekText": "Οὐδὲν ἄρα νῦν κατάκριμα τοῖς ἐν Χριστῷ Ἰησοῦ.",
    "literalPt": "Nenhuma, portanto, agora condenação aos em Cristo Jesus.",
    "almeidaPt": "Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus.",
    "notesPt": "Dativo de referência/união mística com ἐν Χριστῷ.",
    "tokens": [
      {
        "surface": "κατάκριμα",
        "lemma": "κατάκριμα",
        "strongs": "G2631",
        "morphCode": "N-NSN",
        "glossPt": "condenação",
        "lexiconDef": "Sentença penal condenatória ou punição decorrente.",
        "freqNT": 3
      }
    ]
  }
]
```

---

## Deploy e Integração Contínua (CI)

- **GitHub Actions**: O workflow `.github/workflows/ci.yml` executa automaticamente `npm test`, `npm run lint`, `npm run lint:rules` e `npm run build` a cada `push` ou `pull_request` na branch `main`.
- **Hospedagem Estática / PWA**: Como toda a lógica roda no cliente + IndexedDB + Firebase SDK, você pode publicar a pasta `dist/` gerada por `npm run build` diretamente no **Firebase Hosting**, **Vercel**, **Netlify** ou **Cloudflare Pages**, configurando fallback de rotas SPA para `/index.html`.

---

## Licença

Distribuído sob a licença **Apache-2.0**. Consulte o arquivo [LICENSE](./LICENSE) para mais detalhes.
