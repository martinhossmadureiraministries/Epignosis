# Plano vivo e continuidade do desenvolvimento

Documento de trabalho para sessões futuras. Leia primeiro [`../AGENTS.md`](../AGENTS.md). Atualize este ficheiro ao terminar mudanças materiais; distinga implementação, proposta, testes e pendências. O código e as instruções mais recentes do utilizador prevalecem sobre este retrato. Não incluir credenciais ou dados pessoais. Os documentos de desenvolvimento não são recursos da app.

## Onde parámos

**Ponto de paragem:** o trabalho anterior e os documentos de memória foram integrados no `main` pela PR #20 (merge `a7477b7143441a34dbbc0d3d8e3d5e0adca3a449`). O piloto de **2 João 1:1** foi implementado depois dessa integração, na branch de trabalho; verificar `git status` para saber se alterações posteriores foram integradas. Os restantes versículos ainda estão planeados.

O percurso `/academia/cartas/2joao` está acessível pela Academia e pelo Treino. Contém texto, voz quando disponível, transliteração opcional, glossas e etiquetas de ocorrências selecionadas, análise da frase, ligações a quatro lições existentes, exercício, oficina e rascunho com duas propostas de tradução. GR201 1.1 ganhou explicação correspondente. A continuação da frase no versículo 2 é indicada; ἐγνωκότες é apresentado como particípio a aprofundar, não como tema já dominado. Conteúdo em revisão.

O rascunho só é persistido ao premir **Guardar rascunho**; usa um identificador próprio na coleção `academyDrafts`, já incluída no backup v2, sem conceder XP nem concluir lições. O estado das lições relacionadas é lido dos mesmos registos da Academia. A ligação ao SM-2 abre a revisão existente; ainda não cria ou filtra cartões pela passagem. A atividade de escolha múltipla é de sessão; ainda não há jogo dedicado nem acompanhamento persistente de conclusão da carta.
### Próximo passo recomendado

1. Rever com o utilizador o piloto de 2 João 1:1 e corrigir necessidades de leitura, explicação e usabilidade. Fazer revisão filológica das análises, traduções e notas em contexto.
2. Desenvolver o versículo 2 e a ligação ao rascunho da frase iniciada no versículo 1. Quando o texto exigir formas ou construções não ensinadas — por exemplo particípios — avançar simultaneamente nas lições relevantes, reutilizando IDs e conteúdos existentes.
3. Conceber uma fila de vocabulário por passagem que reutilize cartões existentes sem duplicação nem concessão indevida de XP; decidir com cuidado se e como adicionar cartões de palavras ainda não incluídas.
4. Implementar, se necessário, progresso persistente separado para leitura da carta e jogos, sem confundi-lo com conclusão da Academia; preservar o rascunho, backup e migração e testar falhas de armazenamento. Aceitar alternativas fundamentadas em tradução, sem pontuação automática enganosa.
5. Expandir gradualmente a carta, marcando como planeado o que ainda não está disponível. Testar dados contra o corpus, ligações de ida e volta, backup, ausência de duplicação de XP/cartões, usabilidade móvel e offline. O teste Android instalado permanece separado.

A divisão sugerida do restante da carta é 1:2–3, 4–6, 7–9, 10–11 e 12–13; é editorial e ajustável, não uma garantia de cinco lições.
## Realizado no estado atual

- [x] Piloto de 2 João 1:1 com lições partilhadas e rascunho local restaurável por backup; os restantes trechos são planeados.
- [x] Academia com 24 lições no índice: 3 GR101, 12 GR102 e 9 GR201; GR201 1.1–1.9 em revisão. Integração contextual com oficinas e retorno às lições, sem substituir os oito blocos e avaliações.
- [x] Percurso de grego em `/treino/percurso`, revisão SM-2 e vocabulário curado; não confundir estado do cartão com domínio.
- [x] Oficina de declinações em `/treino/declinacoes`, com 13 modelos, concordância, dez famílias e consulta de formas observadas no NT. Paradigmas e conteúdo carecem de revisão especializada.
- [x] Oficina de verbos em `/treino/verbos`: nove modelos GR201, prática, reconhecimento e consulta das associações verbais do corpus. A consulta não equivale a conjugação completa.
- [x] Conjugador piloto offline: 11 verbos e 36 recortes do indicativo, 261 pares de grafia/pessoa, com dados do motor `greek-inflexion-eee` 3.2.1, origem por forma e estado em revisão. O motor pode sobregerar; recortes são selecionados explicitamente. Consultar `docs/PROTOTIPO_CONJUGADOR.md`.
- [x] Auditoria bidirecional reproduzível em `docs/AUDITORIA_CONJUGADOR.md`: 168/261 pares gerados têm correspondência exata e 197/234 pares observados são cobertos. A correspondência não valida a forma; falta de correspondência não prova erro ou impossibilidade.
- [x] Guia `/treino/verbos/temas` com oito etapas, exemplos do NT, exercícios e ligações; GR201 1.3, 1.6 e 1.9 foram ampliadas em paralelo com μένω e γίνομαι. Prática do guia e piloto não grava respostas nem altera progresso, XP ou cartões.
- [x] Trabalho anterior inclui notificações Android locais opcionais, cartão de palavra em PNG e voz eSpeak B1; detalhes e limites estão na documentação própria. Não confundir implementação com teste em dispositivo ou licença de distribuição concluída.

## Planeado / por fazer

- [ ] Rever e ampliar o piloto de 2 João 1:1, incluindo vocabulário contextual SM-2 e prática lúdica mais completa, sem duplicar cartões ou lições.
- [ ] Após validação do piloto, expandir 2 João por trechos até oferecer leitura e tradução da carta completa; só então planear a próxima carta com o utilizador. Não apresentar partes planeadas como disponíveis.
- [ ] Rever filologicamente lições, exemplos, traduções, modelos nominais e verbais; distinguir claramente formas atestadas de geradas. Verificar licenças e atribuições dos dados antes de distribuir.
- [ ] Progredir em sintaxe, formas verbais, particípios e vocabulário conforme o texto exigir, sempre em conjunto com as lições, exercícios e ferramentas relevantes.
- [ ] Testar instalação e funcionalidade offline num Android real, backups, migrações, notificações e áudio quando possível; não afirmar resultados ainda não obtidos.
- [ ] Antes de distribuir, confirmar condições do áudio Eddy Lanz e obrigações do eSpeak B1/GPL. Verificar também o estado de CI e dependências de release. APK, alteração de visibilidade e distribuição dependem de pedido explícito.
- [ ] LXX e patrística são objetivos posteriores; seleção de edição, dados morfológicos e direitos ainda não foi concluída.

## Validações registadas

- Última validação funcional do piloto de 2 João: `npm run verify` passou **175 testes**, typecheck, lint e build; os testes incluem texto/etiquetas do corpus e backup/restauração do rascunho. Existem avisos de chunks grandes e imports dinâmicos ineficazes; não são prova de falha do build, nem foram resolvidos.
- `scripts/test-carta-2joao.mjs` passou em 320, 360, 390 e 430 px, incluindo rascunho guardado e reaberto, resposta, ida e volta por lição e oficina, progresso inalterado e atividade offline depois de carregar. A regressão `scripts/test-mobile-navigation.mjs` também passou nas quatro larguras.
- Os testes Playwright `scripts/test-guia-verbos.mjs`, `scripts/test-conjugador-piloto.mjs` e `scripts/test-academia-integrada.mjs` passaram a 320, 360, 390 e 430 px, incluindo os fluxos exercitados de retorno, progresso intacto e atividade offline após carregamento. Não são teste de app Android instalada ou da ligação pública ao preview.
- A PR #20 foi integrada; o job de CI do GitHub não iniciou por falha de faturação/limite da conta. O resultado local não é um CI aprovado.
- Python 3.12 reproduziu o JSON dos 11 verbos com `scripts/build-verb-pilot.py --check`; `npm run --silent verb:audit | cmp - docs/AUDITORIA_CONJUGADOR.md` e `git diff --check` passaram. Ver instruções de dependências e hashes em `docs/PROTOTIPO_CONJUGADOR.md`.
- Em ambientes futuros instalar dependências próprias e não assumir que `/tmp`, o navegador de teste ou um servidor anterior continuam disponíveis. A localização do Chromium e a porta do preview devem ser configuradas conforme o ambiente; usar `CHROMIUM_PATH`, `LD_LIBRARY_PATH` se necessário e `E2E_BASE_URL` para os scripts móveis.

## Documentos e APK

`AGENTS.md` fica na raiz e este plano fica em `docs/`; nenhum deve ser importado pela app ou copiado para `public/` ou para assets Android. O build web Vite produz `dist/`, configurado como `webDir` no Capacitor; a preparação nativa acrescenta a base SQLite a `dist/assets/databases` antes da sincronização. Ao criar estes documentos, `npm run build` passou e verificou-se que os seus nomes não aparecem como ficheiros em `dist/` ou nos assets Android existentes; também se verificou a ausência do título da memória nesses diretórios. Em alterações futuras à pipeline, verificar novamente que ambos os documentos ficam fora de `dist/` e dos assets empacotados. A exclusão pelo build web não substitui inspecionar um APK real quando este vier a ser gerado.
