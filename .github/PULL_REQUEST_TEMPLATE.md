## Resumo das alterações

Descreva de forma clara o que foi adicionado, corrigido ou aprimorado neste Pull Request.

## Tipo de mudança

- [ ] Nova lição, curadoria léxica Strong em PT ou conteúdo do NT Grego
- [ ] Novo recurso ou melhoria de jogo / laboratório / leitor interlinear
- [ ] Correção de bug (Dexie / SQLite nativo / UI / pontuação / XP)
- [ ] Atualização de arquitetura local-first, shell Android (Capacitor) ou CI/CD
- [ ] Documentação, atribuições legais (`NOTICE.md`) ou testes

## Checklist antes de enviar

- [ ] Executei `npm test` (unitários, integridade do corpus SQLite v2 e smoke/interativos DOM verdes)
- [ ] Executei `npm run typecheck` (`tsc --noEmit` sem erros)
- [ ] Executei `npm run lint` (`eslint .` sem erros nem warnings)
- [ ] Executei `npm run build` com sucesso
- [ ] Se alterei corpus/léxico gerado: corri `npm run corpus:import` + `npm run corpus:db` e mantive `NOTICE.md` atualizado
- [ ] Se alterei schema Dexie / SQLite: criei migração idempotente e teste de upgrade preservando dados do utilizador
- [ ] Verifiquei o modo offline (IndexedDB mutável separado do SQLite read-only; zero Firebase / rede obrigatória)
