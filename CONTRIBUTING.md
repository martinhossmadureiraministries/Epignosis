# Guia de Contribuição — Koiné Studio

Obrigado pelo interesse em contribuir com o **Koiné Studio**! Este projeto combina rigor filológico no estudo do Grego Koiné Bíblico com uma experiência PWA 100% offline-first e sincronização opcional via Firebase.

## Fluxo de Trabalho

1. Faça um **Fork** deste repositório e crie uma branch descritiva:
   ```bash
   git checkout -b feat/nova-licao-participios
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Desenvolva mantendo os arquivos em **UTF-8 (LF)** para preservar todos os acentos politônicos gregos (espíritos, agudo, grave e circunflexo).

## Padrões de Qualidade

Antes de abrir um Pull Request, execute todas as verificações localmente:

```bash
# 1. Testes unitários da lógica pura (SM-2, fonética, jogos, MorphGNT e métricas)
npm test

# 2. Verificação estrita de tipos TypeScript
npm run lint

# 3. Auditoria de segurança das regras do Firestore (se editou firestore.rules)
npm run lint:rules

# 4. Build de produção com Service Worker PWA
npm run build
```

## Onde Adicionar Conteúdo

- **Lições e paradigmas gramaticais**: `src/data/courseData.ts`
- **Vocabulário Strong e frequências no NT**: `src/data/lexiconData.ts`
- **Passagens SBLGNT pré-carregadas**: `src/data/sblgntCorpus.ts`
- **Rodadas dos jogos educativos**: `src/data/gamesData.ts`

Se adicionar nova lógica pura em `src/lib/`, inclua testes unitários correspondentes em `src/lib/*.test.ts`.
