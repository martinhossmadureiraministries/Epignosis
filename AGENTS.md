# Memória de desenvolvimento — Epignósis Koiné

Este ficheiro é um ponto de entrada para quem retoma o desenvolvimento. Leia também [`docs/PLANO_CONTINUIDADE.md`](docs/PLANO_CONTINUIDADE.md), que regista o estado, o que falta e o próximo passo. Ambos são documentação de desenvolvimento, não recursos da aplicação: mantenha-os fora de `public/`, `src/` e dos assets Android e não os importe para o código.

## Como continuar uma sessão

1. Leia estes dois ficheiros e confirme as instruções atuais do utilizador. Consulte `git status --short`, a branch atual e os ficheiros relevantes antes de alterar algo; estes documentos são um retrato, não substituem o código ou instruções mais recentes. Não descarte alterações preexistentes.
2. Ao concluir uma mudança material, atualize o plano com o estado real, ficheiros alterados, testes executados e pendências; atualize esta memória quando decisões, restrições ou o próximo objetivo mudarem. Não marque como implementado, testado ou aprovado o que for apenas proposto.
3. Estes ficheiros têm de acompanhar a branch ou ser integrados no repositório para estarem disponíveis noutra sessão; não presumir que diretórios temporários, servidores, dependências instaladas ou alterações locais existam noutro ambiente. Não guardar segredos, credenciais, dados privados, rascunhos dos alunos ou chaves aqui.

## Objetivo do produto

Ajudar o aluno a ler e traduzir textos gregos koiné progressivamente, articulando alfabeto, leitura, transliteração, áudio, vocabulário e SM-2, morfologia, conjugação, declinações, sintaxe, tradução e jogos. O corpus atual é o NT SBLGNT/MorphGNT; não apresentar LXX, patrística ou conjugação universal como funcionalidades concluídas.

O utilizador pediu que **cada avanço num tema seja acompanhado de avanço nas lições correspondentes** e que a leitura/tradução seja intercalada, quando necessário, com pausas para Academia, lições, ferramentas e jogos de consolidação, sem impor um ritmo automático ou bloquear o aluno. Os novos conteúdos devem ter exemplos e exercícios, aproveitar o que já existe e preservar as avaliações e os oito blocos das lições atuais. Materiais e paradigmas em revisão não devem ser chamados aprovados. Uso de um cartão ou agendamento não é prova de domínio; testes automáticos não substituem revisão filológica.

## Decisão pedagógica e de arquitetura atual

O utilizador concordou com um percurso para traduzir cartas inteiras, começando por **2 João**, e com um piloto para **2 João 1:1**. A intenção é uma única fonte para cada lição, acessível pela Academia tanto **por assunto** como **por texto**; não duplicar lições ao criar o percurso da carta. Ligar a lições existentes antes de criar novas; acrescentar apenas as notas e atividades específicas da passagem. A navegação deve permitir retornar ao ponto da carta.

A conclusão de uma lição deve ser reconhecida em ambos os percursos, sem duplicar XP; progresso de leitura e rascunho de tradução da carta são conceitos separados da conclusão da lição. Reutilizar os cartões existentes sem criar duplicados. Qualquer persistência nova deve preservar dados existentes, ser compatível com backup e ter testes de migração quando necessários. O percurso completo de 2 João 1:1–13 está implementado em revisão em `/academia/cartas/2joao`. Os cinco rascunhos são guardados explicitamente e o acompanhamento persistente da conclusão da carta ainda não está implementado. O utilizador escolheu prosseguir com 1 João: 1 João 1:1–10 e 2:1–11 estão implementados em revisão em `/academia/cartas/1joao`; 2:12–29 e os capítulos 3–5 estão planeados. Há um desafio opcional de consolidação de 1 João 1, que não guarda respostas nem atribui XP. Os cinco rascunhos de 1 João são independentes dos cinco de 2 João. Prosseguir em passos mais largos, avançando simultaneamente nas lições relevantes.

A transliteração é apoio opcional e não substitui aprender a ler o alfabeto. Aceitar alternativas fundamentadas em tradução; não prometer avaliação automática fiável de texto livre. O texto, a etiqueta do corpus, a forma gerada e a interpretação editorial devem permanecer distinguíveis.

## Mapa rápido

- `docs/PLANO_CONTINUIDADE.md`: plano vivo e registo do ponto de paragem.
- `src/data/academy/`, `src/lib/academy/`, `src/pages/AcademyPage.tsx`, `src/pages/AcademyLessonPage.tsx`: lições, oito blocos, currículo, progresso e integração.
- `src/lib/academy/practiceIntegration.ts`: ligações de Academia às oficinas e validação de retorno; não presume suporte ao percurso da carta.
- `src/pages/LetterLearningPage.tsx`, `src/pages/LetterGreetingPage.tsx`, `src/pages/LetterWalkingPage.tsx`, `src/pages/LetterWarningPage.tsx`, `src/pages/LetterClosingPage.tsx`, `src/pages/FirstJohnPage.tsx`, `src/pages/FirstJohnSectionPage.tsx`, `src/pages/FirstJohnReviewPage.tsx`, `src/components/letters/LetterSection.tsx`, `src/data/letters/twoJohn.ts`, `src/data/letters/oneJohn.ts`, `src/data/letters/oneJohnReview.ts`, `src/repositories/letterDraftRepository.ts`: piloto por texto e rascunho no backup da Academia. Não grava conclusão ou XP.
- `src/pages/StudyPathPage.tsx`, `src/lib/studyPath.ts`, `src/pages/VocabularyPage.tsx`: percurso e vocabulário/SM-2 existentes.
- `src/pages/VerbWorkshopPage.tsx`, `src/components/verb/`, `src/lib/conjugationPilot.ts`, `src/lib/verbLearningPath.ts`, `src/data/verb/conjugationPilot.json`: oficinas, guia e piloto verbal.
- `src/pages/DeclensionPage.tsx`, `src/components/declension/`, `src/lib/declension.ts`: declinações, concordância e consulta nominal.
- `src/data/generated/ntCompactCorpus.json`, `src/lib/morphGntParser.ts`: corpus NT e etiquetas; confirmar citações e morfologia no corpus, mantendo limites editoriais.
- `src/hooks/useProgress.tsx`, `src/repositories/`, `src/db/koineDb.ts`: persistência e cartões; investigar também backup antes de mudar esquema.
- `docs/HORIZONTE_LEITURA_GREGA.md`, `docs/PROTOTIPO_CONJUGADOR.md`, `docs/AUDITORIA_CONJUGADOR.md`: contexto pedagógico, fontes, reprodução e limitações técnicas/legais.

## Cuidados de publicação e operação

- Não gerar APK, alterar a visibilidade do repositório, fazer commit/push/merge ou iniciar distribuição sem pedido explícito. O utilizador rejeitou a via Codemagic; planeia tornar o repositório público temporariamente quando pedir uma compilação e depois voltar a privado. Não modificar a visibilidade por iniciativa própria.
- Áudio Eddy Lanz: o utilizador declarou ter autorização; confirmar condições e âmbito antes de distribuição. O eSpeak B1 tem obrigações GPL por confirmar. Os dados derivados do conjugador exigem verificação de proveniência e condições de distribuição; o MIT do motor não resolve a licença dos dados. Veja documentação específica.
- Não prometer offline Android instalado nem assinatura/APK válidos sem teste real. As verificações web locais não comprovam comportamento nativo. A CI Android já foi impedida por faturação e o ambiente anteriormente não tinha SDK/JDK adequados; confirmar o estado atual antes de tirar conclusões.
- `npm run verify` cobre typecheck, lint, corpus, testes e build; executar também testes móveis específicos da mudança. `npm run --silent verb:audit | cmp - docs/AUDITORIA_CONJUGADOR.md` verifica a auditoria gerada. Ver outros comandos e limitações em `docs/PLANO_CONTINUIDADE.md`.
