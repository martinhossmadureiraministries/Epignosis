import type { AcademyLesson } from '../../../lib/academy/types';

/**
 * LIÇÃO-MODELO PARA VALIDAÇÃO DO ALUNO (v1.4.0)
 * Texto didático, chaves, rubricas e exercícios originais em português, ancorados em SBLGNT/MorphGNT.
 * Referências a Mounce / Merkle & Plummer / Kibuuka indicam apenas capítulos companheiros dos livros do aluno.
 */
export const GR101_U1_L1: AcademyLesson = {
  schema: 'academy.v1',
  id: 'gr101-u1-l1',
  code: 'GR101 · 1.1',
  courseId: 'GR101',
  semester: 1,
  unitId: 'gr101-u1',
  unitTitle: 'Unidade 1 · Ouvir, Ver e Ler as Letras em Palavras Reais',
  unitIndex: 1,
  lessonIndex: 1,
  title: 'Primeira Leitura em Voz Alta: Vogais, Consoantes, σ/ς, Gama Nasal e Ditongos',
  subtitle: 'Do zero a ler Jo 1:1–4 e o núcleo de 1 Jo 1:5 com consciência fonológica — sem decorar listas soltas.',
  status: 'published',
  legacyReviewLessonId: 'm1-l1',
  anchorLabel: 'Jo 1:1–4 · 1 Jo 1:5',
  summaryWatchPt: 'ἦν tem espírito brando; iota subscrito não cria sílaba; γ nasal antes de γ/κ/ξ/χ',
  readingTrackHint: { bookOrder: 62, chapter: 1, label: '1 João 1 inteiro' },
  unitSummaryPt: 'Unidade fechada em 3 lições: som → silabação/elisão/crase/acento → clíticos e cola, com revisão espiral em 1.3 sobre Jo 1:1–11 e 1 Jo 1:5–10.',
  competencies: [
    'gr101.phon.alphabet',
    'gr101.phon.vowels',
    'gr101.phon.consonants',
    'gr101.phon.gamma_nasal',
    'gr101.phon.diphthongs',
    'gr101.phon.breathings_accents',
    'gr101.morph.first_forms',
    'gr101.lex.john1_core',
  ],
  blocks: {
    // BLOCO 1 — Objetivos, pré-requisitos, rotina e pontes bibliográficas
    objetivos: {
      estimatedMin: 55,
      prerequisites: [
        'Nenhum conhecimento prévio de grego: começamos do zero.',
        'Saber ler português e dispor de ~55 min (ou duas sessões de ~28 min); o rascunho fica guardado localmente.',
      ],
      outcomes: [
        'Ler em voz alta palavras reais do NT aplicando σ medial vs. ς final sem hesitação mecânica.',
        'Distinguir na leitura Erasmiana η de ε e ω de ο, e explicar por que isso importa para a morfologia (ex.: -η / -ῃ / -ω) mesmo sabendo que na Koiné reconstruída houve convergência vocálica.',
        'Ler oclusivas simples (π τ κ), aspiradas (φ θ χ) e sonoras (β γ δ) sem as substituir automaticamente pelas fricativas do grego moderno quando estiver no modo Erasmiano.',
        'Reconhecer e ler γ nasal em γγ, γκ, γξ, γχ (ἄγγελος, εὐαγγέλιον, ἐγκράτεια, σπλάγχνα).',
        'Identificar ditongos próprios (αι ει οι υι αυ ευ ηυ ου), ditongos impróprios com iota subscrito (ᾳ ῃ ῳ) e diérese (Γαΐῳ, Ἠσαΐας), localizando a sílaba tónica e o espírito inicial.',
        'Reconhecer o sentido contextual básico de 12 lemas nucleares (≥55×) e observar primeiras pistas de desinência em λόγος, θεόν, ἀρχῇ, ἀρχῆς, ἦν e ἐστιν.',
      ],
      strands: ['input', 'form', 'output', 'fluency'],
      companionRefs: [
        { work: 'Mounce, Básico do Grego Bíblico', locator: 'caps. sobre alfabeto e pontuação/silabificação/acentos (parte introdutória)', note: 'Use para rever nomes das letras e exercícios de escrita; a nossa progressão parte já de palavras do NT.' },
        { work: 'Merkle & Plummer, Beginning with New Testament Greek', locator: 'cap. 1 (alfabeto, vogais, ditongos, espíritos e acentos)', note: 'Bom contraste de exemplos de leitura em voz alta desde o primeiro encontro.' },
        { work: 'Kibuuka, Gramática do Grego do NT', locator: 'secção introdutória de ortografia e fonética', note: 'Apoio terminológico em português.' },
      ],
      diagnosticPrompt: 'Se já estudou a lição 1.1 da edição anterior, faça primeiro a Avaliação Cumulativa: com ≥80% global e domínio por competência recebe crédito de domínio e só revê as armadilhas assinaladas.',
    },

    // BLOCO 2 — Exposição + paradigma/tabelas + armadilhas com guião de correção
    exposicao: {
      sections: [
        {
          id: 's1-alfabeto-em-funcao',
          title: '1. Aprender as letras dentro de palavras (não numa fila abstrata)',
          bodyPt:
            'O alfabeto grego tem **24 letras**. Decorar «alfa, beta, gama…» ajuda a consultar dicionários, mas **ler o Novo Testamento** exige reconhecer cada grafema dentro de sílabas reais, em minúsculas e em maiúsculas/unciais dos manuscritos e inscrições. Nesta lição encontrará as letras em funcionamento: vogais (**α ε η ι ο υ ω**), oclusivas surdas (**π τ κ**), oclusivas sonoras (**β γ δ**), aspiradas surdas (**φ θ χ**), sibilante (**σ/ς**), nasais (**μ ν** e **γ** antes de velar), líquidas (**λ ρ**) e grafemas duplos (**ζ ξ ψ**). Princípio de trabalho: **ver → ouvir → segmentar → ler em voz alta → voltar a encontrar no texto**.',
          table: {
            title: 'Mapa articulatório das consoantes (leitura Erasmiana académica)',
            columns: ['Série', 'Lábios (labial)', 'Dentes/palato (dental)', 'Velar', 'Observação de leitura'],
            rows: [
              ['Oclusivas surdas', 'π [p]', 'τ [t]', 'κ [k]', 'Sem aspiração forte: π não é “pʰ” nem “f”.'],
              ['Oclusivas sonoras', 'β [b]', 'δ [d]', 'γ [ɡ] / [ŋ] nasal', 'Na Erasmiana soam como oclusivas; γ ganha valor nasal antes de γ κ ξ χ.'],
              ['Aspiradas surdas', 'φ [pʰ]', 'θ [tʰ]', 'χ [kʰ]', 'Oclusão + sopro audível; na Koiné séc. I já em transição para [f θ x] em muitos contextos.'],
              ['Nasais / líquidas / sibilante', 'μ [m], λ [l]', 'ν [n], ρ [r], σ/ς [s]', 'γ nasal [ŋ]', 'ρ vibrante simples/tap; σ [z] suave antes de sonora em muitas tradições, [s] é sempre aceite.'],
              ['Grafemas duplos', 'ψ = π+σ [ps]', 'ζ = [zd] / [dz]', 'ξ = κ+σ [ks]', 'Contam como encontro consonantal para sílaba e acento; ξ/ψ fecham sílaba com consoante dupla.'],
            ],
            note: 'A tabela apresenta a convenção Erasmiana ensinada nesta trilha. A voz B1 experimental não a reproduz integralmente: lê θ/φ/χ como [θ/f/x], não como as aspiradas acima. O modo Koiné tem regras próprias; consulte o diagnóstico de voz e não tome o áudio B1 como referência final dessas consoantes.',
          },
          examples: [
            { greek: 'λόγος', sourceKind: 'nt', ref: 'Jo 1:1a', strongs: 'G3056', morphCode: 'N-NSM', focus: 'λ ό γ ο ς', note: 'Todas as consoantes simples em ação; repare no ς final.' },
            { greek: 'σάρξ', sourceKind: 'nt', ref: 'Mt 24:22', strongs: 'G4561', morphCode: 'N-NSF', focus: 'σ à frente + ξ (=κσ) + ς final', note: 'Uma palavra curta com três decisões gráficas: σ inicial, ξ duplo e ς depois de ξ.' },
            { greek: 'ψυχή', sourceKind: 'nt', ref: 'Mt 12:18', strongs: 'G5590', morphCode: 'N-NSF', focus: 'ψ (=πσ) inicial + υ + χ + η', note: 'Não salte o [p] de ψ na leitura cuidadosa: [psy.kʰɛː].' },
          ],
        },
        {
          id: 's2-vogais-e-quantidade',
          title: '2. Sete vogais, dois pares breve/longo visíveis e quantidade oculta',
          bodyPt:
            'Das sete letras vocálicas, **ε** e **ο** são graficamente **breves**; **η** e **ω** são graficamente **longas**; **α, ι, υ** podem ser breves ou longas sem sinal tipográfico (a gramática indica ᾱ/ᾰ etc. quando necessário). Na **Erasmiana**, lemos η como [ɛː] aberta longa (distinta de ε [e] e de ι/ει [i]) e ω como [ɔː] aberta longa (distinta de ο [o]); υ lê-se tradicionalmente [y] (como «u» francês) ou [u]/[i] conforme a escola — seja consistente. Na **Koiné reconstruída**, η, ι, ει, υι convergem gradualmente para [i] e ω/ο perdem a oposição de duração. **Por que treinar já η/ε e ω/ο?** Porque a grafia distingue desinências e formas reais: confundir ο com ω ou ε com η apaga pistas morfológicas que verá em GR102.',
          table: {
            title: 'Vogais e valores contrastivos',
            columns: ['Letra', 'Classe', 'Erasmiana (app)', 'Koiné séc. I (app)', 'Exemplo real'],
            rows: [
              ['α', 'breve ou longa', '[a]', '[a]', 'ἀρχή · ἀλήθεια'],
              ['ε', 'sempre breve', '[e]', '[e]', 'Ἐν · θεός'],
              ['η', 'longa', '[ɛː]', '[i]', 'ἀρχῇ · ψυχή · ἦν'],
              ['ι', 'breve ou longa', '[i]', '[i]', 'πίστις · ἀγγελία'],
              ['ο', 'sempre breve', '[o]', '[o]', 'ὁ · λόγος'],
              ['υ', 'breve ou longa', '[y]', '[y] → [i]', 'ψυχή · οὐ'],
              ['ω', 'longa', '[ɔː]', '[o]', 'φῶς · λύω (forma de paradigma)'],
            ],
          },
          examples: [
            { greek: 'ἀλήθεια', sourceKind: 'nt', ref: 'Jo 1:17', strongs: 'G225', morphCode: 'N-NSF', focus: 'η longa + ditongo ει', note: 'Na Erasmiana distingue [ɛː] de [eː/i] em ει; na Koiné aproximam-se.' },
            { greek: 'φῶς', sourceKind: 'nt', ref: 'Mt 4:16', strongs: 'G5457', morphCode: 'N-ASN', focus: 'ω longa sob circunflexo', note: 'Monossílabo tónico com ω longa: não o leia como ο breve.' },
            { greek: 'ἀρχή', sourceKind: 'nt', ref: 'Jo 7:38 (paralelo gráfico em γραφή); lema em Jo 1:1', strongs: 'G746', focus: 'η final longa no lema', note: 'O dicionário cita ἀρχή (com η), não ἀρχε.' },
          ],
        },
        {
          id: 's3-sigma-e-gama-nasal',
          title: '3. Sigma pela posição e gama nasal pela vizinhança',
          bodyPt:
            '**σ / ς é uma só letra** com duas posições: escreva **σ** no início e no meio da palavra (**σοφία**, **κόσμος**, **θεός** tem ς só no fim) e **ς** no fim da palavra gráfica (**λόγος**, **κόσμος**, **χάρις**). Em palavra composta, edições modernas usam normalmente σ dentro do composto. Já **γ antes de γ, κ, ξ, χ** representa uma nasal velar **[ŋ]** (como «n» de *angola* antes de *g*, ou «ng» de *sing*): o primeiro γ fecha a sílaba como nasal e a consoante seguinte inicia a sílaba nova: **ἄγ-γε-λος** [ˈaŋ.ɡe.los], **εὐ-αγ-γέ-λι-ον**, **ἐγ-κρά-τει-α**, **σπλάγ-χνα**. Em **ξ = κ+σ** e **ψ = π+σ**, lembre que uma letra dupla já traz duas consoantes: **σάρξ** = σάρκ-ς fonologicamente.',
          examples: [
            { greek: 'κόσμος', sourceKind: 'nt', ref: 'Mt 13:38', strongs: 'G2889', morphCode: 'N-NSM', focus: 'σ medial e ς final na mesma palavra', note: 'κό-σμος: o primeiro s está dentro da palavra (σ), o segundo termina a palavra (ς).' },
            { greek: 'ἄγγελος', sourceKind: 'nt', ref: 'Mt 1:20', strongs: 'G32', morphCode: 'N-NSM', focus: 'γγ → [ŋɡ]', note: 'Não leia [aɡ.ɡe.los]: o primeiro γ nasaliza-se.' },
            { greek: 'εὐαγγέλιον', sourceKind: 'nt', ref: 'Mt 4:23', strongs: 'G2098', morphCode: 'N-ASN', focus: 'ευ antes de vogal + γγ', note: 'Na Koiné ευ antes de vogal é sonoro [ev]; γγ permanece nasal + oclusiva/fricativa conforme o sistema.' },
            { greek: 'σπλάγχνα', sourceKind: 'nt', ref: 'Lc 1:78', strongs: 'G4698', morphCode: 'N-APN', focus: 'γχ → [ŋkʰ] na Erasmiana', note: 'Palavra de 11 ocorrências no NT (domínio da compaixão/vísceras): exemplo real de γ antes de χ.' },
          ],
        },
        {
          id: 's4-ditongos-subscrito-dierese',
          title: '4. Ditongos próprios, iota subscrito e diérese',
          bodyPt:
            'Um **ditongo próprio** junta duas vogais num **único núcleo silábico**: **αι, ει, οι, υι, αυ, ευ, ηυ, ου**. Quando um acento ou espírito recai sobre ditongo, escreve-se sobre a **segunda** letra (**πνεῦμα**, **οὗτος** em Jo 1:2). Em **αυ, ευ, ηυ**, a Koiné pronuncia o segundo elemento como **[f]** antes de consoante surda ou pausa e **[v]/[β]** antes de vogal ou consoante sonora (daí **εὐ-αγ-γέ-λι-ον** [ev] vs. **αὐτῷ** [af] na forma corrente; aqui αὐτ- antes de τ surda → [af]). Nos **ditongos impróprios** longos antigos αῑ, ηῑ, ωῑ, a escrita posterior coloca o iota **subscrito**: **ᾳ, ῃ, ῳ** (**ἀρχῇ**, **ζωῇ**, **αὐτῷ**, **Γαΐῳ**). O iota subscrito **não cria nova sílaba** nem se lê como ditongo [ai]/[ei]/[oi] pleno na leitura comum: **ἀρχῇ** lê-se [ar.kʰɛː]. O sinal de **diérese (¨)** faz o contrário do ditongo: separa duas vogais (**Γαΐῳ** = Γα-ΐ-ῳ; **Ἠσαΐας** = Ἠ-σα-ΐ-ας).',
          table: {
            title: 'Ditongos principais nos dois sistemas de pronúncia',
            columns: ['Grafia', 'Erasmiana (app)', 'Koiné séc. I (app)', 'Ocorrência nesta lição'],
            rows: [
              ['αι', '[ai]', '[e]', 'καί · αἱ (1 Jo 1:1)'],
              ['ει', '[eː] ~ [ei]', '[i]', 'ἀλήθεια · ἀληθείᾳ'],
              ['οι', '[oi]', '[y] → [i]', 'τοῖς (1 Jo 1:1)'],
              ['ου', '[uː]', '[u]', 'λόγου (1 Jo 1:1) · οὐκ (1 Jo 1:5)'],
              ['αυ / ευ / ηυ', '[au] / [eu] / [ɛːu]', '[af~av] / [ef~ev] / [if~iv]', 'αὐτῷ (Jo 1:4) · εὐαγγέλιον (Mt 4:23)'],
              ['ᾳ / ῃ / ῳ (subscrito)', '[aː] / [ɛː] / [ɔː]', '[a] / [i] / [o]', 'ἀρχῇ (Jo 1:1) · ζωῇ (1 Jo 1:1) · αὐτῷ (Jo 1:4)'],
            ],
          },
          examples: [
            { greek: 'ἀρχῇ', sourceKind: 'nt', ref: 'Jo 1:1a', strongs: 'G746', morphCode: 'N-DSF', focus: 'η com iota subscrito + circunflexo', note: 'Duas sílabas (ἀρ-χῇ), não três; o subscrito é pista histórica de dativo.' },
            { greek: 'πνεῦμα', sourceKind: 'nt', ref: 'Mt 3:16', strongs: 'G4151', morphCode: 'N-ASN', focus: 'ataque πν + ευ com circunflexo', note: 'Duas sílabas: πνεῦ-μα; o circunflexo está no ú (2.º elemento do ditongo).' },
            { greek: 'Γαΐῳ', sourceKind: 'nt', ref: '3 Jo 1:1', strongs: 'G1050', morphCode: 'N-DSM', focus: 'diérese em ΐ + subscrito em ῳ', note: 'Γα-ΐ-ῳ: três sílabas porque o trema separa α de ι.' },
          ],
        },
        {
          id: 's5-espiritos-acento-primeiras-formas',
          title: '5. Espíritos, acento e primeiras pistas morfológicas em Jo 1:1 e 1 Jo 1:5',
          bodyPt:
            'Toda palavra iniciada por **vogal ou ditongo** traz **espírito brando (᾿)** ou **áspero (῾)** sobre a vogal única ou a segunda vogal do ditongo; **ρ** inicial leva áspero (**ῥ**). Na Erasmiana, o áspero acrescenta **[h]** (**ὁ** [ho], **ἡ** [hɛː], **ὅτι** [ho.ti]); o brando não acrescenta consoante (**Ἐν** [en], **ἀρχῇ** [ar.kʰɛː], **ἦν** [ɛːn] — **atenção: ἦν tem espírito brando**, não se lê *hên*). Na Koiné o áspero já não soa [h]. O acento (**agudo ´**, **circunflexo ῀**, **grave `**) marca a sílaba tónica: nesta fase leia agudo e circunflexo com realce tónico claro, alongando naturalmente a vogal longa sob circunflexo (**φῶς**, **ἀρχῇ**). Ao mesmo tempo, comece a **olhar para as desinências sem as decorar fora do texto**: em **ὁ λόγος** (sujeito: «o Verbo»), **-ς** marca nominativo singular masculino; em **τὸν θεόν** depois de **πρός**, **-ν** marca acusativo («para junto de Deus / com Deus»); em **ἀρχῇ** (com **ἐν**), **-ῃ** marca dativo/locativo («no princípio»); em **ἀπ’ ἀρχῆς** (1 Jo 1:1), **-ῆς** marca genitivo («desde o princípio»); **ἦν** é imperfeito 3.ª sg. de **εἰμί** («era / existia»), enquanto **ἐστιν** é presente 3.ª sg. («é»), com **ν móvel** frequente antes de consoante ou pausa na Koiné.',
          table: {
            title: 'Primeiro contraste funcional observado no texto (antecipação de GR102)',
            columns: ['Forma real', 'Lema', 'Segmentação observável', 'Pista funcional no contexto', 'Referência'],
            rows: [
              ['λόγος', 'λόγος (G3056)', 'λόγ-ο-ς', 'Nominativo sg. masc.: sujeito de ἦν', 'Jo 1:1a'],
              ['θεόν', 'θεός (G2316)', 'θε-ό-ν (tema θεο-)', 'Acusativo sg. masc.: complemento de πρός', 'Jo 1:1b'],
              ['ἀρχῇ', 'ἀρχή (G746)', 'ἀρχ-ῇ', 'Dativo sg. fem. com ἐν: esfera/tempo «no princípio»', 'Jo 1:1a'],
              ['ἀρχῆς', 'ἀρχή (G746)', 'ἀρχ-ῆς', 'Genitivo sg. fem. com ἀπό (elidido ἀπ’): ponto de partida', '1 Jo 1:1'],
              ['ἦν / ἐστιν', 'εἰμί (G1510)', 'ἦ-ν / ἐστι-ν', 'Imperfeito («era») vs. presente («é») 3.ª sg.', 'Jo 1:1a · 1 Jo 1:5b'],
            ],
            note: 'Ainda não precisa dominar os paradigmas completos: o objetivo é educar o olhar para fins de palavra desde o dia 1.',
          },
          examples: [
            { greek: 'ἦν', sourceKind: 'nt', ref: 'Jo 1:1a', strongs: 'G1510', morphCode: 'V-IAI-3S', focus: 'espírito brando + η + ν', note: 'Lê-se [ɛːn] na Erasmiana; significa «era/estava/existia» (3.ª sg. impf. de εἰμί).' },
            { greek: 'θεόν', sourceKind: 'nt', ref: 'Jo 1:1b', strongs: 'G2316', morphCode: 'N-ASM', focus: 'τὸν θεόν após πρός', note: 'O acento agudo em θεό-ν mantém-se agudo (não vira grave) porque segue outra palavra na mesma oração.' },
            { greek: 'ἐστιν', sourceKind: 'nt', ref: '1 Jo 1:5b', strongs: 'G1510', morphCode: 'V-PAI-3S', focus: 'presente 3.ª sg. + ν móvel', note: 'Também aparece ἔστιν com acento recessivo no início de 1 Jo 1:5: mesma forma verbal, posição enfática inicial.' },
          ],
        },
      ],
      traps: [
        {
          id: 't1-sigma',
          competencyId: 'gr101.phon.consonants',
          wrong: 'Escrever *κόσμοσ* ou *θεόσ* com σ no fim; ou *ςοφία* com ς no início.',
          right: 'κόσμος · θεός · σοφία: σ dentro/no início; ς apenas no final da palavra.',
          why: 'σ e ς são alógrafos posicionais do mesmo grafema; o erro revela leitura letra por letra sem atenção à fronteira da palavra.',
          coachScript: 'Peça ao estudante que trace um pequeno arco no fim de cada palavra antes de escrever: «O s fecha a palavra? Então usa ς; se ainda há letra depois dele na mesma palavra, usa σ.» Depois releia κόσμος e θεός em voz alta.',
        },
        {
          id: 't2-gamma',
          competencyId: 'gr101.phon.gamma_nasal',
          wrong: 'Ler ἄγγελος como [aɡ.ɡe.los] ou transliterar mecanicamente *aggelos* sem perceber o nasal.',
          right: 'ἄγ-γε-λος: [ˈaŋ.ɡe.los] (Erasmiana) / [ˈaŋ.ɟe.los] ~ [ˈaɲ.ɟe.los] (Koiné); γγ, γκ, γξ, γχ têm primeiro γ nasal.',
          why: 'Antes de outra velar, o ponto de articulação do primeiro γ assimila-se à nasal velar; é regra fonológica regular, não exceção de uma palavra.',
          coachScript: 'Peça que sustente «n» de *anga* antes de soltar o segundo g: «Feche com o primeiro γ como nasal [ŋ] e só depois articule o segundo γ. Aplique o mesmo gesto em ἐγκράτεια (γκ) e σπλάγχνα (γχ).»',
        },
        {
          id: 't3-subscrito',
          competencyId: 'gr101.phon.diphthongs',
          wrong: 'Ler ἀρχῇ em três sílabas (*ar-kʰe-i*) ou pronunciar o iota subscrito como vogal cheia separada.',
          right: 'ἀρ-χῇ: duas sílabas; ῃ é η longa com iota subscrito histórico ([ɛː] na Erasmiana, [i] na Koiné).',
          why: 'O subscrito regista um antigo ditongo longo que deixou de ter segundo pulso vocálico; graficamente é pista morfológica importante (dativo), não nova sílaba.',
          coachScript: 'Cubra o iota subscrito com um dedo e leia ἀρχη em duas sílabas; descubra o subscrito e explique: «Ele fica escrito para a gramática e para a história, mas a boca faz um só núcleo longo.»',
        },
        {
          id: 't4-diaeresis',
          competencyId: 'gr101.phon.diphthongs',
          wrong: 'Fundir Γαΐῳ em duas sílabas como se αι fosse ditongo.',
          right: 'Γα-ΐ-ῳ: três sílabas; o trema (¨) em ΐ manda separar α de ι.',
          why: 'Diérese e ditongo têm funções opostas: o ditongo une num núcleo; o trema separa dois núcleos.',
          coachScript: 'Mostre primeiro και (1 núcleo ditongal) e depois Γαΐῳ: «Vê os dois pontinhos sobre ι? Eles são um sinal de “separar aqui”. Bata uma sílaba por pulso: Γα · ΐ · ῳ.»',
        },
        {
          id: 't5-en-espirito',
          competencyId: 'gr101.phon.breathings_accents',
          wrong: 'Ler ἦν com [h] inicial por associar todo η inicial a «hê», ou confundir ἦν («era») com ἐστιν («é»).',
          right: 'ἦν traz espírito brando: [ɛːn] (sem h) e é imperfeito 3.ª sg.; ἐστιν/ἔστιν é presente 3.ª sg.',
          why: 'A direção do espírito distingue áspero (῾ = [h] na Erasmiana) de brando (᾿ = sem [h]); e tempo/aspeto de εἰμί altera a leitura temporal da oração.',
          coachScript: 'Compare lado a lado ἡ (áspero → [hɛː]) e ἦν (brando → [ɛːn]). Peça que traduza primeiro só o verbo antes da frase inteira: «Era ou é? Só depois junte ὁ λόγος.»',
        },
        {
          id: 't6-moderno-vs-erasmiano',
          competencyId: 'gr101.phon.vowels',
          wrong: 'Aplicar sem critério a pronúncia moderna (ι, η, ει, υ todas [i]; β=[v], δ=[ð]) quando o objetivo declarado é leitura Erasmiana, ou tratar um sistema como “errado” por não ser o outro.',
          right: 'Declare o sistema antes de ler: na Erasmiana preserve contrastes pedagógicos (η [ɛː], ω [ɔː], φ/θ/χ aspiradas); na Koiné séc. I aplique iotacismo progressivo e fricativas reconstruídas.',
          why: 'São modelos com finalidades diferentes: a Erasmiana maximiza distinções gráficas para aprendizagem; a reconstrução histórica aproxima a fonologia do séc. I. Misturá-los aleatoriamente gera ortografia instável.',
          coachScript: 'Pergunte: «Qual sistema escolheste para esta leitura e porquê?» Faça ler θεός e ἀλήθεια duas vezes — uma em cada sistema — mantendo a mesma grafia politónica.',
        },
      ],
    },

    // BLOCO 3 — Ouvir, ecoar e ler em voz alta (desde o dia 1)
    voz_alta: {
      instructionsPt:
        'Rotina em 3 passos por item: (1) **Ouça** uma vez sem falar, olhando para os sinais; (2) **Ouça mais devagar** e repita em eco imediato; (3) **Leia sozinho** sem áudio e marque honestamente a sua leitura (1 = precisei de modelo, 2 = li com pausa, 3 = li fluente e correto). Toque em IPA/sílabas só para conferir depois de tentar.',
      items: [
        { id: 'ra1', greek: 'ἡ · ἦν · ἐν', sourceKind: 'paradigm', focus: 'Contraste: espírito áspero vs. brando e η vs. ε', competencyId: 'gr101.phon.breathings_accents', echoTip: 'Na Erasmiana: ἡ = [hɛː], ἦν = [ɛːn] (sem h), ἐν = [en].' },
        { id: 'ra2', greek: 'λόγος · κόσμος · θεός', sourceKind: 'paradigm', focus: 'Sigma final ς vs. medial σ e o breve', competencyId: 'gr101.phon.consonants', echoTip: 'Bata duas sílabas por palavra; em κόσμος veja σ dentro e ς no fim.' },
        { id: 'ra3', greek: 'ἄγγελος · ἀγγελία', sourceKind: 'paradigm', focus: 'Gama nasal γγ', competencyId: 'gr101.phon.gamma_nasal', echoTip: 'Sustente [ŋ] antes de [ɡ]: ἄγ-γε-λος · αγ-γε-λί-α.' },
        { id: 'ra4', greek: 'ἀλήθεια · φῶς · ψυχή', sourceKind: 'paradigm', focus: 'η longa, ditongo ει, ω longa, ψ e χ aspirada', competencyId: 'gr101.phon.vowels', echoTip: 'Não achate η em ε nem ω em ο quando ler em Erasmiana.' },
        { id: 'ra5', greek: 'Ἐν ἀρχῇ ἦν ὁ λόγος', sourceKind: 'nt', ref: 'Jo 1:1a', verseId: 'JHN.1.1', focus: 'Frase inteira em dois blocos de sentido', competencyId: 'gr101.phon.breathings_accents', echoTip: 'Agrupe: Ἐν ἀρχῇ | ἦν ὁ λόγος. Respeite ῃ (subscrito) e ἦν brando.' },
        { id: 'ra6', greek: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν', sourceKind: 'nt', ref: 'Jo 1:1b', verseId: 'JHN.1.1', focus: 'Fluência com πρός + acusativo', competencyId: 'gr101.lex.john1_core', echoTip: 'πρὸς leva grave antes de palavra seguinte; θεόν mantém agudo.' },
        { id: 'ra7', greek: 'ὁ θεὸς φῶς ἐστιν', sourceKind: 'nt', ref: '1 Jo 1:5b', verseId: '1JN.1.5', focus: 'Presente ἐστιν e predicativo sem artigo φῶς', competencyId: 'gr101.lex.john1_core', echoTip: 'Leia com pausa leve: ὁ θεός | φῶς ἐστιν.' },
      ],
    },

    // BLOCO 4 — 12 lemas de alta frequência reais (todos ≥55× no NT), ligados ao SM-2
    lexico: {
      band: 'Ano 1 · Faixa ≥50×→≥35× (nesta lição: todos com ≥55 ocorrências reais no NT)',
      items: [
        { strongs: 'G3588', lemma: 'ὁ', freqNT: 19769, glossPt: 'o, a, os, as (artigo)', posPt: 'Artigo', phoneticNote: 'ὁ/οἱ com áspero [ho]; ἡ [hɛː]; τό sem espírito [to].', exampleRef: 'Jo 1:1a', exampleGreek: 'ὁ λόγος', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G2532', lemma: 'καί', freqNT: 8973, glossPt: 'e, também, até mesmo', posPt: 'Conjunção', phoneticNote: 'Ditongo αι: [kai] Erasmiana, [ke] Koiné.', exampleRef: 'Jo 1:1b', exampleGreek: 'καὶ ὁ λόγος', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G1722', lemma: 'ἐν', freqNT: 2733, glossPt: 'em, no/na, por meio de', posPt: 'Preposição (+ dativo)', phoneticNote: 'Espírito brando + ε breve: [en]; proclítico sem acento próprio.', exampleRef: 'Jo 1:1a', exampleGreek: 'Ἐν ἀρχῇ', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G1510', lemma: 'εἰμί', freqNT: 2456, glossPt: 'ser, estar, existir', posPt: 'Verbo', phoneticNote: 'Lema com ditongo ει; formas do texto: ἦν [ɛːn] impf., ἐστιν [es.tin] pres.', exampleRef: 'Jo 1:1a · 1 Jo 1:5b', exampleGreek: 'ἦν ὁ λόγος · φῶς ἐστιν', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G4314', lemma: 'πρός', freqNT: 696, glossPt: 'para, em direção a, junto de, com', posPt: 'Preposição (aqui + acusativo)', phoneticNote: 'ς final; πρός → πρὸς com grave antes de τὸν.', exampleRef: 'Jo 1:1b', exampleGreek: 'πρὸς τὸν θεόν', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G3056', lemma: 'λόγος', freqNT: 330, glossPt: 'palavra, mensagem, discurso, Verbo', posPt: 'Substantivo masc. 2.ª decl.', phoneticNote: 'λό-γος: dois ο breves, γ [ɡ], ς final.', exampleRef: 'Jo 1:1a · 1 Jo 1:1', exampleGreek: 'ὁ λόγος · τοῦ λόγου τῆς ζωῆς', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G2316', lemma: 'θεός', freqNT: 1307, glossPt: 'Deus, divindade', posPt: 'Substantivo masc. 2.ª decl.', phoneticNote: 'θ [tʰ] Erasmiana / [θ] Koiné; acusativo θεόν.', exampleRef: 'Jo 1:1b · 1 Jo 1:5b', exampleGreek: 'τὸν θεόν · ὁ θεός', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G746', lemma: 'ἀρχή', freqNT: 55, glossPt: 'princípio, origem; (pl.) autoridades', posPt: 'Substantivo fem. 1.ª decl.', phoneticNote: 'χ aspirada + η longa; dativo ἀρχῇ, genitivo ἀρχῆς.', exampleRef: 'Jo 1:1a · 1 Jo 1:1', exampleGreek: 'Ἐν ἀρχῇ · ἀπ’ ἀρχῆς', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G32', lemma: 'ἄγγελος', freqNT: 175, glossPt: 'mensageiro, anjo', posPt: 'Substantivo masc. 2.ª decl.', phoneticNote: 'γγ → [ŋɡ]; sentido humano ou celestial vem do contexto, não da etimologia isolada.', exampleRef: 'Mt 1:20 · cf. ἀγγελία 1 Jo 1:5', exampleGreek: 'ἄγγελος', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G225', lemma: 'ἀλήθεια', freqNT: 109, glossPt: 'verdade, realidade, fidelidade', posPt: 'Substantivo fem. 1.ª decl.', phoneticNote: 'ἀ-λή-θει-α: quatro sílabas; η longa + ει ditongo.', exampleRef: 'Jo 1:17 · 3 Jo 1:1', exampleGreek: 'ἀλήθεια · ἐν ἀληθείᾳ', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G5457', lemma: 'φῶς', freqNT: 72, glossPt: 'luz', posPt: 'Substantivo neutro 3.ª decl. (gen. φωτός)', phoneticNote: 'Monossílabo com ω longa sob circunflexo; φ aspirada.', exampleRef: 'Jo 1:4 · 1 Jo 1:5b', exampleGreek: 'τὸ φῶς · ὁ θεὸς φῶς ἐστιν', competencyId: 'gr101.lex.john1_core' },
        { strongs: 'G2222', lemma: 'ζωή', freqNT: 135, glossPt: 'vida', posPt: 'Substantivo fem. 1.ª decl.', phoneticNote: 'ζ [zd/dz] + ω longa + η longa; ζωὴ com grave antes de ἦν.', exampleRef: 'Jo 1:4 · 1 Jo 1:1', exampleGreek: 'ἡ ζωή · τῆς ζωῆς', competencyId: 'gr101.lex.john1_core' },
      ],
    },

    // BLOCO 5 — 12 itens de análise decomposta (fonológica + primeiras decomposições morfológicas)
    analise: {
      items: [
        {
          id: 'p1-logos', surface: 'λόγος', sourceKind: 'nt', ref: 'Jo 1:1a', strongs: 'G3056', morphCode: 'N-NSM', kind: 'morphological',
          promptPt: 'Observe λόγος em ὁ λόγος (Jo 1:1a) e decomponha a forma.', competencyId: 'gr101.morph.first_forms', trapId: 't1-sigma',
          segments: [
            { text: 'λόγ', role: 'Raiz lexical', explanation: 'Núcleo de sentido de λόγος («palavra/mensagem»), com acento na penúltima sílaba nesta forma.' },
            { text: 'ο', role: 'Vogal temática / tema', explanation: 'Vogal característica do tema da 2.ª declinação (tema λογο-).' },
            { text: 'ς', role: 'Desinência nominativo sg. masc.', explanation: 'Marca de nominativo singular -ς (grafada ς por estar no fim da palavra): aqui identifica o sujeito de ἦν.' },
          ],
          question: 'O que justificam ao mesmo tempo o -ς e o artigo ὁ em ὁ λόγος?',
          options: ['Objeto direto no acusativo plural', 'Nominativo singular masculino: função de sujeito na oração', 'Dativo feminino com ἐν', 'Imperfeito verbal 3.ª pessoa'],
          correctIndex: 1,
          answerSummaryPt: 'λόγ-ο-ς = nominativo sg. masc. de λόγος; ς final e concordância com ὁ.',
        },
        {
          id: 'p2-theon', surface: 'θεόν', sourceKind: 'nt', ref: 'Jo 1:1b', strongs: 'G2316', morphCode: 'N-ASM', kind: 'morphological',
          promptPt: 'Compare θεός com τὸν θεόν depois de πρός (Jo 1:1b).', competencyId: 'gr101.morph.first_forms',
          segments: [
            { text: 'θε', role: 'Raiz lexical', explanation: 'Base de θεός (tema θεο-), iniciada por θ aspirada.' },
            { text: 'ό', role: 'Vogal temática tónica', explanation: 'Vogal do tema 2.ª declinação; ao entrar -ν, o acento permanece agudo porque a oração continua.' },
            { text: 'ν', role: 'Desinência acusativo sg. masc.', explanation: 'Marca de acusativo singular (-ν), exigido aqui por πρός e concordando com τὸν.' },
          ],
          question: 'Qual mudança formal e funcional separa θεός de τὸν θεόν?',
          options: ['Apenas ortografia opcional; a função é idêntica', 'Passa a vocativo para chamar alguém', 'Recebe -ν de acusativo singular e concorda com τὸν após πρός', 'Fica feminino por causa de θ'],
          correctIndex: 2,
          answerSummaryPt: 'θε-ό-ν: acusativo sg. masc. de θεός, complemento de πρός.',
        },
        {
          id: 'p3-arche', surface: 'ἀρχῇ', sourceKind: 'nt', ref: 'Jo 1:1a', strongs: 'G746', morphCode: 'N-DSF', kind: 'morphological',
          promptPt: 'Decomponha ἀρχῇ em Ἐν ἀρχῇ (Jo 1:1a), olhando para o iota subscrito.', competencyId: 'gr101.morph.first_forms', trapId: 't3-subscrito',
          segments: [
            { text: 'ἀρχ', role: 'Tema nominal', explanation: 'Tema de ἀρχή, com espírito brando sobre α e χ aspirada.' },
            { text: 'ῇ', role: 'Desinência dativo sg. fem.', explanation: 'η longa com iota subscrito e circunflexo: dativo singular da 1.ª declinação (η pura após χ). Um só núcleo silábico.' },
          ],
          question: 'Quantas sílabas faladas tem ἀρχῇ e que pista dá o iota subscrito?',
          options: ['Três sílabas; indica plural', 'Duas sílabas; o subscrito marca historicamente o dativo singular sem criar sílaba extra', 'Uma sílaba; indica verbo', 'Duas sílabas; o subscrito lê-se sempre [i] cheio separado'],
          correctIndex: 1,
          answerSummaryPt: 'ἀρ-χῇ: 2 sílabas; -ῃ = dativo sg. fem. com ἐν.',
        },
        {
          id: 'p4-arches', surface: 'ἀρχῆς', sourceKind: 'nt', ref: '1 Jo 1:1', strongs: 'G746', morphCode: 'N-GSF', kind: 'morphological',
          promptPt: 'Em 1 Jo 1:1 lemos ἀπ’ ἀρχῆς. Compare com ἀρχῇ.', competencyId: 'gr101.morph.first_forms',
          segments: [
            { text: 'ἀρχ', role: 'Tema nominal', explanation: 'Mesmo tema de ἀρχή.' },
            { text: 'ῆ', role: 'Vogal longa tónica da desinência', explanation: 'η longa sob circunflexo, agora sem iota subscrito.' },
            { text: 'ς', role: 'Marca de genitivo singular', explanation: 'ς final na desinência -ης da 1.ª declinação: genitivo singular após ἀπό (elidido ἀπ’).' },
          ],
          question: 'Que par de sinais distingue ἀρχῆς de ἀρχῇ?',
          options: ['-ῆς com ς final e sem subscrito → genitivo sg.; -ῃ com subscrito e sem ς → dativo sg.', 'Nenhum: são grafias livres equivalentes', 'ἀρχῆς é plural neutro; ἀρχῇ é verbo', 'A diferença é só de espírito inicial'],
          correctIndex: 0,
          answerSummaryPt: 'ἀρχ-ῆς = genitivo sg. fem. (com ἀπ’); contraste direto com dativo ἀρχ-ῇ.',
        },
        {
          id: 'p5-en', surface: 'ἦν', sourceKind: 'nt', ref: 'Jo 1:1a', strongs: 'G1510', morphCode: 'V-IAI-3S', kind: 'morphological',
          promptPt: 'Analise ἦν (Jo 1:1a) sem antecipar todo o paradigma de εἰμί.', competencyId: 'gr101.phon.breathings_accents', trapId: 't5-en-espirito',
          segments: [
            { text: 'ἦ', role: 'Núcleo verbal com aumento histórico', explanation: 'η longa com espírito brando e circunflexo: forma monossílaba do imperfeito de εἰμí (raiz histórica ἐσ-). Sem [h] inicial.' },
            { text: 'ν', role: 'Desinência secundária 3.ª sg.', explanation: 'Fecho consonantal da 3.ª pessoa do singular no imperfeito ativo ἦν.' },
          ],
          question: 'Como se lê e traduz ἦν em Ἐν ἀρχῇ ἦν ὁ λόγος?',
          options: ['[hɛːn], «é» (presente)', '[ɛːn], «era / existia» (imperfeito 3.ª sg.)', '[en], «será» (futuro)', '[ɛː], primeira pessoa «eu era»'],
          correctIndex: 1,
          answerSummaryPt: 'ἦν = [ɛːn] (brando), imperfeito indicativo ativo 3.ª sg. de εἰμί: «era/existia».',
        },
        {
          id: 'p6-aggelos', surface: 'ἄγγελος', sourceKind: 'nt', ref: 'Mt 1:20', strongs: 'G32', morphCode: 'N-NSM', kind: 'phonological',
          promptPt: 'Separe as sílabas e explique cada γ de ἄγγελος.', competencyId: 'gr101.phon.gamma_nasal', trapId: 't2-gamma',
          segments: [
            { text: 'ἄγ', role: '1.ª sílaba fechada por γ nasal', explanation: 'γ antes de γ realiza-se como nasal velar [ŋ]; α recebe agudo e espírito brando.' },
            { text: 'γε', role: '2.ª sílaba', explanation: 'O segundo γ é oclusivo [ɡ] (Erasmiana) seguido de ε breve.' },
            { text: 'λος', role: '3.ª sílaba', explanation: 'λ + ο breve + ς final: [los].' },
          ],
          question: 'Qual leitura Erasmiana respeita a divisão silábica e a regra do γ nasal?',
          options: ['[ˈaɡ.ɡe.los]', '[ˈaŋ.ɡe.los]', '[aŋɡ.ˈe.los]', '[ˈan.tse.los]'],
          correctIndex: 1,
          answerSummaryPt: 'ἄγ-γε-λος → [ˈaŋ.ɡe.los]: primeiro γ = [ŋ], segundo γ = [ɡ].',
        },
        {
          id: 'p7-euaggelion', surface: 'εὐαγγέλιον', sourceKind: 'nt', ref: 'Mt 4:23', strongs: 'G2098', morphCode: 'N-ASN', kind: 'phonological',
          promptPt: 'Leia εὐαγγέλιον prestando atenção a ευ e a γγ.', competencyId: 'gr101.phon.diphthongs',
          segments: [
            { text: 'εὐ', role: '1.ª sílaba: ditongo ευ', explanation: 'Erasmiana [eu]; Koiné [ev] porque segue vogal (α).' },
            { text: 'αγ', role: '2.ª sílaba fechada por γ nasal', explanation: 'O primeiro γ de γγ fecha a sílaba como [ŋ].' },
            { text: 'γέ', role: '3.ª sílaba tónica', explanation: 'Segundo γ + ε com agudo.' },
            { text: 'λι', role: '4.ª sílaba', explanation: 'λ + ι.' },
            { text: 'ον', role: '5.ª sílaba / desinência neutra', explanation: 'ο + ν: acusativo (ou nominativo) singular neutro em -ον.' },
          ],
          question: 'Por que em Koiné εὐαγγέλιον começa por [ev] e não [ef]?',
          options: ['Porque todo ευ é sempre [ev]', 'Porque ευ está antes de vogal (α), contexto sonoro', 'Por causa do acento agudo em γέ', 'Porque γγ transforma f em v'],
          correctIndex: 1,
          answerSummaryPt: 'εὐ-αγ-γέ-λι-ον: ευ antes de vogal → sonoro [ev] na Koiné; γγ → nasal + segundo γ.',
        },
        {
          id: 'p8-aletheia', surface: 'ἀλήθεια', sourceKind: 'nt', ref: 'Jo 1:17', strongs: 'G225', morphCode: 'N-NSF', kind: 'phonological',
          promptPt: 'Conte núcleos vocálicos e localize o acento em ἀλήθεια.', competencyId: 'gr101.phon.vowels',
          segments: [
            { text: 'ἀ', role: '1.ª sílaba', explanation: 'α breve com espírito brando.' },
            { text: 'λή', role: '2.ª sílaba tónica', explanation: 'λ + η longa [ɛː] na Erasmiana, com agudo.' },
            { text: 'θει', role: '3.ª sílaba', explanation: 'θ aspirada + ditongo ει (um só núcleo).' },
            { text: 'α', role: '4.ª sílaba / desinência', explanation: 'α final da 1.ª declinação após ι (coluna α pura).' },
          ],
          question: 'Quantas sílabas tem ἀλήθεια e qual é a tónica?',
          options: ['3 sílabas: ἀ-λή-θεια, tónica θεια', '4 sílabas: ἀ-λή-θει-α, tónica λή', '5 sílabas: separa ε de ι', '4 sílabas: ἀ-λη-θε-ι-α sem ditongo'],
          correctIndex: 1,
          answerSummaryPt: 'ἀ-λή-θει-α: 4 sílabas; ει forma um só núcleo; tónica em λή.',
        },
        {
          id: 'p9-pneuma', surface: 'πνεῦμα', sourceKind: 'nt', ref: 'Mt 3:16', strongs: 'G4151', morphCode: 'N-ASN', kind: 'phonological',
          promptPt: 'Observe o ataque inicial πν e o circunflexo de πνεῦμα.', competencyId: 'gr101.phon.diphthongs',
          segments: [
            { text: 'πνεῦ', role: '1.ª sílaba tónica', explanation: 'πν formam ataque consonantal único (oclusiva + nasal); ευ é ditongo e o circunflexo escreve-se no segundo elemento (ῦ).' },
            { text: 'μα', role: '2.ª sílaba / pista de 3.ª decl.', explanation: 'μ + α: desinência neutra em -α de substantivos com tema em -ματ-.' },
          ],
          question: 'Qual divisão silábica está correta?',
          options: ['π-νε-ῦ-μα (3 sílabas)', 'πνεῦ-μα (2 sílabas, ataque πν e ditongo ευ)', 'πνε-ῦμα com acento na última', 'πν-εῦμ-α'],
          correctIndex: 1,
          answerSummaryPt: 'πνεῦ-μα: 2 sílabas; πν inicia junto a sílaba e ευ é um núcleo só.',
        },
        {
          id: 'p10-kosmos', surface: 'κόσμος', sourceKind: 'nt', ref: 'Mt 13:38', strongs: 'G2889', morphCode: 'N-NSM', kind: 'phonological',
          promptPt: 'Compare os dois s de κόσμος.', competencyId: 'gr101.phon.consonants', trapId: 't1-sigma',
          segments: [
            { text: 'κό', role: '1.ª sílaba tónica', explanation: 'κ surda + ο breve com agudo.' },
            { text: 'σμος', role: '2.ª sílaba', explanation: 'Começa com σ medial (ainda há letras na palavra) e termina com ς final: σ...ς na mesma sílaba.' },
          ],
          question: 'Por que κόσμος contém tanto σ como ς?',
          options: ['São duas consoantes diferentes ([s] e [z])', 'σ marca o meio da palavra e ς marca a fronteira final da mesma letra', 'ς indica sempre genitivo', 'σ final só se usa em maiúsculas'],
          correctIndex: 1,
          answerSummaryPt: 'κό-σμος: σ no interior e ς no fim — mesma letra, posições diferentes.',
        },
        {
          id: 'p11-sarx', surface: 'σάρξ', sourceKind: 'nt', ref: 'Mt 24:22', strongs: 'G4561', morphCode: 'N-NSF', kind: 'phonological',
          promptPt: 'Leia σάρξ atentando para ξ e para o ς seguinte.', competencyId: 'gr101.phon.consonants',
          segments: [
            { text: 'σάρξ', role: 'Monossílabo tónico', explanation: 'σ inicial + α com agudo + ρ + ξ (= κσ) + ς final: cadeia consonantal final densa numa só sílaba.' },
          ],
          question: 'O que representa ξ na leitura de σάρξ?',
          options: ['Uma vogal longa', 'Apenas [s]', 'Encontro κ+σ ([ks]); segue-se ainda ς final da desinência', 'Aspirada equivalente a χ'],
          correctIndex: 2,
          answerSummaryPt: 'σάρξ é monossílaba: ξ = [ks] e ς encerra a palavra.',
        },
        {
          id: 'p12-gaios', surface: 'Γαΐῳ', sourceKind: 'nt', ref: '3 Jo 1:1', strongs: 'G1050', morphCode: 'N-DSM', kind: 'phonological',
          promptPt: 'Distinga diérese e iota subscrito em Γαΐῳ (3 Jo 1:1).', competencyId: 'gr101.phon.diphthongs', trapId: 't4-diaeresis',
          segments: [
            { text: 'Γα', role: '1.ª sílaba', explanation: 'Γ maiúscula + α separada de ι pela diérese.' },
            { text: 'ΐ', role: '2.ª sílaba tónica', explanation: 'ι com trema + agudo: vogal própria, não fundida com α.' },
            { text: 'ῳ', role: '3.ª sílaba', explanation: 'ω com iota subscrito: um único núcleo longo, dativo singular.' },
          ],
          question: 'Quantas sílabas tem Γαΐῳ?',
          options: ['Duas: Γαι-ῳ', 'Três: Γα-ΐ-ῳ', 'Quatro: Γα-ΐ-ω-ι', 'Uma: nome monossilábico'],
          correctIndex: 1,
          answerSummaryPt: 'Γα-ΐ-ῳ: 3 sílabas (trema separa α/ι; subscrito não separa ω).',
        },
      ],
    },

    // BLOCO 6 — Caderno de exercícios: GR→PT às cegas + rubrica + chave comentada; PT→GR; explicar-forma
    workbook: {
      grToPt: [
        {
          id: 'w-gp1', verseId: 'JHN.1.1', ref: 'Jo 1:1a', greek: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
          taskPt: 'Traduza para português claro **sem olhar para a chave**. Depois assinale na rubrica apenas o que a sua frase realmente exprime.',
          competencyId: 'gr101.lex.john1_core',
          hints: [
            'ἐν + dativo ἀρχῇ situa a cena; ἦν é 3.ª sg. do imperfeito de εἰμί.',
            'ὁ λόγος está no nominativo: é sobre ele que se afirma a existência no princípio.',
          ],
          rubric: [
            { id: 'r1', labelPt: 'Situação inicial: «No princípio / Em princípio» (Ἐν ἀρχῇ)', required: true },
            { id: 'r2', labelPt: 'Imperfeito de existência/ser: «havia / era / existia» (ἦν), não futuro nem ordem', required: true },
            { id: 'r3', labelPt: 'Sujeito identificado: «o Verbo / a Palavra / o Logos» (ὁ λόγος)', required: true },
            { id: 'r4', labelPt: 'Sem acrescentar «Deus criou» ou outra ação ausente da oração grega', required: false },
          ],
          referencePt: 'No princípio era o Verbo.',
          alternativesPt: [
            { text: 'Em princípio, existia o Verbo / a Palavra.', whenValid: 'Legítimo: realça ἦν como existência e ecoa Gn 1:1 (LXX ἐν ἀρχῇ).' },
            { text: 'No princípio já existia a Palavra.', whenValid: 'Legítimo no contexto de Jo 1:1–2: «já» explicita a continuidade sugerida pelo imperfeito em contraste com o que veio a ser.' },
          ],
          commentaryPt: 'Ἐν ἀρχῇ (sem artigo no grego) não precisa de «num» indefinido: em português idiomático usa-se «no princípio». ἦν é imperfeito: apresenta a existência do λόγος em curso no ponto de partida, sem afirmar um início do próprio λόγος. Traduzir λόγος por «Verbo» (tradição teológica) ou «Palavra» (sentido lexical comunicativo) exige coerência com o público-alvo; «Logos» transliterado sem nota deixa o leitor português sem sentido.',
        },
        {
          id: 'w-gp2', verseId: 'JHN.1.1', ref: 'Jo 1:1b', greek: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν',
          taskPt: 'Traduza às cegas, prestando atenção à relação expressa por πρός + acusativo.',
          competencyId: 'gr101.lex.john1_core',
          hints: [
            'Repita o que já sabe: ὁ λόγος + ἦν; novidade: πρός com τὸν θεόν no acusativo.',
            'πρός + acusativo exprime orientação/relacão face a alguém: «para / junto de / com».',
          ],
          rubric: [
            { id: 'r1', labelPt: 'Ligação «e» + sujeito «o Verbo / a Palavra»', required: true },
            { id: 'r2', labelPt: 'Mantém o imperfeito («estava / era / existia»)', required: true },
            { id: 'r3', labelPt: 'Relação pessoal de proximidade/orientação: «com Deus / junto de Deus / voltado para Deus»', required: true },
          ],
          referencePt: 'E o Verbo estava com Deus (junto de Deus).',
          alternativesPt: [
            { text: 'E a Palavra estava junto de Deus.', whenValid: 'Muito natural em PT e preserva a relação interpessoal sem reduzir πρός a mera direção espacial.' },
            { text: 'E o Verbo era para Deus / voltado para Deus.', whenValid: 'Explicita a orientação de πρός + acusativo; em português corrente soa menos idiomático sem apoio de «com/junto de».' },
          ],
          commentaryPt: 'τὸν θεόν tem artigo e desinência -ν: acusativo singular regido por πρός. A tradução não deve confundir esta oração com Jo 1:1c nem apagar a distinção pessoal sugerida por «o Verbo» e «Deus» (τὸν θεόν).',
        },
        {
          id: 'w-gp3', verseId: '1JN.1.5', ref: '1 Jo 1:5b', greek: 'ὁ θεὸς φῶς ἐστιν',
          taskPt: 'Traduza este segmento real de 1 Jo 1:5b e observe a ordem das palavras.',
          competencyId: 'gr101.lex.john1_core',
          hints: [
            'ὁ θεός tem artigo (sujeito); φῶς não tem artigo; ἐστιν liga os dois no presente.',
            'Em português, o sujeito definido costuma vir primeiro e o verbo copulativo antes do predicativo.',
          ],
          rubric: [
            { id: 'r1', labelPt: 'Sujeito definido: «Deus» (ὁ θεός)', required: true },
            { id: 'r2', labelPt: 'Presente «é» (ἐστιν), não «era»', required: true },
            { id: 'r3', labelPt: 'Predicativo qualitativo «luz» sem inventar «uma luz» indefinida nem inverter sujeito e predicativo', required: true },
          ],
          referencePt: 'Deus é luz.',
          alternativesPt: [
            { text: 'O Deus é luz.', whenValid: 'Gramaticalmente transparente como espelho de estudo; em tradução pública PT omite-se «o» diante de Deus.' },
          ],
          commentaryPt: 'φῶς é predicativo anartro anterior a ἐστιν: caracteriza a natureza de Deus (luz), sem equivaler a dizer que «luz» é um deus entre outros nem que toda a luz física é Deus. Guarde esta observação para GR302 (artigo e predicativos anartros, incluindo Jo 1:1c).',
        },
      ],
      ptToGr: [
        {
          id: 'w-pg1', promptPt: 'Traduza para grego politónico: «No princípio era o Verbo.»',
          competencyId: 'gr101.phon.consonants',
          hints: ['Comece com ἐν + dativo de ἀρχή; use o imperfeito 3.ª sg. de εἰμί e o nominativo com artigo.', 'Lembre: espírito brando em Ἐν e em ἦν; subscrito e circunflexo em ἀρχῇ; ς final em λόγος.'],
          acceptedForms: ['Ἐν ἀρχῇ ἦν ὁ λόγος', 'ἐν ἀρχῇ ἦν ὁ λόγος'],
          referenceGreek: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
          commentaryPt: 'Inicial maiúscula é editorial; aceita-se ἐν minúsculo. Não se aceita *ἀρχή* sem subscrito (perde o dativo) nem *λόγοσ* (sigma errado no fim).',
        },
        {
          id: 'w-pg2', promptPt: 'Traduza para grego politónico: «Deus é luz.» (segundo 1 Jo 1:5b)',
          competencyId: 'gr101.phon.vowels',
          hints: ['Sujeito com artigo + substantivo predicativo sem artigo + presente 3.ª sg. de εἰμί.', 'θεός leva grave antes de φῶς; φῶς leva ω longa com circunflexo; ἐστιν pode trazer ν móvel.'],
          acceptedForms: ['ὁ θεὸς φῶς ἐστιν', 'ὁ θεὸς φῶς ἐστι', 'Ὁ θεὸς φῶς ἐστιν', 'Ὁ θεὸς φῶς ἐστι', 'ὁ θεὸς φῶς ἔστιν', 'ὁ θεὸς φῶς ἔστι'],
          referenceGreek: 'ὁ θεὸς φῶς ἐστιν',
          commentaryPt: 'Aceitam-se ἐστιν / ἐστι (ν móvel) e a variante acentual ἔστιν (existencial/enfática). Não acrescente artigo a φῶς nesta forma nem troque ω por ο.',
        },
      ],
      explainForm: [
        {
          id: 'w-ef1',
          promptPt: 'Um colega escreveu *κόσμοσ* e leu *ἄγγελος* como [aɡ.ɡe.los]. Explique-lhe as duas correções como se estivesse a ensinar (regra + exemplo + verificação).',
          competencyId: 'gr101.phon.consonants',
          trapId: 't1-sigma',
          hintPt: 'Separe o problema gráfico (posição de σ/ς) do problema fonológico (vizinhança de γ antes de velar).',
          requiredNotions: [
            { id: 'n1', labelPt: 'Explica que σ e ς são a mesma letra em posições diferentes (σ inicial/medial, ς final)', required: true },
            { id: 'n2', labelPt: 'Corrige para κόσμος mostrando σ dentro e ς no fim', required: true },
            { id: 'n3', labelPt: 'Enuncia a regra γ + γ/κ/ξ/χ → primeiro γ nasal [ŋ]', required: true },
            { id: 'n4', labelPt: 'Aplica à sílaba ἄγ-γε-λος ([ˈaŋ.ɡe.los] na Erasmiana) e propõe um teste de releitura', required: true },
          ],
          modelAnswerPt: '«Em κόσμος há duas ocorrências da mesma letra sigma: no meio da palavra escreve-se σ (κό-σ…) e no fim escreve-se ς (…μος); portanto *κόσμοσ* deve passar a κόσμος. Para conferir, procura a última letra da palavra: se for s, usa ς. Em ἄγγελος a grafia está certa, mas a leitura precisa da regra do γ nasal: sempre que γ vem antes de γ, κ, ξ ou χ, o primeiro γ soa como nasal velar [ŋ]. Divide-se ἄγ-γε-λος e lê-se [ˈaŋ.ɡe.los] na Erasmiana: sustém o nasal no primeiro γ e articula [ɡ] só no segundo. Teste: lê também εὐαγγέλιον aplicando a mesma regra.»',
        },
        {
          id: 'w-ef2',
          promptPt: 'Explique por que ἀρχῇ e ἀρχῆς têm duas sílabas (não três), que sinais as distinguem e por que ἦν não se lê com [h] inicial.',
          competencyId: 'gr101.phon.diphthongs',
          trapId: 't3-subscrito',
          hintPt: 'Fale de (a) iota subscrito vs. desinência -ης, (b) função com ἐν / ἀπό e (c) espírito brando em ἦν.',
          requiredNotions: [
            { id: 'n1', labelPt: 'Iota subscrito em ἀρχῇ não cria sílaba própria; indica historicamente dativo sg.', required: true },
            { id: 'n2', labelPt: 'ἀρχῆς tem -ης com ς final e sem subscrito: genitivo sg.', required: true },
            { id: 'n3', labelPt: 'Liga ἐν + ἀρχῇ («no princípio») e ἀπ’ + ἀρχῆς («desde o princípio»)', required: true },
            { id: 'n4', labelPt: 'Distingue espírito brando de ἦν ([ɛːn], sem h) do áspero de ἡ ([hɛː]) na Erasmiana', required: true },
          ],
          modelAnswerPt: '«Tanto ἀρχῇ como ἀρχῆς se dividem em ἀρ-χῇ / ἀρ-χῆς: duas sílabas. O iota escrito debaixo do η em ἀρχῇ é subscrito: fica na página como memória de um antigo ditongo longo e como sinal de dativo singular («no princípio», com ἐν), mas não se pronuncia como vogal separada. Em ἀρχῆς não há subscrito e aparece ς no fim: -ης marca genitivo singular, como em ἀπ’ ἀρχῆς («desde o princípio», 1 Jo 1:1). Quanto a ἦν, o sinal sobre η é espírito brando (᾿), não áspero (῾): na Erasmiana lê-se [ɛːn], sem [h]; quem leva [h] é, por exemplo, ἡ [hɛː].»',
        },
      ],
    },

    // BLOCO 7 — Leitura guiada contínua real (carregada lazy; inclui 1 Jo 1:5 fora da antiga allowlist de 15)
    leitura: {
      track: '1jn',
      title: 'Primeira leitura guiada: Jo 1:1–4 e 1 Jo 1:5',
      verseIds: ['JHN.1.1', 'JHN.1.2', 'JHN.1.3', 'JHN.1.4', '1JN.1.5'],
      rareWordThresholdFreq: 30,
      preStudyStrongs: ['G31', 'G312', 'G4653', 'G3762', 'G1096'],
      chunks: [
        { id: 'c1', verseId: 'JHN.1.1', greek: 'Ἐν ἀρχῇ', taskPt: 'Leia o primeiro bloco de sentido num só fôlego; identifique a preposição e o dativo.', competencyId: 'gr101.morph.first_forms' },
        { id: 'c2', verseId: 'JHN.1.1', greek: 'ἦν ὁ λόγος', taskPt: 'Ligue o imperfeito ao sujeito sem inserir pausa entre eles.', competencyId: 'gr101.phon.breathings_accents' },
        { id: 'c3', verseId: 'JHN.1.1', greek: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν', taskPt: 'Leia mantendo θεόν agudo e observe a repetição de ἦν.', competencyId: 'gr101.lex.john1_core' },
        { id: 'c4', verseId: 'JHN.1.4', greek: 'ἐν αὐτῷ ζωὴ ἦν', taskPt: 'Reconheça ἐν + dativo (agora pronome αὐτῷ) e a ordem predicado antes de ἦν.', competencyId: 'gr101.lex.john1_core' },
        { id: 'c5', verseId: 'JHN.1.4', greek: 'καὶ ἡ ζωὴ ἦν τὸ φῶς τῶν ἀνθρώπων', taskPt: 'Leia ἡ com áspero Erasmiano e φῶς com ω longa.', competencyId: 'gr101.phon.vowels' },
        { id: 'c6', verseId: '1JN.1.5', greek: 'ὁ θεὸς φῶς ἐστιν', taskPt: 'Passe do imperfeito de Jo 1:1 para o presente de 1 Jo 1:5 sem hesitar.', competencyId: 'gr101.lex.john1_core' },
      ],
      observations: [
        { id: 'o1', verseId: 'JHN.1.1', promptPt: 'Que lemas/famílias de formas terminam em ς final neste versículo (repare no acento de θεὸς em 1:1c)?', expectedTokens: ['λόγος', 'θεὸς'], feedbackPt: 'λόγος (3× no versículo, nominativo) e θεὸς (1×, nominativo anartro em 1:1c, com agudo tornado grave antes de ἦν); já θεόν termina em ν (acusativo), não em ς.', competencyId: 'gr101.phon.consonants' },
        { id: 'o2', verseId: 'JHN.1.4', promptPt: 'Que formas apresentam ω longa com sinal de acento?', expectedTokens: ['αὐτῷ', 'ζωὴ', 'φῶς'], feedbackPt: 'αὐτῷ (ῳ com subscrito), ζωὴ (duas vezes, ω com grave) e φῶς (ω com circunflexo).', competencyId: 'gr101.phon.vowels' },
        { id: 'o3', verseId: '1JN.1.5', promptPt: 'Que formas mostram γγ e o verbo εἰμί no presente?', expectedTokens: ['ἀναγγέλλομεν', 'ἔστιν', 'ἐστιν'], feedbackPt: 'ἀναγγέλλομεν traz γγ nasal dentro do composto; ἔστιν (início da frase) e ἐστιν (2×) são presente 3.ª sg. de εἰμί.', competencyId: 'gr101.phon.gamma_nasal' },
      ],
    },

    // BLOCO 8 — Avaliação cumulativa por competência (>=80% global + remediação dirigida)
    avaliacao: {
      passPct: 80,
      competencyMasteryPct: 80,
      items: [
        {
          id: 'a1', competencyId: 'gr101.phon.consonants', promptPt: 'Qual sequência respeita a regra de σ / ς?', greekPrompt: 'σοφία · κόσμος · θεός',
          options: ['ςοφία · κόσμοσ · θεόσ', 'σοφία · κόσμος · θεός', 'σοφία · κόσμοσ · θεός', 'ςοφία · κόςμος · θεός'],
          correctIndex: 1, feedbackPt: 'σ no início/meio; ς apenas no fim da palavra (κόσμος tem as duas).',
          remediation: { block: 'exposicao', sectionId: 's3-sigma-e-gama-nasal', trapId: 't1-sigma', actionPt: 'Releia a armadilha t1 e sublinhe a última letra de κόσμος e θεός.' },
        },
        {
          id: 'a2', competencyId: 'gr101.phon.consonants', promptPt: 'Na leitura Erasmiana, que série corresponde a φ · θ · χ?',
          options: ['[f] · [θ] · [x] fricativas', '[pʰ] · [tʰ] · [kʰ] oclusivas surdas aspiradas', '[b] · [d] · [ɡ] oclusivas sonoras', '[ps] · [ts] · [ks] duplas'],
          correctIndex: 1, feedbackPt: 'Na Erasmiana φ θ χ são oclusivas + aspiração; [f θ x] pertencem à evolução/fricativização da Koiné e ao grego posterior.',
          remediation: { block: 'exposicao', sectionId: 's1-alfabeto-em-funcao', trapId: 't6-moderno-vs-erasmiano', actionPt: 'Reveja a tabela articulatória e compare π/φ, τ/θ, κ/χ ouvindo a app.' },
        },
        {
          id: 'a3', competencyId: 'gr101.phon.gamma_nasal', promptPt: 'Como se lê o primeiro γ de ἄγγελος na Erasmiana?',
          options: ['[ɡ] oclusivo idêntico ao segundo γ', '[ŋ] nasal velar', '[j] semivogal', 'Não se pronuncia'],
          correctIndex: 1, feedbackPt: 'Antes de γ κ ξ χ, γ realiza-se como nasal velar [ŋ]: [ˈaŋ.ɡe.los].',
          remediation: { block: 'analise', trapId: 't2-gamma', actionPt: 'Refaça o item p6-aggelos e sustenha o nasal antes do segundo γ.' },
        },
        {
          id: 'a4', competencyId: 'gr101.phon.gamma_nasal', promptPt: 'Em qual par o primeiro γ NÃO recebe valor nasal?', greekPrompt: 'ἄγγελος · ἐγκράτεια · σπλάγχνα · λόγος',
          options: ['ἄγγελος (γγ)', 'ἐγκράτεια (γκ)', 'σπλάγχνα (γχ)', 'λόγος (γ antes de ο)'],
          correctIndex: 3, feedbackPt: 'A regra exige velar seguinte (γ κ ξ χ); em λόγος, γ vem antes da vogal ο e soa [ɡ].',
          remediation: { block: 'exposicao', sectionId: 's3-sigma-e-gama-nasal', trapId: 't2-gamma', actionPt: 'Compare γ+velar com γ+vogal em λόγος e γέ em εὐαγγέλιον.' },
        },
        {
          id: 'a5', competencyId: 'gr101.phon.diphthongs', promptPt: 'Quantas sílabas faladas tem ἀρχῇ (Jo 1:1a)?',
          options: ['Uma', 'Duas: ἀρ-χῇ', 'Três: ἀρ-χη-ι', 'Quatro'],
          correctIndex: 1, feedbackPt: 'O iota subscrito de ῃ não acrescenta sílaba nem segundo pulso [i].',
          remediation: { block: 'exposicao', sectionId: 's4-ditongos-subscrito-dierese', trapId: 't3-subscrito', actionPt: 'Releia a armadilha t3 e o item p3-arche.' },
        },
        {
          id: 'a6', competencyId: 'gr101.phon.diphthongs', promptPt: 'Que sinal separa α de ι em Γαΐῳ (3 Jo 1:1)?',
          options: ['Iota subscrito', 'Espírito brando', 'Diérese (trema ¨)', 'Acento grave'],
          correctIndex: 2, feedbackPt: 'O trema em ΐ impede a leitura como ditongo αι: Γα-ΐ-ῳ.',
          remediation: { block: 'analise', trapId: 't4-diaeresis', actionPt: 'Refaça p12-gaios e compare com και.' },
        },
        {
          id: 'a7', competencyId: 'gr101.phon.vowels', promptPt: 'Qual par distingue vogal longa de breve na grafia grega?',
          options: ['ε e α', 'η (longa) e ε (breve)', 'ι e υ', 'ο e α'],
          correctIndex: 1, feedbackPt: 'η é longa e ε breve; da mesma forma ω é longa e ο breve. α/ι/υ têm quantidade variável.',
          remediation: { block: 'exposicao', sectionId: 's2-vogais-e-quantidade', trapId: 't6-moderno-vs-erasmiano', actionPt: 'Reveja a tabela de vogais e ouça ἀλήθεια vs. θεός.' },
        },
        {
          id: 'a8', competencyId: 'gr101.phon.vowels', promptPt: 'Em φῶς (Jo 1:4; 1 Jo 1:5), a vogal tónica é…', greekPrompt: 'φῶς',
          options: ['ο breve com agudo', 'ω longa com circunflexo', 'ditongo ου', 'υ com trema'],
          correctIndex: 1, feedbackPt: 'φῶς escreve-se com ω sob circunflexo: [pʰɔːs] na Erasmiana.',
          remediation: { block: 'voz_alta', actionPt: 'Repita ra4 (ἀλήθεια · φῶς · ψυχή) e c5 em voz alta.' },
        },
        {
          id: 'a9', competencyId: 'gr101.phon.breathings_accents', promptPt: 'Como se lê ἦν em Jo 1:1a na pronúncia Erasmiana?',
          options: ['[hɛːn] com h forte', '[ɛːn] sem h (espírito brando)', '[en] com ε breve', '[heːn] com η fechada moderna'],
          correctIndex: 1, feedbackPt: 'ἦν tem espírito brando: não acrescenta [h]; η é longa [ɛː].',
          remediation: { block: 'voz_alta', trapId: 't5-en-espirito', actionPt: 'Refaça ra1 (ἡ · ἦν · ἐν) alternando áspero e brando.' },
        },
        {
          id: 'a10', competencyId: 'gr101.phon.breathings_accents', promptPt: 'Onde se escreve o acento quando recai sobre o ditongo ευ de πνεῦμα?',
          options: ['Sobre ε (*πνέυμα)', 'Sobre υ, segundo elemento do ditongo (πνεῦμα)', 'Sobre π', 'No fim de μα'],
          correctIndex: 1, feedbackPt: 'Acento e espírito de ditongo recaem sobre a segunda vogal: πνεῦμα, οὗτος.',
          remediation: { block: 'analise', actionPt: 'Reveja p9-pneuma e localize a sílaba tónica.' },
        },
        {
          id: 'a11', competencyId: 'gr101.morph.first_forms', promptPt: 'Em πρὸς τὸν θεόν (Jo 1:1b), a desinência -ν e o artigo τὸν indicam…',
          options: ['Nominativo singular: sujeito', 'Acusativo singular masculino após πρός', 'Dativo plural neutro', 'Genitivo feminino'],
          correctIndex: 1, feedbackPt: 'τὸν θεόν = acusativo sg. masc., complemento de πρός.',
          remediation: { block: 'analise', actionPt: 'Compare p1-logos (nominativo -ς) com p2-theon (acusativo -ν).' },
        },
        {
          id: 'a12', competencyId: 'gr101.morph.first_forms', promptPt: 'Que contraste está correto entre ἀρχῇ (Jo 1:1) e ἀρχῆς (1 Jo 1:1)?',
          options: ['ἀρχῇ = genitivo; ἀρχῆς = nominativo plural', 'São a mesma forma com erro tipográfico', 'ἀρχῇ (-ῃ subscrito) = dativo sg. com ἐν; ἀρχῆς (-ης) = genitivo sg. com ἀπ’', 'ἀρχῇ é verbo; ἀρχῆς é preposição'],
          correctIndex: 2, feedbackPt: 'Subscrito sem ς → dativo sg.; -ης com ς e sem subscrito → genitivo sg.',
          remediation: { block: 'exposicao', sectionId: 's5-espiritos-acento-primeiras-formas', trapId: 't3-subscrito', actionPt: 'Reveja a tabela de primeiras formas e refaça p3/p4.' },
        },
        {
          id: 'a13', competencyId: 'gr101.lex.john1_core', promptPt: 'Em 1 Jo 1:5b (ὁ θεὸς φῶς ἐστιν), ἐστιν exprime…',
          options: ['Imperfeito: «era»', 'Presente 3.ª sg. de εἰμί: «é»', 'Futuro: «será»', 'Preposição: «em»'],
          correctIndex: 1, feedbackPt: 'ἐστιν / ἔστιν = presente 3.ª sg. («é»); contraste com o imperfeito ἦν de Jo 1:1.',
          remediation: { block: 'workbook', trapId: 't5-en-espirito', actionPt: 'Reveja w-gp3 e o contraste ἦν / ἐστιν no léxico G1510.' },
        },
        {
          id: 'a14', competencyId: 'gr101.lex.john1_core', promptPt: 'Qual tradução de Ἐν ἀρχῇ ἦν ὁ λόγος preserva tempo verbal e relações da oração sem acréscimo indevido?',
          options: ['No princípio Deus criou a palavra.', 'No princípio era (existia) o Verbo / a Palavra.', 'No princípio o Verbo estará longe de Deus.', 'Desde um princípio passou a falar o anjo.'],
          correctIndex: 1, feedbackPt: 'ἐν ἀρχῇ = «no princípio»; ἦν = «era/existia»; ὁ λόγος = sujeito «o Verbo / a Palavra».',
          remediation: { block: 'workbook', actionPt: 'Reveja a rubrica e o comentário de w-gp1.' },
        },
      ],
      remediationChecks: [
        { id: 'rc-consonants', competencyId: 'gr101.phon.consonants', promptPt: 'Check de remediação: ao escrever «o mundo» (2.ª sílaba com s no meio e no fim), qual forma é correta?', options: ['κόσμοσ', 'κόσμος', 'κόςμοσ', 'κόζμοζ'], correctIndex: 1, feedbackPt: 'κόσμος: σ medial + ς final.', remediation: { block: 'exposicao', trapId: 't1-sigma', actionPt: 'Rever t1.' } },
        { id: 'rc-gamma', competencyId: 'gr101.phon.gamma_nasal', promptPt: 'Check de remediação: em ἀγγελία (1 Jo 1:5) e σπλάγχνα (Lc 1:78), o γ imediatamente antes de γ/χ soa…', options: ['[ŋ] nasal velar', '[p] labial', 'mudo', '[s]'], correctIndex: 0, feedbackPt: 'γ antes de velar → [ŋ].', remediation: { block: 'exposicao', trapId: 't2-gamma', actionPt: 'Rever t2.' } },
        { id: 'rc-diphthongs', competencyId: 'gr101.phon.diphthongs', promptPt: 'Check de remediação: qual contagem silábica está certa?', options: ['ἀρχῇ = 3 · Γαΐῳ = 2', 'ἀρχῇ = 2 · Γαΐῳ = 3', 'ἀρχῇ = 1 · Γαΐῳ = 1', 'ἀρχῇ = 4 · Γαΐῳ = 4'], correctIndex: 1, feedbackPt: 'Subscrito não separa; trema separa.', remediation: { block: 'exposicao', trapId: 't4-diaeresis', actionPt: 'Rever t3 e t4.' } },
        { id: 'rc-vowels', competencyId: 'gr101.phon.vowels', promptPt: 'Check de remediação: para distinguir graficamente longa de breve, escolha o par correto:', options: ['ω longa / ο breve', 'ο longa / ω breve', 'ε longa / η breve', 'ι sempre longa / α sempre breve'], correctIndex: 0, feedbackPt: 'ω longa, ο breve (e η longa, ε breve).', remediation: { block: 'exposicao', sectionId: 's2-vogais-e-quantidade', actionPt: 'Rever tabela de vogais.' } },
        { id: 'rc-breathings', competencyId: 'gr101.phon.breathings_accents', promptPt: 'Check de remediação: qual palavra tem espírito áspero e por isso leva [h] inicial na Erasmiana?', greekPrompt: 'ἡ · ἦν · ἐν', options: ['ἡ', 'ἦν', 'ἐν', 'Nenhuma'], correctIndex: 0, feedbackPt: 'ἡ tem áspero (῾) → [hɛː]; ἦν e ἐν têm brando.', remediation: { block: 'exposicao', trapId: 't5-en-espirito', actionPt: 'Rever t5 e ra1 (ἦν tem espírito brando).' } },
        { id: 'rc-morph', competencyId: 'gr101.morph.first_forms', promptPt: 'Check de remediação: em Ἐν ἀρχῇ e πρὸς τὸν θεόν, as desinências em destaque são respetivamente…', options: ['-ῃ dativo sg. e -ν acusativo sg.', '-ῃ genitivo pl. e -ν nominativo sg.', 'ambas acusativo plural', 'ambas verbais'], correctIndex: 0, feedbackPt: 'Dativo com ἐν; acusativo com πρός.', remediation: { block: 'analise', actionPt: 'Rever p2 e p3.' } },
        { id: 'rc-lex', competencyId: 'gr101.lex.john1_core', promptPt: 'Check de remediação: complete o contraste: Jo 1:1a usa ἦν («___») e 1 Jo 1:5b usa ἐστιν («___»).', options: ['é / era', 'era / é', 'será / era', 'ouviu / ouve'], correctIndex: 1, feedbackPt: 'ἦν = «era/existia»; ἐστιν = «é».', remediation: { block: 'workbook', actionPt: 'Rever w-gp1 e w-gp3.' } },
      ],
    },
  },
};
