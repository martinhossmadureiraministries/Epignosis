export type GlossaryDomain = 'Fonética' | 'Morfologia' | 'Sintaxe' | 'Semântica' | 'Aspeto' | 'Discurso' | 'Crítica textual' | 'Tradução';

export interface GlossaryTerm {
  id: string;
  en: string;
  pt: string;
  aliases: string[];
  domain: GlossaryDomain;
  definitionPt: string;
  pitfallPt?: string;
}

/** Glossário técnico EN→PT original para quem lê bibliografia em inglês e estuda/ensina em português. */
export const GLOSSARY_TERMS: readonly GlossaryTerm[] = [
  { id: 'gl-rough', en: 'rough breathing', pt: 'espírito áspero', aliases: ['spiritus asper'], domain: 'Fonética', definitionPt: 'Sinal (῾) sobre vogal/ditongo inicial ou ρ que marca /h/ histórico; lido [h] na Erasmiana e perdido na Koiné.' },
  { id: 'gl-smooth', en: 'smooth breathing', pt: 'espírito brando (ou suave)', aliases: ['spiritus lenis'], domain: 'Fonética', definitionPt: 'Sinal (᾿) que indica ausência de /h/ inicial; não acrescenta consoante (ex.: ἦν [ɛːn]).', pitfallPt: 'Não confundir a forma do sinal: brando abre para a direita como apóstrofo comum.' },
  { id: 'gl-diaeresis', en: 'diaeresis', pt: 'diérese (trema)', aliases: ['dieresis'], domain: 'Fonética', definitionPt: 'Dois pontos sobre ι/υ que separam núcleos vocálicos adjacentes (Γαΐῳ = Γα-ΐ-ῳ).' },
  { id: 'gl-subscript', en: 'iota subscript', pt: 'iota subscrito', aliases: ['improper diphthong', 'ditongo impróprio'], domain: 'Fonética', definitionPt: 'Iota escrito sob α, η, ω longos (ᾳ ῃ ῳ), memória de antigo ditongo longo e pista morfológica (ex.: dativo singular).', pitfallPt: 'Não cria sílaba adicional.' },
  { id: 'gl-recessive', en: 'recessive accent', pt: 'acento recessivo', aliases: [], domain: 'Fonética', definitionPt: 'Acento verbal que recua o máximo permitido pela lei de limitação e pela quantidade da última sílaba.' },
  { id: 'gl-persistent', en: 'persistent accent', pt: 'acento persistente', aliases: [], domain: 'Fonética', definitionPt: 'Tendência nominal a manter a sílaba tónica do nominativo singular ao longo da flexão, sujeita às regras de quantidade.' },
  { id: 'gl-enclitic', en: 'enclitic / proclitic', pt: 'enclítico / proclítico', aliases: [], domain: 'Fonética', definitionPt: 'Palavra átona apoiada na anterior (enclítico, ex.: μου, τις indef.) ou sem acento próprio ligada à seguinte (proclítico, ex.: ἐν, ὁ).' },
  { id: 'gl-movable', en: 'movable nu', pt: 'ν móvel (nu ephelkystikon)', aliases: ['nu ephelkystikon'], domain: 'Morfologia', definitionPt: 'ν final facultativo em certas desinências (-σι(ν), -ε(ν), ἐστί(ν)), frequente na Koiné mesmo antes de consoante.' },
  { id: 'gl-augment', en: 'augment', pt: 'aumento', aliases: ['syllabic augment', 'temporal augment'], domain: 'Morfologia', definitionPt: 'Prefixo ἐ- (silábico) ou alongamento vocálico inicial (temporal) nos tempos secundários do indicativo.', pitfallPt: 'Fora do indicativo (particípio, infinitivo, subjuntivo aoristo) não há aumento no tema aspectual correspondente.' },
  { id: 'gl-redup', en: 'reduplication', pt: 'reduplicação', aliases: [], domain: 'Morfologia', definitionPt: 'Repetição da consoante inicial com ε (λε-λυ-) ou alongamento equivalente, marca típica do tema de perfeito.' },
  { id: 'gl-deponent', en: 'deponent', pt: 'deponente (defectivo quanto às formas ativas)', aliases: ['middle-only', 'media tantum'], domain: 'Morfologia', definitionPt: 'Rótulo tradicional para verbo sem formas ativas no presente cujo sentido lexical não é passivo (ex.: ἔρχομαι).', pitfallPt: 'Não significa “forma média com sentido ativo obrigatório”: analisar voz média/passiva pelo lexema e construção.' },
  { id: 'gl-principal', en: 'principal parts', pt: 'partes principais', aliases: [], domain: 'Morfologia', definitionPt: 'Seis formas-chave que revelam os temas verbais: pres., fut., aor. at., perf. at., perf. méd./pass., aor. pass.' },
  { id: 'gl-attributive', en: 'attributive / predicate / substantival position', pt: 'posição atributiva / predicativa / substantivada', aliases: [], domain: 'Sintaxe', definitionPt: 'Três configurações do adjetivo/particípio face ao artigo: atributiva (ὁ ἀγαθὸς ἄνθρωπος / ὁ ἄνθρωπος ὁ ἀγαθός), predicativa (ἀγαθὸς ὁ ἄνθρωπος) e substantivada (ὁ ἀγαθός).' },
  { id: 'gl-genabs', en: 'genitive absolute', pt: 'genitivo absoluto', aliases: [], domain: 'Sintaxe', definitionPt: 'Particípio e substantivo/pronome no genitivo formando quadro circunstancial cujo referente não é o constituinte nuclear correspondente da oração principal.' },
  { id: 'gl-periphrastic', en: 'periphrastic construction', pt: 'perífrase verbal (construção perifrástica)', aliases: [], domain: 'Sintaxe', definitionPt: 'εἰμί (ou γίνομαι em contextos específicos) + particípio exprimindo uma única predicação verbal; avaliar se há mesmo perífrase ou cópula + adjetivo.' },
  { id: 'gl-artinf', en: 'articular infinitive', pt: 'infinitivo articular', aliases: [], domain: 'Sintaxe', definitionPt: 'Infinitivo precedido de artigo neutro, muito usado com preposição (διὰ τό + inf., ἐν τῷ + inf., πρὸ τοῦ + inf.) para relações causais, temporais, finais etc.' },
  { id: 'gl-colwell', en: "Colwell's rule", pt: 'regra de Colwell', aliases: [], domain: 'Sintaxe', definitionPt: 'Observação sobre predicativos anartros definidos antes de cópula: tendem a omitir o artigo; não autoriza inverter a regra dizendo que todo predicativo anartro pré-verbal é definido.', pitfallPt: 'Em Jo 1:1c a distinção é qualitativa/definida em debate exegético; não equivale a «um deus» por simples ausência de artigo.' },
  { id: 'gl-sharp', en: 'Granville Sharp rule (TSKS)', pt: 'regra de Granville Sharp (artigo–substantivo–καί–substantivo)', aliases: ['TSKS'], domain: 'Sintaxe', definitionPt: 'Em condições restritas (substantivos pessoais, singulares, não próprios, descritivos), um só artigo pode unir dois referentes na mesma pessoa (Tt 2:13; 2 Pe 1:1).', pitfallPt: 'Verificar sempre as condições e exceções antes de apoiar peso teológico exclusivo na regra.' },
  { id: 'gl-sense', en: 'sense vs. reference', pt: 'sentido (ou aceção) vs. referência', aliases: ['meaning', 'referent'], domain: 'Semântica', definitionPt: 'Sentido é o conteúdo semântico convencional de uma expressão; referência é a entidade/situação extralinguística designada num enunciado concreto.', pitfallPt: 'Evitar importar todo o conceito teológico para cada ocorrência de uma palavra.' },
  { id: 'gl-semantic-range', en: 'semantic range', pt: 'leque (ou amplitude) semântica', aliases: ['range of meaning'], domain: 'Semântica', definitionPt: 'Conjunto de aceções que um lexema pode assumir em diferentes contextos; cada ocorrência ativa normalmente uma aceção delimitada pela coocorrência e pelo discurso.' },
  { id: 'gl-totality', en: 'illegitimate totality transfer', pt: 'transferência ilegítima de totalidade', aliases: [], domain: 'Semântica', definitionPt: 'Falácia de carregar numa ocorrência todas as aceções ou usos teológicos que o lexema tem noutros lugares (Barr; Silva).', pitfallPt: 'Exemplo clássico de risco: opor rigidamente ἀγαπάω («amor divino») e φιλέω («mero afeto humano») em Jo 21:15–17 sem prova contextual.' },
  { id: 'gl-collocation', en: 'collocation / cotext', pt: 'colocação / cotexto', aliases: [], domain: 'Semântica', definitionPt: 'Companhia lexical habitual de uma palavra e o enquadramento imediato que restringem a aceção ativada.' },
  { id: 'gl-aspect', en: 'verbal aspect', pt: 'aspeto verbal', aliases: ['Aktionsart (distinto)'], domain: 'Aspeto', definitionPt: 'Perspetiva do falante sobre a ação (imperfectiva vs. perfectiva, e estativa no perfeito em muitos modelos); distingue-se de Aktionsart (modo como ação e contexto se concretizam).', pitfallPt: 'Presente não significa automaticamente ação contínua nem aoristo “uma vez só”: evitar reificação mecânica.' },
  { id: 'gl-remoteness', en: 'remoteness / proximity', pt: 'distanciamento / proximidade', aliases: [], domain: 'Aspeto', definitionPt: 'Parâmetro discutido por Campbell: passado vs. não passado e proximidade/distançamento na escolha de formas verbais (ex.: imperfeito como imperfectiva com distanciamento).' },
  { id: 'gl-markedness', en: 'markedness (marked / unmarked)', pt: 'marcação (marcado / não marcado)', aliases: [], domain: 'Discurso', definitionPt: 'Escolha mais saliente face à opção padrão esperada; em Runge, certos posicionamentos e construções marcam proeminência sem implicar ênfase absoluta.' },
  { id: 'gl-topic-focus', en: 'topic / focus (frame of reference)', pt: 'tópico / foco (moldura de referência)', aliases: ['point of departure'], domain: 'Discurso', definitionPt: 'Elementos antepostos que enquadram o «sobre o quê» (tópico) ou a informação saliente/contrastiva (foco) da oração seguinte.' },
  { id: 'gl-connective', en: 'discourse connective', pt: 'conectivo de discurso', aliases: [], domain: 'Discurso', definitionPt: 'Partícula (δέ, καί, γάρ, οὖν, διό, ἀλλά…) que instrui o processamento das relações entre segmentos sem reduzir-se a uma palavra fixa em PT.' },
  { id: 'gl-external', en: 'external / internal evidence', pt: 'critério (evidência) externo / interno', aliases: ['transcriptional probability', 'intrinsic probability'], domain: 'Crítica textual', definitionPt: 'Externo: data, qualidade, distribuição geográfica e relação entre testemunhos; interno: probabilidade transcricional (hábitos de copistas) e intrínseca (estilo/teologia do autor).' },
  { id: 'gl-siglum', en: 'siglum / majuscule / minuscule / papyrus', pt: 'sigla / maiúsculo (uncial) / minúsculo / papiro', aliases: ['lectio difficilior'], domain: 'Crítica textual', definitionPt: 'Abreviaturas de testemunhos (𝔓 para papiros, א B A etc. para unciais, números para minúsculos, l para lecionários); *lectio difficilior potior* exige juízo, não preferência cega pelo mais estranho.' },
  { id: 'gl-transfer', en: 'analysis – transfer – restructuring', pt: 'análise – transferência – reestruturação', aliases: ['dynamic / functional equivalence'], domain: 'Tradução', definitionPt: 'Modelo de Nida & Taber: analisar relações no texto de partida, transferir o conteúdo na língua de chegada e reestruturar em formas naturais equivalentes em função.' },
  { id: 'gl-proposition', en: 'proposition / semantic proposition', pt: 'proposição semântica', aliases: ['kernel'], domain: 'Tradução', definitionPt: 'Unidade de estado de coisas (evento/estado + participantes e circunstâncias) usada por Beekman & Callow para explicitar relações implícitas antes de reestruturar.' },
  { id: 'gl-implicit', en: 'implicit information', pt: 'informação implícita', aliases: ['over-explicitation'], domain: 'Tradução', definitionPt: 'Informação comunicada sem codificação explícita mas recuperável pelo destinatário original; tornar explícito só o necessário à compreensão fiel, evitando sobre-explicitação interpretativa.' },
  { id: 'gl-metaphor', en: 'metaphor / dead metaphor', pt: 'metáfora / metáfora lexicalizada', aliases: ['metonymy', 'synecdoche'], domain: 'Tradução', definitionPt: 'Mapeamento figurado cuja função comunicativa deve ser preservada: manter imagem quando compreendida, adaptar veículo ou explicitar sentido quando a imagem engana na língua-alvo.' },
];

export interface FallacyGuideEntry {
  id: string;
  title: string;
  claim: string;
  diagnosis: string;
  method: string;
  greekExample: string;
  reference: string;
}

/** Guia Anti-Falácias original (métodos de Silva / Barr / Runge / Wallace / Carson em síntese própria). */
export const FALLACY_GUIDE: readonly FallacyGuideEntry[] = [
  {
    id: 'ff-root',
    title: 'Falácia da raiz (etimologização)',
    claim: '«O sentido real desta palavra está nas partes que a formam / na sua origem histórica.»',
    diagnosis: 'A origem pode explicar formação histórica, mas o uso sincrónico convencional governa o sentido; muitas palavras perderam transparência etimológica.',
    method: 'Verificar ocorrências contemporâneas, colocações e contraste no cotexto antes de invocar composição ou raiz.',
    greekExample: 'δύναμις ≠ “dinamite”; ἀπόστολος não se define mecanicamente só por ἀπό + στέλλω em cada ocorrência.',
    reference: 'Silva (semântica lexical); princípio anti-etimológico clássico',
  },
  {
    id: 'ff-totality',
    title: 'Transferência ilegítima de totalidade',
    claim: '«Este lexema traz sempre consigo todo o seu leque teológico e todas as suas aceções.»',
    diagnosis: 'Confunde leque potencial do dicionário com o sentido ativado numa ocorrência concreta.',
    method: 'Escolher a aceção que explica a cláusula sem tornar o sentido banal ou contraditório com o período.',
    greekExample: 'λόγος («palavra», «relato», «cálculo», «mensagem») não carrega Jo 1:1 em Rm 14:12 (λόγον δώσει = prestará contas).',
    reference: 'Silva · Barr',
  },
  {
    id: 'ff-synonymy',
    title: 'Contrastes rígidos entre sinónimos sem prova de discurso',
    claim: '«Em Jo 21:15–17, ἀγαπάω é amor divino perfeito e φιλέω é apenas amizade inferior, por isso a alternância prova uma tese rígida.»',
    diagnosis: 'No mesmo episódio alternam também βόσκω/ποιμαίνω, ἀρνία/πρόβατα e οἶδα/γινώσκω; o iotacismo e a variação estilística joanina desaconselham sobrecarregar a oposição sem pistas adicionais.',
    method: 'Testar padrões de variação do autor em todo o livro e marcar o que é dado forte vs. hipótese sensível.',
    greekExample: 'ἀγαπάω / φιλέω · οἶδα / γινώσκω',
    reference: 'Jo 21:15–17 · Silva (palavra-conceito e sinonímia)',
  },
  {
    id: 'ff-anachronism',
    title: 'Anacronismo lexical (ler o NT com dicionário moderno)',
    claim: '«A palavra grega significa o que a palavra grega moderna ou o cognato português significa hoje.»',
    diagnosis: 'Desloca milénios de mudança semântica ou importa nuances do português moderno para o séc. I.',
    method: 'Ancorar no uso helenístico/Koiné, LXX quando pertinente e domínios lexicais do período.',
    greekExample: 'δαιμόνιον / φαντασία / πορνεία não se delimitam por associações modernas automáticas.',
    reference: 'Silva · Louw & Nida (domínios)',
  },
  {
    id: 'ff-word-concept',
    title: 'Confusão palavra–conceito',
    claim: '«Onde não aparece a palavra X, o conceito X está ausente; onde aparece X, todo o conceito X está presente.»',
    diagnosis: 'Conceitos exprimem-se por perífrases, pronomes, metáforas e estrutura do discurso; um mesmo lexema serve conceitos diferentes.',
    method: 'Separar estudo lexical (formas → sentidos) de estudo conceptual (ideia → múltiplas expressões no texto).',
    greekExample: 'χάρις, δικαιοσύνη, σωτηρία: mapear proposições antes de teologizar um vocábulo.',
    reference: 'Silva',
  },
  {
    id: 'ff-tense',
    title: 'Tempo gramatical transformado em retrato fotográfico obrigatório',
    claim: '«Aoristo = ação pontual única; presente = ação contínua para sempre; imperfeito = hábito em toda a ocorrência.»',
    diagnosis: 'Confunde aspeto verbal com Aktionsart lexico-contextual; um mesmo aspeto admite várias concretizações conforme o predicado e o discurso.',
    method: 'Identificar primeiro aspeto e valor padrão; só depois justificar ingressivo, constativo, gnómico, conativo, habitual etc. pelo lexema e contexto.',
    greekExample: 'ἐπίστευσαν, ἐβάπτισεν, πιστεύει: descrever perspetiva + natureza da situação.',
    reference: 'Wallace · Campbell · Silva',
  },
  {
    id: 'ff-article',
    title: 'Absolutização do artigo (ou da sua ausência)',
    claim: '«Sem artigo = indefinido (“um/uma”); com artigo = todo o peso de unicidade absoluta.»',
    diagnosis: 'A artrofania depende de categoria nominal, posição sintática, saliência discursiva, nomes próprios, genitivos ligados e predicativos.',
    method: 'Analisar construção inteira (sujeito/predicativo, TSKS, substantivo ligado a genitivo/pronome) e nunca apoiar dogma só numa regra simplificada.',
    greekExample: 'θεὸς ἦν ὁ λόγος (Jo 1:1c) · τοῦ μεγάλου θεοῦ καὶ σωτῆρος (Tt 2:13).',
    reference: 'Wallace · Going Deeper (Colwell / Sharp com condições)',
  },
  {
    id: 'ff-word-order',
    title: 'Primeira posição = “ênfase máxima” automática',
    claim: '«Como está no início da frase grega, o autor grita essa palavra com máxima ênfase.»',
    diagnosis: 'Ordem grega codifica tópico, foco, moldura e ligação discursiva; posição inicial pode ser simples ponto de partida esperado.',
    method: 'Comparar ordem padrão do construto e função de moldura em Runge antes de traduzir por «certamente / com toda a ênfase».',
    greekExample: 'ἐν αὐτῷ ζωὴ ἦν (Jo 1:4a) · ζωὴ antes de ἦν: enquadramento da predicação sem necessidade de grito homilético.',
    reference: 'Runge (prominência e molduras)',
  },
  {
    id: 'ff-passive',
    title: 'Passiva divina presumida sem controlo exegético',
    claim: '«Todo passivo sem agente expresso é passivo divino; ou: o agente deve ser inventado na tradução.»',
    diagnosis: 'Passivas sem agente podem omitir agente óbvio, geral, irrelevante ou Deus; decidir exige cotexto e convenção do domínio.',
    method: 'Na Bancada/GR604: registar candidatos de agente suportados pelo texto e optar em PT por construção que não acrescente o que o grego deixa aberto.',
    greekExample: 'μακάριοι… ὅτι αὐτοὶ παρακληθήσονται / ἐλεηθήσονται (Mt 5) vs. passivas gerais em Marcos.',
    reference: 'Wallace · Beekman & Callow (agentes implícitos)',
  },
  {
    id: 'ff-variant',
    title: 'Variante textual escolhida por preferência teológica ou pela leitura “mais difícil” cega',
    claim: '«A leitura mais difícil é sempre original» ou «esta variante defende melhor a doutrina, logo é original».',
    diagnosis: 'Critérios internos funcionam em conjunto com qualidade e distribuição externa dos testemunhos; corrupções acidentais também produzem dificuldade sem sentido.',
    method: 'Descrever variantes, testemunhos e mecanismo de alteração provável (homoeoteleuton, harmonização, expansão piedosa, itacismo) antes de concluir com grau de confiança.',
    greekExample: 'Rm 5:1 ἔχωμεν / ἔχομεν (ω/ο) · Mc 1:41 σπλαγχνισθείς / ὀργισθείς · Hb 2:9 χάριτι / χωρὶς θεοῦ.',
    reference: 'Paroschi · método Metzger/NA28 (sem copiar aparato comercial)',
  },
];

export const LONG_PERIODS: ReadonlyArray<{ verseId: string; label: string; focus: string }> = [
  { verseId: 'EPH.1.3', label: 'Ef 1:3–14', focus: 'Bênção em um período: participantes, propositivos ἵνα / εἰς e encadeamento relativo ἐν ᾧ.' },
  { verseId: 'PHP.2.5', label: 'Fp 2:5–11', focus: 'Forma de Deus / esvaziamento / exaltação: particípios modais e estrutura hymnica.' },
  { verseId: 'ROM.5.1', label: 'Rm 5:1–11', focus: 'Cadeia de καυχώμεθα, particípio δικαιωθέντες e argumento do muito mais (πολλῷ μᾶλλον).' },
  { verseId: 'ROM.8.1', label: 'Rm 8:1–39', focus: 'Conectivos ἄρα / γάρ / δέ / ἀλλά, contrastes σάρξ–πνεῦμα e clímax retórico.' },
  { verseId: 'HEB.1.1', label: 'Hb 1:1–4', focus: 'Período lapidar: quatro particípios em torno de ἐλάλησεν e correlação πολυμερῶς… ἐπ’ ἐσχάτου.' },
];

export interface PeriodSkeleton {
  id: string;
  bookCode: string;
  chapter: number;
  fromVerse: number;
  toVerse: number;
  title: string;
  mainLinePt: string;
  clauses: ReadonlyArray<{ cue: string; ref: string; role: string; notePt: string }>;
  translationWatchPt: string;
}

/** Esqueletos clausulares originais para treino de períodos longos (não reproduzem diagramas comerciais). */
export const PERIOD_SKELETONS: readonly PeriodSkeleton[] = [
  {
    id: 'ps-eph1', bookCode: 'EPH', chapter: 1, fromVerse: 3, toVerse: 14,
    title: 'Ef 1:3–14 · Uma bênção trinitária em cadeia',
    mainLinePt: 'Verbo nuclear: Εὐλογητὸς ὁ θεός… ὁ εὐλογήσας ἡμᾶς (v. 3). Tudo o mais pendura desta bênção por participantes (ἐκλεγέμενος→ἐκλέξατο, προορίσας), relativos (ἐν ᾧ) e finais (εἰς τὸ / εἰς ἔπαινον).',
    clauses: [
      { cue: 'ὁ εὐλογήσας… ἐν πάσῃ εὐλογίᾳ πνευματικῇ', ref: 'v. 3', role: 'Base + particípio causal/explicativo', notePt: 'ἐν Χριστῷ / ἐν τοῖς ἐπουρανίοις situam esfera e meio; evitar multiplicar “com” sem distinção.' },
      { cue: 'καθὼς ἐξελέξατο ἡμᾶς… εἶναι ἡμᾶς ἁγίους', ref: 'v. 4', role: 'Fundamento (καθώς) + infinitivo final', notePt: 'Discutir alcance de ἐν ἀγάπῃ (fim do v. 4 vs. início do v. 5) e declarar a opção na tradução.' },
      { cue: 'προορίσας… κατὰ τὴν εὐδοκίαν… εἰς ἔπαινον δόξης', ref: 'vv. 5–6', role: 'Particípio explicativo + padrão + final', notePt: 'Refrão εἰς ἔπαινον (vv. 6, 12, 14) marca macro-estrutura em três movimentos.' },
      { cue: 'ἐν ᾧ ἔχομεν τὴν ἀπολύτρωσιν… γνωρίσας… προθέμενος', ref: 'vv. 7–10', role: 'Relativo + participantes + infinitivo (εἰς οἰκονομίαν / ἀνακεφαλαιώσασθαι)', notePt: 'Manter diferença entre redenção presente (ἔχομεν) e consumação escatológica.' },
      { cue: 'ἐν ᾧ καὶ ἐκληρώθημεν προορισθέντες… ἀκούσαντες… πιστεύσαντες ἐσφραγίσθητε', ref: 'vv. 11–13', role: 'Relativos + particípios antecedentes (aoristo) antes de passiva principal', notePt: 'Em PT, converter cadeias de particípios em orações finitas claras sem inventar sucessão rígida onde o aspeto não o exige.' },
      { cue: 'ὅ ἐστιν ἀρραβὼν… εἰς ἀπολύτρωσιν τῆς περιποιήσεως', ref: 'v. 14', role: 'Aposto relativo conclusivo', notePt: 'ἀρραβών = garantia/penhor; preservar tensão «já / ainda não».' },
    ],
    translationWatchPt: 'Segmentar em 4–6 frases naturais em PT mantendo os três refrães de louvor e os pronomes (ἡμᾶς / ὑμᾶς) rastreáveis.',
  },
  {
    id: 'ps-php2', bookCode: 'PHP', chapter: 2, fromVerse: 5, toVerse: 11,
    title: 'Fp 2:5–11 · Humilhação e exaltação de Cristo',
    mainLinePt: 'Moldura: τοῦτο φρονεῖτε ἐν ὑμῖν ὃ καὶ ἐν Χριστῷ Ἰησοῦ (v. 5). Eixo narrativo: ἐταπείνωσεν ἑαυτόν (v. 8) → διὸ καὶ ὁ θεὸς αὐτὸν ὑπερύψωσεν (v. 9).',
    clauses: [
      { cue: 'ὃς ἐν μορφῇ θεοῦ ὑπάρχων… οὐχ ἁρπαγμὸν ἡγήσατο', ref: 'v. 6', role: 'Relativo + particípio concessivo/circunstancial + verbo de juízo', notePt: 'ἁρπαγμός: coisa a reter explorando vs. vantagem a alcançar — registar leitura escolhida sem esvaziar μορφῇ.' },
      { cue: 'ἀλλὰ ἑαυτὸν ἐκένωσεν μορφὴν δούλου λαβών', ref: 'v. 7', role: 'Contraste forte + particípios explicativos do esvaziamento', notePt: 'O esvaziamento é explicado pelos particípios seguintes, não por perda de divindade.' },
      { cue: 'ἐταπείνωσεν ἑαυτὸν γενόμενος ὑπήκοος μέχρι θανάτου', ref: 'v. 8', role: 'Aoristo principal + particípio + limite extremo', notePt: 'θανάτου δὲ σταυροῦ: δέ focal intensificador («inclusivamente / mais: morte de cruz»).' },
      { cue: 'διὸ καὶ ὁ θεὸς… ἐχαρίσατο… ἵνα… πᾶν γόνυ κάμψῃ', ref: 'vv. 9–10', role: 'Consequência (διό) + cláusula ἵνα com subjuntivos', notePt: 'Ligar a exaltação ao nome acima de todo o nome sem apagar a citação de Is 45:23.' },
      { cue: 'πᾶσα γλῶσσα ἐξομολογήσηται ὅτι κύριος Ἰησοῦς Χριστός', ref: 'v. 11', role: 'Conteúdo da confissão + final (εἰς δόξαν θεοῦ πατρός)', notePt: 'Manter o título Κύριος em destaque na frase final.' },
    ],
    translationWatchPt: 'Evitar paráfrase dogmática no corpo do texto; reservar alternativas sobre ἁρπαγμός e μορφή para nota de tradução no Caderno.',
  },
  {
    id: 'ps-rom5', bookCode: 'ROM', chapter: 5, fromVerse: 1, toVerse: 11,
    title: 'Rm 5:1–11 · Da justificação à esperança que não envergonha',
    mainLinePt: 'Particípio inicial: Δικαιωθέντες οὖν ἐκ πίστεως → asserção sobre paz/esperança → cadeia tribulação→perseverança→caráter→esperança → argumentos πολλῷ μᾶλλον.',
    clauses: [
      { cue: 'Δικαιωθέντες οὖν ἐκ πίστεως, εἰρήνην ἔχομεν / ἔχωμεν', ref: 'v. 1', role: 'Particípio causal/base + variante ω/ο', notePt: 'Ver caso GR602: leitura indicativa declarativa vs. exortativa; coerência com o período.' },
      { cue: 'δι’ οὗ καὶ τὴν προσαγωγὴν ἐσχήκαμεν… καυχώμεθα ἐπ’ ἐλπίδι', ref: 'v. 2', role: 'Relativo + perfeito (estado resultante) + jactância em esperança', notePt: 'καυχάομαι positivo em Deus/esperança; não reduzir sempre a vanglória negativa.' },
      { cue: 'οὐ μόνον δέ, ἀλλὰ… θλῖψις… ὑπομονὴν… δοκιμήν… ἐλπίδα', ref: 'vv. 3–5', role: 'Não só… mas também + cadeia ascendente + οὐ καταισχύνει', notePt: 'ὅτι ἡ ἀγάπη τοῦ θεοῦ ἐκκέχυται: genitivo subjetivo/objetivo discutido; declarar critério contextual.' },
      { cue: 'Χριστὸς… ὑπὲρ ἀσεβῶν ἀπέθανεν… συνίστησιν δὲ τὴν ἑαυτοῦ ἀγάπην', ref: 'vv. 6–8', role: 'Base cristológica + contraste retórico δίκαιος/ἀγαθός', notePt: 'Preservar ἔτι ὄντων ἡμῶν ἀσθενῶν / ἁμαρτωλών como estado simultâneo.' },
      { cue: 'πολλῷ οὖν μᾶλλον… σωθησόμεθα… κατηλλάγημεν… καταλλαγέντες', ref: 'vv. 9–11', role: 'Dois argumentos a fortiori + clímax καυχώμενοι ἐν τῷ θεῷ', notePt: 'Distinguir tempos da reconciliação (aoristo) e salvação futura (futuro) sem mecanizar.' },
    ],
    translationWatchPt: 'Manter conectivos οὖν / δέ / γάρ / διό visíveis na fluência do português para não esconder o fio argumentativo.',
  },
  {
    id: 'ps-rom8', bookCode: 'ROM', chapter: 8, fromVerse: 1, toVerse: 11,
    title: 'Rm 8:1–11 (porta de entrada para 8:1–39) · Nenhuma condenação e vida no Espírito',
    mainLinePt: 'Tese: Οὐδὲν ἄρα νῦν κατάκριμα τοῖς ἐν Χριστῷ Ἰησοῦ (v. 1) → razão γάρ (v. 2) → contraste κατὰ σάρκα / κατὰ πνεῦμα → condição real de habitação do Espírito (vv. 9–11).',
    clauses: [
      { cue: 'Οὐδὲν ἄρα νῦν κατάκριμα…', ref: 'v. 1', role: 'Inferência (ἄρα νῦν)', notePt: 'Sem acrescentar da TR «que não andam segundo a carne» ao texto principal SBLGNT; registar em nota textual se relevante.' },
      { cue: 'ὁ γὰρ νόμος τοῦ πνεύματος τῆς ζωῆς… ἠλευθέρωσέν σε', ref: 'v. 2', role: 'Fundamento (γάρ) + aoristo libertador', notePt: 'νόμος usado em sentido de princípio/poder vs. lei de Moisés — decidir pelo contraste imediato.' },
      { cue: 'τὸ γὰρ ἀδύνατον τοῦ νόμου… ὁ θεὸς… πέμψας… κατέκρινεν', ref: 'v. 3', role: 'Acusativo pendente retomado pela ação de Deus', notePt: 'Exemplo didático de construção suspensa (anacoluto/nominativo-acusativo de tópico) que pede reestruturação clara em PT.' },
      { cue: 'ἵνα τὸ δικαίωμα τοῦ νόμου πληρωθῇ ἐν ἡμῖν', ref: 'v. 4', role: 'Final + qualificação participial', notePt: 'Ligar aos que andam κατὰ πνεῦμα sem separar ética da obra de Cristo.' },
      { cue: 'εἰ δὲ πνεῦμα θεοῦ οἰκεῖ ἐν ὑμῖν… εἰ δέ τις πνεῦμα Χριστοῦ οὐκ ἔχει', ref: 'vv. 9–11', role: 'Condições de 1.ª classe + alternância πνεῦμα θεοῦ / Χριστοῦ / Χριστός', notePt: 'Observar sinonímia referencial trinitária sem forçar distinção rígida artificial.' },
    ],
    translationWatchPt: 'Depois de mapear vv. 1–11, abrir Rm 8 inteiro na Leitura em etapa <20×/<12× e seguir a cadeia até vv. 31–39 (τί οὖν ἐροῦμεν…).',
  },
  {
    id: 'ps-heb1', bookCode: 'HEB', chapter: 1, fromVerse: 1, toVerse: 4,
    title: 'Hb 1:1–4 · Quatro particípios em torno de «Deus falou no Filho»',
    mainLinePt: 'Verbo nuclear: ὁ θεὸς… ἐλάλησεν ἡμῖν ἐν υἱῷ (v. 2). Antes: correlação πολυμερῶς καὶ πολυτρόπως πάλαι ↔ ἐπ’ ἐσχάτου τῶν ἡμερῶν τούτων. Depois: ὃν ἔθηκεν / δι’ οὗ ἐποίησεν + ὢν / φέρων / καθαρισμὸν ποιησάμενος / ἐκάθισεν.',
    clauses: [
      { cue: 'Πολυμερῶς καὶ πολυτρόπως πάλαι… ἐν τοῖς προφήταις', ref: 'v. 1', role: 'Moldura contrastiva antiga revelação', notePt: 'Adverbios plurais: de muitas partes/maneiras vs. plenitude final — sem opor verdade antiga como falsa.' },
      { cue: 'ἐπ’ ἐσχάτου τῶν ἡμερῶν τούτων ἐλάλησεν ἡμῖν ἐν υἱῷ', ref: 'v. 2a', role: 'Predicação nuclear', notePt: 'ἐν υἱῷ sem artigo: qualidade/status filial em contraste com ἐν προφήταις; não traduzir «num filho qualquer».' },
      { cue: 'ὃν ἔθηκεν κληρονόμον… δι’ οὗ καὶ ἐποίησεν τοὺς αἰῶνας', ref: 'v. 2b', role: 'Dois relativos ligando herança e criação', notePt: 'Manter a dupla função mediadora do Filho.' },
      { cue: 'ὃς ὢν ἀπαύγασμα… φέρων… καθαρισμὸν ποιησάμενος', ref: 'v. 3', role: 'Três particípios (presente, presente, aoristo médio)', notePt: 'ὢν / φέρων descrevem ser e sustentação contínuos; ποιησάμενος antecede logicamente ἐκάθισεν.' },
      { cue: 'ἐκάθισεν ἐν δεξιᾷ… τοσούτῳ κρείττων γενόμενος… ὅσῳ διαφορώτερον… κεκληρονόμηκεν', ref: 'vv. 3b–4', role: 'Sessão real + comparação proporcional τοσούτῳ… ὅσῳ + perfeito', notePt: 'Preparar a cadeia de citações de 1:5–14 sobre superioridade aos anjos.' },
    ],
    translationWatchPt: 'Excelente exercício de GR604: transformar quatro particípios num período português elegante sem perder a progressão ser → sustentar → purificar → assentar-se.',
  },
];

export interface TranslationDecisionCase {
  id: string;
  verseId: string;
  domain: 'GR602 · Texto' | 'GR604 · Tradução' | 'Sintaxe · Artigo';
  title: string;
  issuePt: string;
  methodPt: string;
  options: ReadonlyArray<{ id: string; label: string; rationalePt: string; tradeoffPt: string }>;
}

/** Casos-modelo originais para treinar registo de decisões textuais e tradutórias com justificação explícita. */
export const TRANSLATION_CASES: readonly TranslationDecisionCase[] = [
  {
    id: 'td-jhn11', verseId: 'JHN.1.1', domain: 'Sintaxe · Artigo',
    title: 'Jo 1:1c · θεὸς ἦν ὁ λόγος',
    issuePt: 'Predicativo anartro θεός antes de ἦν, com sujeito articulado ὁ λόγος depois do verbo. Como traduzir sem inverter sujeito/predicativo nem reduzir a «um deus»?',
    methodPt: 'Identificar sujeito pelo artigo e concordância; distinguir ausência de artigo em predicativo pré-verbal de indefinição automática; reconhecer saliência qualitativa/definida debatida na exegese.',
    options: [
      { id: 'era-deus', label: '«e o Verbo era Deus»', rationalePt: 'Preserva sujeito (o Verbo) e força plena do predicativo em PT idiomático.', tradeoffPt: 'Move o predicativo para depois do verbo, como exige a ordem natural em português; perde-se a posição inicial de θεός, recuperável em nota.' },
      { id: 'deus-era', label: '«e Deus era o Verbo»', rationalePt: 'Imita a ordem grega palavra a palavra.', tradeoffPt: 'Em português soa como se «Deus» fosse sujeito definido identificado com o Verbo de forma convertível — ambíguo e enganador.' },
      { id: 'um-deus', label: '«e o Verbo era um deus»', rationalePt: 'Tenta refletir a ausência de artigo.', tradeoffPt: 'Importa categoria indefinida alheia à construção pré-verbal e choca com o monoteísmo joanino (1:1b; 20:28); não recomendado.' },
    ],
  },
  {
    id: 'td-rom51', verseId: 'ROM.5.1', domain: 'GR602 · Texto',
    title: 'Rm 5:1 · εἰρήνην ἔχομεν vs. ἔχωμεν',
    issuePt: 'Uma única letra (ο / ω) distingue indicativo («temos paz») de subjuntivo hortativo («tenhamos paz»). Na Koiné os dois sons convergiam foneticamente.',
    methodPt: 'Pesar testemunhos antigos e diversificados para ω (ἔχωμεν) face à probabilidade intrínseca/transcricional do indicativo numa secção declarativa; reconhecer debatedores respeitáveis nos dois lados e decidir se a tradução principal usa nota.',
    options: [
      { id: 'ind-nota', label: 'Indicativo no texto («temos paz») + nota com ἔχωμεν', rationalePt: 'Coerente com a sequência declarativa de 5:1–11 (ἐσχήκαμεν, καυχώμεθα) e com muitas traduções portuguesas.', tradeoffPt: 'Exige explicar por que não se segue simplesmente a leitura com apoio uncial muito forte.' },
      { id: 'subj-nota', label: 'Subjuntivo («gozemos / mantenhamos paz») + nota', rationalePt: 'Segue o apoio externo antigo (א* A B* C D K L etc.) e tradição de vários críticos.', tradeoffPt: 'Introduz exortação num parágrafo onde o fluxo imediato é fortemente indicativo.' },
      { id: 'oral-ambig', label: 'Registar homofonia ο/ω na aula sem esconder a variante', rationalePt: 'Treina consciência de ditado oral e itacismo na transmissão.', tradeoffPt: 'Não substitui a escolha de uma forma para a frase impressa.' },
    ],
  },
  {
    id: 'td-mrk141', verseId: 'MRK.1.41', domain: 'GR602 · Texto',
    title: 'Mc 1:41 · σπλαγχνισθείς vs. ὀργισθείς',
    issuePt: '«Movido de compaixão» (σπλαγχνισθείς, ampla maioria grega) vs. «irado/indignado» (ὀργισθείς, tradição ocidental: D, alguns latinos antigos, alusões patrísticas em debate).',
    methodPt: 'Equilibrar peso externo esmagador de σπλαγχνισθείς com a dificuldade de explicar o surgimento de ὀργισθείς se fosse secundário; distinguir dificuldade genuína de corrupção isolada.',
    options: [
      { id: 'comp-nota', label: '«Cheio de compaixão» no texto + nota sobre «irado»', rationalePt: 'Honra a evidência externa grega sem esconder a variante exegeticamente interessante.', tradeoffPt: 'A nota precisa ser breve para não desviar o leitor comum.' },
      { id: 'ira-nota', label: '«Indignado» no texto + nota', rationalePt: 'Aplica agressivamente a preferência pela leitura mais difícil explicável.', tradeoffPt: 'Apoia-se em base grega estreita e pede hipótese adicional sobre o motivo da ira.' },
    ],
  },
  {
    id: 'td-tit213', verseId: 'TIT.2.13', domain: 'Sintaxe · Artigo',
    title: 'Tt 2:13 · τοῦ μεγάλου θεοῦ καὶ σωτῆρος ἡμῶν Ἰησοῦ Χριστοῦ',
    issuePt: 'Construção TSKS (artigo–substantivo–καί–substantivo): uma só pessoa («nosso grande Deus e Salvador, Jesus Cristo») ou dois referentes?',
    methodPt: 'Aplicar as condições restritas da regra de Sharp (pessoal, singular, não próprio) em diálogo com o uso neotestamentário e patrístico, sem fingir que toda dúvida gramatical desaparece por slogan.',
    options: [
      { id: 'uma-pessoa', label: '«do nosso grande Deus e Salvador Jesus Cristo»', rationalePt: 'Lê os dois títulos unidos por um artigo como referência a Jesus Cristo, forte na construção TSKS.', tradeoffPt: 'Manter fronteira clara entre ἡμῶν e Ἰησοῦ Χριστοῦ para não sugerir dois salvadores.' },
      { id: 'nota-dois', label: 'Texto unitário + nota sobre leitura de dois referentes', rationalePt: 'Explicita a alternativa gramatical discutida na história da interpretação.', tradeoffPt: 'Útil em edição de estudo/Bancada; pesada em leitura litúrgica.' },
    ],
  },
  {
    id: 'td-heb29', verseId: 'HEB.2.9', domain: 'GR602 · Texto',
    title: 'Hb 2:9 · χάριτι θεοῦ vs. χωρὶς θεοῦ',
    issuePt: '«pela graça de Deus» provasse a morte em favor de todos (χάριτι) vs. leitura marginal «à parte de Deus / exceto Deus» (χωρὶς) referida por Orígenes/Jerónimo e presente em poucos testemunhos/margens.',
    methodPt: 'Comparar distribuição e antiguidade externas com mecanismo de alteração (confusão visual/auditiva, glosa marginal, dificuldade teológica interpretada).',
    options: [
      { id: 'graca', label: '«pela graça de Deus» no texto', rationalePt: 'Apoio manuscrito muito superior e coerência com o argumento de Hb 2.', tradeoffPt: 'Ainda exige explicar a relação com «exceto Deus» se um aluno levantar a variante patrística.' },
      { id: 'graca-nota', label: '«pela graça de Deus» + nota textual didática', rationalePt: 'Ensina critério externo sem tratar toda variante antiga como igualmente provável.', tradeoffPt: 'Exige síntese cuidadosa para não confundir «exceto Deus» com «sem Deus» na morte.' },
    ],
  },
];
