# Plano vivo e continuidade do desenvolvimento

Documento de trabalho para sessões futuras. Leia primeiro [`../AGENTS.md`](../AGENTS.md). Atualize este ficheiro ao terminar mudanças materiais; distinga implementação, proposta, testes e pendências. O código e as instruções mais recentes do utilizador prevalecem sobre este retrato. Não incluir credenciais ou dados pessoais. Os documentos de desenvolvimento não são recursos da app.

## Onde parámos

**Ponto de paragem:** o utilizador pediu passos mais largos e, quando necessário, intercalar tradução com pausas para **Academia, lições, ferramentas e jogos**, sem perder a sequência dos livros. Escolheu 1 João depois de 2 João. Estão disponíveis em revisão **1 João 1:1–10 e 2:1–11**; 2:12–29 e capítulos 3–5 continuam planeados. 2 João 1:1–13 continua disponível em revisão. O piloto inicial de 2 João 1:1 foi integrado na PR #21 (`18b51306356240a23a9bd720c0569c76a805a3d5`); os incrementos posteriores estão na branch atual e o estado de integração deve ser confirmado por `git status` e histórico.

O mapa `/academia/cartas/1joao` está acessível pela Academia e pelo Treino e liga a 1:1–4 `/inicio`, 1:5–7 `/luz`, 1:8–10 `/confissao`, 2:1–6 `/conhecer` e 2:7–11 `/mandamento`. O desafio opcional `/revisao1`, também acessível pelo Treino e ao terminar 1:8–10, intercala seis questões sobre 1 João 1, feedback, pontuação de sessão e ligações às lições; pode ser ignorado. Ao sair ou recarregar, a sessão recomeça. Não grava respostas nem altera XP, cartões, rascunhos ou conclusão. A implementação partilha `src/components/letters/LetterSection.tsx` com os trechos finais de 2 João e usa dados editoriais `src/data/letters/oneJohn.ts` e `oneJohnReview.ts`. Cada trecho inclui texto e etiquetas do corpus, voz opcional, transliteração, morfologia contextual, sintaxe, prática, duas propostas e rascunho.

As lições partilhadas GR201 1.1 foram ampliadas para condições e particípios em 1 Jo 2:1–10; GR201 1.2 contrasta presente, perfeito e imperfeito em 2:3 e 7; GR201 1.4 explica o aoristo e infinitivo em 2:6; GR201 1.6 contextualiza a forma passiva em 2:8. Não são paradigmas completos de perfeito, subjuntivo, infinitivo ou particípio. Nesta edição 1 Jo 1:4 lê ἡμῶν («nossa»), enquanto 2 Jo 1:12 lê ὑμῶν («vossa»); existem variantes. A expressão ἡ ἀγάπη τοῦ θεοῦ e o alcance de ἱλασμός admitem interpretações; não impor uma resolução única. Conteúdo em revisão filológica.

Os cinco rascunhos de cada carta são independentes, guardados explicitamente e incluídos em `academyDrafts` no backup v2, sem alterar XP, cartões ou conclusão. As chaves anteriores foram preservadas e os testes cobrem restauro de backups anteriores e novos. Os trechos posteriores exibem os rascunhos anteriores da mesma carta. O estado das lições relacionadas é o mesmo da Academia, e os regressos são restritos a rotas permitidas. O SM-2 abre a revisão existente, sem criar ou filtrar cartões por passagem; não há conclusão persistente das cartas nem jogo específico de 2 João.

### Próximo passo recomendado

1. Equilibrar o próximo avanço a partir de **1 João 2:12** com necessidades reais de consolidação e lições; propor pausas facultativas para leitura em voz alta, Academia ou jogos, sem bloquear o progresso nem fingir que uma pontuação mede domínio.
2. Analisar as formas no SBLGNT/MorphGNT e desenvolver simultaneamente as lições por assunto e ferramentas pertinentes, sem duplicar conteúdo, cartões ou XP. Manter leitura, áudio, transliteração, morfologia, sintaxe, prática, traduções abertas e rascunhos isolados; preservar chaves e backups.
3. Rever filologicamente exemplos, traduções e variantes. Se necessário desenvolver revisão SM-2 contextual sem duplicar cartões e acompanhamento persistente das cartas separado da conclusão da Academia; testar corpus, retorno, progresso, backups, larguras móveis e offline realista. Android instalado exige validação própria.

## Realizado no estado atual

- [x] 2 João 1:1–13 em revisão, com lições partilhadas, cinco rascunhos independentes restauráveis por backup e perguntas abertas de revisão da carta.
- [x] 1 João 1:1–10 e 2:1–11 em revisão, com cinco trechos, lições partilhadas e cinco rascunhos independentes; 2:12–29 e capítulos 3–5 planeados.
- [x] Desafio opcional de seis questões para consolidar 1 João 1, com feedback e ligações às lições; pontuação é apenas de sessão, sem gravar respostas ou atribuir XP.
- [x] Academia com 24 lições no índice: 3 GR101, 12 GR102 e 9 GR201; GR201 1.1–1.9 em revisão. Integração contextual com oficinas e retorno às lições, sem substituir os oito blocos e avaliações.
- [x] Percurso de grego em `/treino/percurso`, revisão SM-2 e vocabulário curado; não confundir estado do cartão com domínio.
- [x] Oficina de declinações em `/treino/declinacoes`, com 13 modelos, concordância, dez famílias e consulta de formas observadas no NT. Paradigmas e conteúdo carecem de revisão especializada.
- [x] Oficina de verbos em `/treino/verbos`: nove modelos GR201, prática, reconhecimento e consulta das associações verbais do corpus. A consulta não equivale a conjugação completa.
- [x] Conjugador piloto offline: 11 verbos e 36 recortes do indicativo, 261 pares de grafia/pessoa, com dados do motor `greek-inflexion-eee` 3.2.1, origem por forma e estado em revisão. O motor pode sobregerar; recortes são selecionados explicitamente. Consultar `docs/PROTOTIPO_CONJUGADOR.md`.
- [x] Auditoria bidirecional reproduzível em `docs/AUDITORIA_CONJUGADOR.md`: 168/261 pares gerados têm correspondência exata e 197/234 pares observados são cobertos. A correspondência não valida a forma; falta de correspondência não prova erro ou impossibilidade.
- [x] Guia `/treino/verbos/temas` com oito etapas, exemplos do NT, exercícios e ligações; GR201 1.3, 1.6 e 1.9 foram ampliadas em paralelo com μένω e γίνομαι. Prática do guia e piloto não grava respostas nem altera progresso, XP ou cartões.
- [x] Trabalho anterior inclui notificações Android locais opcionais, cartão de palavra em PNG e voz eSpeak B1; detalhes e limites estão na documentação própria. Não confundir implementação com teste em dispositivo ou licença de distribuição concluída.

## Planeado / por fazer

- [ ] Desenvolver revisão contextual SM-2 e prática lúdica mais completa para 2 João, sem duplicar cartões ou lições; eventual conclusão persistente da carta deve permanecer separada da Academia.
- [ ] Continuar 1 João a partir de 2:12 em passos mais largos, intercalando pausas para Academia e prática quando necessário; não apresentar partes planeadas como disponíveis.
- [ ] Rever filologicamente lições, exemplos, traduções, modelos nominais e verbais; distinguir claramente formas atestadas de geradas. Verificar licenças e atribuições dos dados antes de distribuir.
- [ ] Progredir em sintaxe, formas verbais, particípios e vocabulário conforme o texto exigir, sempre em conjunto com as lições, exercícios e ferramentas relevantes.
- [ ] Testar instalação e funcionalidade offline num Android real, backups, migrações, notificações e áudio quando possível; não afirmar resultados ainda não obtidos.
- [ ] Antes de distribuir, confirmar condições do áudio Eddy Lanz e obrigações do eSpeak B1/GPL. Verificar também o estado de CI e dependências de release. APK, alteração de visibilidade e distribuição dependem de pedido explícito.
- [ ] LXX e patrística são objetivos posteriores; seleção de edição, dados morfológicos e direitos ainda não foi concluída.

## Validações registadas

- Última validação funcional das duas cartas: `npm run verify` passou **185 testes**, typecheck, lint e build; os testes incluem texto/etiquetas do corpus, os dez rascunhos independentes e restauro de backups anteriores. Existem avisos de chunks grandes e imports dinâmicos ineficazes; não são prova de falha do build, nem foram resolvidos.
- `scripts/test-carta-1joao.mjs` e `scripts/test-carta-2joao.mjs` passaram em 320, 360, 390 e 430 px, incluindo os cinco rascunhos de 1 João, o desafio (respostas certas e erradas, reinício), rascunhos de 2 João, ida e volta por lição e oficina, progresso inalterado e atividade offline depois de carregar. A regressão `scripts/test-mobile-navigation.mjs` também passou nas quatro larguras.
- O teste Playwright `scripts/test-academia-integrada.mjs` passou a 320, 360, 390 e 430 px nesta revisão. Na revisão anterior passaram também `scripts/test-guia-verbos.mjs` e `scripts/test-conjugador-piloto.mjs` nas mesmas larguras. Não são teste de app Android instalada ou da ligação pública ao preview.
- A PR #20 foi integrada; o job de CI do GitHub não iniciou por falha de faturação/limite da conta. O resultado local não é um CI aprovado.
- Python 3.12 reproduziu o JSON dos 11 verbos com `scripts/build-verb-pilot.py --check`; `npm run --silent verb:audit | cmp - docs/AUDITORIA_CONJUGADOR.md` e `git diff --check` passaram. Ver instruções de dependências e hashes em `docs/PROTOTIPO_CONJUGADOR.md`.
- Em ambientes futuros instalar dependências próprias e não assumir que `/tmp`, o navegador de teste ou um servidor anterior continuam disponíveis. A localização do Chromium e a porta do preview devem ser configuradas conforme o ambiente; usar `CHROMIUM_PATH`, `LD_LIBRARY_PATH` se necessário e `E2E_BASE_URL` para os scripts móveis.

## Documentos e APK

`AGENTS.md` fica na raiz e este plano fica em `docs/`; nenhum deve ser importado pela app ou copiado para `public/` ou para assets Android. O build web Vite produz `dist/`, configurado como `webDir` no Capacitor; a preparação nativa acrescenta a base SQLite a `dist/assets/databases` antes da sincronização. Ao criar estes documentos, `npm run build` passou e verificou-se que os seus nomes não aparecem como ficheiros em `dist/` ou nos assets Android existentes; também se verificou a ausência do título da memória nesses diretórios. Em alterações futuras à pipeline, verificar novamente que ambos os documentos ficam fora de `dist/` e dos assets empacotados. A exclusão pelo build web não substitui inspecionar um APK real quando este vier a ser gerado.
