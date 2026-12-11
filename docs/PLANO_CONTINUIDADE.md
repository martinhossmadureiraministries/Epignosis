# Plano vivo e continuidade do desenvolvimento

Documento de trabalho para sessões futuras. Leia primeiro [`../AGENTS.md`](../AGENTS.md). Atualize este ficheiro ao terminar mudanças materiais; distinga implementação, proposta, testes e pendências. O código e as instruções mais recentes do utilizador prevalecem sobre este retrato. Não incluir credenciais ou dados pessoais. Os documentos de desenvolvimento não são recursos da app.

## Onde parámos

**Ponto de paragem:** o utilizador aprovou a ideia de uma Academia unificada com acesso às mesmas lições por assunto e por texto, começando por **2 João 1:1**. Nesta entrega foram criados os documentos de memória e plano; **a navegação por cartas e a lição piloto ainda não foram implementadas**.

A documentação inicial foi escrita na branch de trabalho existente, com alterações anteriores ainda locais. Antes de qualquer trabalho futuro, verificar `git status`, a branch e a existência dos ficheiros; este documento não significa que haja commit ou integração em `main`.

### Próximo passo recomendado

1. Estudar o modelo atual da Academia, os repositórios de progresso e backup, o leitor, vocabulário/SM-2 e o laboratório de tradução antes de escolher como representar a carta. Identificar lições existentes úteis para 2 João 1:1 e o que ainda falta, incluindo formas/orações que não devem ser ocultadas só para simplificar.
2. Desenhar um índice por texto que referencie os **mesmos IDs** de lições, sem duplicar conteúdo ou progresso. Acrescentar entrada na Academia; uma ligação a partir do Treino pode facilitar a descoberta. Manter intacta a navegação por assunto.
3. Implementar apenas o piloto de 2 João 1:1: texto verificável, áudio quando disponível, leitura, transliteração opcional, vocabulário contextual, morfologia e sintaxe graduais, rascunho e comparação de tradução com explicações e alternativas, prática lúdica e regresso ao ponto de estudo. Encaminhar para lições e oficinas existentes; quando faltar uma lição ou ferramenta necessária, desenvolvê-las em paralelo.
4. Assinalar explicitamente os restantes trechos como planeados, não concluídos. Garantir que a conclusão da lição não gera XP duas vezes; manter estado de leitura/tradução separado. Reutilizar cartões sem duplicar, e projetar persistência e backup com migração segura caso se crie armazenamento durável.
5. Testar citações e etiquetas contra o corpus, ligações de ida e volta, progresso e ausência de duplicação de XP/cartões, alternativas de tradução, estado após reinício, acessibilidade, larguras móveis e offline realista. O teste Android instalado é separado do web e só deve ser declarado quando executado.

A divisão inicialmente sugerida da carta é 1–3, 4–6, 7–9, 10–11 e 12–13; é um **plano editorial ajustável**, não garantia de cinco lições. Uma passagem pode exigir várias etapas. Em 1:1 já há formas que vão além de presente e declinações simples; decidir conscientemente os apoios e não as apresentar como assunto já dominado.

## Realizado no estado atual

- [x] Academia com 24 lições no índice: 3 GR101, 12 GR102 e 9 GR201; GR201 1.1–1.9 em revisão. Integração contextual com oficinas e retorno às lições, sem substituir os oito blocos e avaliações.
- [x] Percurso de grego em `/treino/percurso`, revisão SM-2 e vocabulário curado; não confundir estado do cartão com domínio.
- [x] Oficina de declinações em `/treino/declinacoes`, com 13 modelos, concordância, dez famílias e consulta de formas observadas no NT. Paradigmas e conteúdo carecem de revisão especializada.
- [x] Oficina de verbos em `/treino/verbos`: nove modelos GR201, prática, reconhecimento e consulta das associações verbais do corpus. A consulta não equivale a conjugação completa.
- [x] Conjugador piloto offline: 11 verbos e 36 recortes do indicativo, 261 pares de grafia/pessoa, com dados do motor `greek-inflexion-eee` 3.2.1, origem por forma e estado em revisão. O motor pode sobregerar; recortes são selecionados explicitamente. Consultar `docs/PROTOTIPO_CONJUGADOR.md`.
- [x] Auditoria bidirecional reproduzível em `docs/AUDITORIA_CONJUGADOR.md`: 168/261 pares gerados têm correspondência exata e 197/234 pares observados são cobertos. A correspondência não valida a forma; falta de correspondência não prova erro ou impossibilidade.
- [x] Guia `/treino/verbos/temas` com oito etapas, exemplos do NT, exercícios e ligações; GR201 1.3, 1.6 e 1.9 foram ampliadas em paralelo com μένω e γίνομαι. Prática do guia e piloto não grava respostas nem altera progresso, XP ou cartões.
- [x] Trabalho anterior inclui notificações Android locais opcionais, cartão de palavra em PNG e voz eSpeak B1; detalhes e limites estão na documentação própria. Não confundir implementação com teste em dispositivo ou licença de distribuição concluída.

## Planeado / por fazer

- [ ] Criar percurso de cartas e piloto de 2 João 1:1 conforme o próximo passo acima, com lições partilhadas por assunto e texto.
- [ ] Após validação do piloto, expandir 2 João por trechos até oferecer leitura e tradução da carta completa; só então planear a próxima carta com o utilizador. Não apresentar partes planeadas como disponíveis.
- [ ] Rever filologicamente lições, exemplos, traduções, modelos nominais e verbais; distinguir claramente formas atestadas de geradas. Verificar licenças e atribuições dos dados antes de distribuir.
- [ ] Progredir em sintaxe, formas verbais, particípios e vocabulário conforme o texto exigir, sempre em conjunto com as lições, exercícios e ferramentas relevantes.
- [ ] Testar instalação e funcionalidade offline num Android real, backups, migrações, notificações e áudio quando possível; não afirmar resultados ainda não obtidos.
- [ ] Antes de distribuir, confirmar condições do áudio Eddy Lanz e obrigações do eSpeak B1/GPL. Verificar também o estado de CI e dependências de release. APK, alteração de visibilidade e distribuição dependem de pedido explícito.
- [ ] LXX e patrística são objetivos posteriores; seleção de edição, dados morfológicos e direitos ainda não foi concluída.

## Validações registadas

- Última validação funcional do incremento γίνομαι: `npm run verify` passou **172 testes**, typecheck, lint e build. Existem avisos de chunks grandes e imports dinâmicos ineficazes; não são prova de falha do build, nem foram resolvidos.
- Os testes Playwright `scripts/test-guia-verbos.mjs`, `scripts/test-conjugador-piloto.mjs` e `scripts/test-academia-integrada.mjs` passaram a 320, 360, 390 e 430 px, incluindo os fluxos exercitados de retorno, progresso intacto e atividade offline após carregamento. Não são teste de app Android instalada ou da ligação pública ao preview.
- Python 3.12 reproduziu o JSON dos 11 verbos com `scripts/build-verb-pilot.py --check`; `npm run --silent verb:audit | cmp - docs/AUDITORIA_CONJUGADOR.md` e `git diff --check` passaram. Ver instruções de dependências e hashes em `docs/PROTOTIPO_CONJUGADOR.md`.
- Em ambientes futuros instalar dependências próprias e não assumir que `/tmp`, o navegador de teste ou um servidor anterior continuam disponíveis. A localização do Chromium e a porta do preview devem ser configuradas conforme o ambiente; usar `CHROMIUM_PATH`, `LD_LIBRARY_PATH` se necessário e `E2E_BASE_URL` para os scripts móveis.

## Documentos e APK

`AGENTS.md` fica na raiz e este plano fica em `docs/`; nenhum deve ser importado pela app ou copiado para `public/` ou para assets Android. O build web Vite produz `dist/`, configurado como `webDir` no Capacitor; a preparação nativa acrescenta a base SQLite a `dist/assets/databases` antes da sincronização. Ao criar estes documentos, `npm run build` passou e verificou-se que os seus nomes não aparecem como ficheiros em `dist/` ou nos assets Android existentes; também se verificou a ausência do título da memória nesses diretórios. Em alterações futuras à pipeline, verificar novamente que ambos os documentos ficam fora de `dist/` e dos assets empacotados. A exclusão pelo build web não substitui inspecionar um APK real quando este vier a ser gerado.
