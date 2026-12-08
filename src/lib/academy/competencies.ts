import type { AcademyCourseId } from './types';

export type ReaderGlossThreshold = 30 | 20 | 12;

export interface CompetencyDefinition {
  id: string;
  courseId: AcademyCourseId;
  semester: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  description: string;
  masteryPct: number;
  /** Limiar de Reader's Edition ativo a partir desta etapa. */
  readerThreshold: ReaderGlossThreshold;
}

/**
 * Taxonomia inicial de competências (v1.4.0: GR101 ativo; demais cursos declarados no mapa
 * e ativados unidade a unidade após validação da lição-modelo).
 */
export const COMPETENCIES: readonly CompetencyDefinition[] = [
  {
    id: 'gr101.phon.alphabet',
    courseId: 'GR101',
    semester: 1,
    title: 'Reconhecimento das 24 letras e unciais',
    description: 'Associa grafema minúsculo/maiúsculo ao nome e valor fonológico sem depender de transliteração.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.vowels',
    courseId: 'GR101',
    semester: 1,
    title: 'Vogais breves, longas e contrastes η/ε e ω/ο',
    description: 'Distingue quantidade histórica relevante à acentuação e à morfologia na leitura Erasmiana e percebe a convergência Koiné.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.consonants',
    courseId: 'GR101',
    semester: 1,
    title: 'Oclusivas, aspiradas, duplas e sigma final',
    description: 'Lê σ/ς pela posição, distingue πτκ / φθχ / βγδ e reconhece ζ ξ ψ como encontros em um grafema.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.gamma_nasal',
    courseId: 'GR101',
    semester: 1,
    title: 'Gama nasal antes de velar (γγ, γκ, γξ, γχ)',
    description: 'Aplica a assimilação nasal do primeiro γ e separa corretamente sílaba e valor do segundo elemento.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.diphthongs',
    courseId: 'GR101',
    semester: 1,
    title: 'Ditongos próprios, impróprios e diérese',
    description: 'Lê αι ει οι υι αυ ευ ηυ ου como núcleo único, não vocaliza iota subscrito em ᾳ ῃ ῳ e separa vogais com trema.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.breathings_accents',
    courseId: 'GR101',
    semester: 1,
    title: 'Espíritos, acento tónico e leitura de formas frequentes',
    description: 'Respeita espírito áspero/brando na vogal ou ρ inicial e localiza a sílaba tónica em agudo e circunflexo.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.morph.first_forms',
    courseId: 'GR101',
    semester: 1,
    title: 'Primeiras pistas de desinência em formas reais',
    description: 'Observa -ς / -ν / -ῃ / -ῆς e ἦν·ἐστιν como pistas iniciais de função, antes do estudo sistemático das declinações em GR102.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.lex.john1_core',
    courseId: 'GR101',
    semester: 1,
    title: 'Núcleo lexical de Jo 1:1–4 e 1 Jo 1:5 (≥55×)',
    description: 'Reconhece sentidos-contextuais básicos de 12 lemas de alta frequência sem falácia etimológica.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.syllabification',
    courseId: 'GR101',
    semester: 1,
    title: 'Silabação real, elisão e crase',
    description: 'Divide palavras do NT por núcleos silábicos e encontros consonânticos legítimos e lê elisão (ἀπ’, δι’, ἀλλ’) e crase (κἀγώ, κἀκεῖνος) sem sílabas fantasma.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.accent_rules',
    courseId: 'GR101',
    semester: 1,
    title: 'Agudo, grave e circunflexo em movimento',
    description: 'Lê agudo que vira grave em fluxo (θεός → θεὸς), distingue circunflexo em penúltima longa + última breve e acompanha acento persistente vs. deslocado.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.phon.clitics',
    courseId: 'GR101',
    semester: 1,
    title: 'Proclíticos, enclíticos, οὐ/οὐκ/οὐχ e ν móvel',
    description: 'Agrupa palavras átonas com a palavra tónica, aplica οὐ/οὐκ/οὐχ pelo som seguinte, lê segundo acento antes de enclítico e reconhece ν móvel sem o confundir com desinência.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr101.lex.witness_walk',
    courseId: 'GR101',
    semester: 1,
    title: 'Léxico de testemunho e caminhada: Jo 1:5–14 · 1 Jo 1:6–10 (≥35×)',
    description: 'Reconhece lemas frequentes de testemunho, negação, vir/fazer-se, mundo e caminhar em contexto, sem transferir todo o campo teológico para uma única ocorrência.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.clause.core',
    courseId: 'GR102',
    semester: 1,
    title: 'Frase fundamental e frase copular',
    description: 'Localiza verbo, sujeito nominativo e complemento ou predicado nominativo em frases reais, usando artigo e concordância sem depender só da ordem das palavras.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.article',
    courseId: 'GR102',
    semester: 1,
    title: 'Artigo definido completo no singular e no plural',
    description: 'Reconhece e produz ὁ ἡ τό nos cinco casos, singular e plural, concordando em género, número e caso com o substantivo ou adjetivo.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.decl1',
    courseId: 'GR102',
    semester: 1,
    title: '1.ª declinação: η, α pura pós ε/ι/ρ, mista e masc. -ης',
    description: 'Decompõe e produz ἀλήθεια, ἡμέρα e δόξα no singular e plural, aplica a regra α/η após ε/ι/ρ e reconhece masculinos em -ης como προφήτης.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.decl2',
    courseId: 'GR102',
    semester: 1,
    title: '2.ª declinação: -ος e neutros em -ον',
    description: 'Decompõe λόγος/ἄνθρωπος e τέκνον/ἔργον, distingue -οι pl. de -ῳ dat. sg., -ους pl. de -ος sg. e aplica n.=ac.=voc. e plural -α nos neutros.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.syntax.prep_case',
    courseId: 'GR102',
    semester: 1,
    title: 'Primeiras preposições governadas por caso',
    description: 'Interpreta ἐν + dat., εἰς + ac., ἐκ/ἐξ e ἀπό + gen., πρός + ac. e παρά + gen./ac. pela forma real do grupo nominal, antes das nuances exegéticas de GR301.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.lex.household_glory',
    courseId: 'GR102',
    semester: 1,
    title: 'Léxico nominal de Jo 1:12–18 e 3 Jo 1: filiação, glória, dia (≥35×)',
    description: 'Reconhece nomes e adjetivos frequentes ligados a filiação, corpo, honra e tempo distinguindo radical/tema de desinência de caso.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.adjectives',
    courseId: 'GR102',
    semester: 1,
    title: 'Adjetivos 2–1–2 e concordância nos três géneros',
    description: 'Declina ἀγαθός -ή -όν e o padrão pós ε/ι/ρ ἅγιος -α -ον / δίκαιος -α -ον, faz o adjetivo concordar com o nome mesmo sem proximidade imediata e reconhece o recorte inicial de πᾶς.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.syntax.attr_pred',
    courseId: 'GR102',
    semester: 1,
    title: 'Posições atributiva, predicativa e substantivada',
    description: 'Distingue ὁ ἀγαθὸς ποιμήν / ὁ ποιμὴν ὁ καλός (atributiva), ἀγαθὸς ὁ θεός / ὁ θεὸς ἀγαθός (predicativa) e τῷ ἀγαπητῷ / τὰ ἴδια (substantivada), sem depender da ordem portuguesa.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.pronouns',
    courseId: 'GR102',
    semester: 1,
    title: 'Pronomes pessoais, αὐτός, demonstrativos e relativos iniciais',
    description: 'Distingue formas tónicas e enclíticas de ἐγώ/σύ, os três usos de αὐτός (pessoal, intensivo «mesmo», identitário «o mesmo»), οὗτος/ἐκεῖνος em posição predicativa e ὅς, ἥ, ὅ (género/número do antecedente; caso da função interna).',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.syntax.prep_system',
    courseId: 'GR102',
    semester: 1,
    title: 'Sistema de preposições de um, dois e três casos',
    description: 'Contrasta διά + gen./ac., μετά + gen./ac., περί + gen./ac., κατά + gen./ac., ὑπέρ e ὑπό + gen./ac., e παρά / ἐπί / πρός, lendo sempre preposição + artigo + desinência de caso.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.decl3',
    courseId: 'GR102',
    semester: 1,
    title: '3.ª declinação I: tema no genitivo, oclusivas/dentais e neutros -μα',
    description: 'Extrai o tema do genitivo singular, aplica desinências da 3.ª e encontros com σ (κ/γ/χ+σ→ξ em σάρξ; queda de dental em χάρις/χάριτος), reconhece neutros -μα/-ματος e os sincopados πατήρ, μήτηρ, ἀνήρ.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.lex.witness_service',
    courseId: 'GR102',
    semester: 1,
    title: 'Léxico de testemunho, mandamento e oração: Jo 1:19–51 · 1 Jo 2 · Mt 6 (≥35×)',
    description: 'Reconhece nomes, adjetivos e verbos frequentes de testemunho, busca, mandamento, reino e oração distinguindo tema de desinência e evitando etimologismos.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.decl3_extended',
    courseId: 'GR102',
    semester: 1,
    title: '3.ª declinação II: vocálicos, neutros -ος/-ους, γυνή/χείρ e adjetivos -ης/-ες',
    description: 'Distingue temas em -ις/-εως (πόλις, πίστις, κρίσις), -εύς/-έως (βασιλεύς, ἀρχιερεύς, γραμματεύς) e -ύς/-ύος (ἰχθύς), neutros -ος/-ους (ὄρος, ἔθνος), γυνή/γυναικός, χείρ/χερσίν, αἰών, ἄρχων/ἄρχοντος e adjetivos de duas terminações como ἀληθής -ές.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.comparison',
    courseId: 'GR102',
    semester: 1,
    title: 'πᾶς, πολύς, μέγας e graus comparativo e superlativo',
    description: 'Declina πᾶς/πᾶσα/πᾶν (tema παντ-), πολύς/πολλή/πολύ e μέγας/μεγάλη/μέγα na sua mistura de 3.ª e 2–1–2, reconhece μείζων/μεῖζον, πλεῖον/πλεῖστος e -τερος/-τατος (sufixos C/S no MorphGNT) e lê comparação com ἤ + mesmo caso ou genitivo de comparação.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.syntax.nominal_groups',
    courseId: 'GR102',
    semester: 1,
    title: 'Grupos nominais complexos, cadeias de genitivos e aposição',
    description: 'Segmenta por cola cadeias como τοῦ λόγου τῆς ζωῆς e βάπτισμα μετανοίας εἰς ἄφεσιν ἁμαρτιῶν, artigo substantivador com preposição, atributiva mediana expandida (τὴν ζωὴν τὴν αἰώνιον), aposição e relativo composto ἥτις sem dogmatismo morfológico.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.lex.fellowship_kingdom',
    courseId: 'GR102',
    semester: 1,
    title: 'Léxico de luz/trevas, discernimento, comunhão e evangelho (≥35×)',
    description: 'Reconhece vocabulário frequente de 1 Jo 1–4, Jo 4/15 e Mc 1/4 (luz e salvação, prova dos espíritos, alma e obra, alegria, evangelho e anúncio) ligando sentido contextual e forma morfológica.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.numerals',
    courseId: 'GR102',
    semester: 1,
    title: 'Numerais εἷς–τέσσαρες e negação quantitativa οὐδείς / μηδείς',
    description: 'Declina εἷς/μία/ἕν (tema ἑν-), δύο (n./ac. invariável; dat. δυσί(ν)), τρεῖς/τρία e τέσσαρες/τέσσαρα e distingue uso atributivo, substantivado com artigo, partitivo (εἷς τῶν δώδεκα) e οὐδείς vs. μηδείς.',
    masteryPct: 80,
    readerThreshold: 30,
  },
  {
    id: 'gr102.morph.reflexive_reciprocal',
    courseId: 'GR102',
    semester: 1,
    title: 'Pronomes reflexos (ἐμαυτοῦ, σεαυτοῦ, ἑαυτοῦ / αὑτοῦ) e recíproco ἀλλήλων',
    description: 'Distingue 1.ª, 2.ª e 3.ª pessoa do reflexo (incluindo αὑτ- de espírito suave vs. αὐτ- G846 e plural de 3.ª generalizado em Koiné) e o recíproco plural sem nominativo ἀλλήλων / ἀλλήλοις / ἀλλήλους.',
    masteryPct: 80,
    readerThreshold: 30,
  },
] as const;

export const COMPETENCY_MAP: ReadonlyMap<string, CompetencyDefinition> = new Map(
  COMPETENCIES.map((c) => [c.id, c]),
);

export const ACADEMY_COURSES: ReadonlyArray<{
  id: AcademyCourseId;
  semester: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  focus: string;
  companions: string;
  status: 'active_model' | 'planned';
}> = [
  { id: 'GR101', semester: 1, title: 'Fonética, Escrita & Leitura em Voz Alta', focus: 'Alfabeto em contexto, ditongos, espíritos, silabificação, acentos, proclíticos/enclíticos', companions: 'Mounce · Merkle & Plummer · Kibuuka', status: 'active_model' },
  { id: 'GR102', semester: 1, title: 'Frase & Morfologia Nominal', focus: 'Concordância, artigo, 1.ª–3.ª declinações, casos, adjetivos, pronomes, preposições', companions: 'Mounce · Merkle & Plummer · Kibuuka', status: 'active_model' },
  { id: 'GR201', semester: 2, title: 'Indicativo, Contratos & 6 Partes Principais', focus: 'Presente, imperfeito, futuro, aoristos, -θη-, perfeito, contratos, εἰμί, deponentes', companions: 'Mounce · Merkle & Plummer · Kibuuka', status: 'planned' },
  { id: 'GR202', semester: 2, title: 'Modos, Infinitivo, Particípio & -μι', focus: 'Subjuntivo, imperativo, optativo (reconhecimento), infinitivo articular, particípios, verbos -μι', companions: 'Mounce · Merkle & Plummer · Kibuuka', status: 'planned' },
  { id: 'GR203', semester: 2, title: 'Leitura I · 1 Jo 1–3 e Marcos/João', focus: 'Leitura guiada e fluência com Reader <30×; exame de Ano 1', companions: 'Merkle & Plummer · textos SBLGNT', status: 'planned' },
  { id: 'GR301', semester: 3, title: 'Sistema de Casos em Exegese', focus: 'Usos de genitivo, dativo, acusativo e vocativo em contexto real', companions: 'Wallace · Going Deeper', status: 'planned' },
  { id: 'GR302', semester: 3, title: 'Artigo, Pronomes, Condições & Orações', focus: 'Colwell, Sharp com condições, períodos condicionais e orações subordinadas', companions: 'Wallace · Going Deeper', status: 'planned' },
  { id: 'GR303', semester: 3, title: 'Leitura II · 1 João completo & Mc 1–8', focus: 'Exegese acompanhada e diagnóstico de erros de estudantes', companions: 'Wallace · Reader <30×', status: 'planned' },
  { id: 'GR401', semester: 4, title: 'Particípios, Infinitivos & Períodos', focus: 'Particípios adverbiais/atributivos/substantivos, genitivo absoluto, períodos longos', companions: 'Wallace · Going Deeper', status: 'planned' },
  { id: 'GR402', semester: 4, title: 'Aspeto em Contexto & Diagramação', focus: 'Cláusulas, proposições e aspeto verbal observado no texto', companions: 'Wallace · Campbell (ponte)', status: 'planned' },
  { id: 'GR403', semester: 4, title: 'Leitura III · Mc 9–16, Fp, Gl, Rm', focus: 'Reader <20×→<12×; Ef 1:3–14, Fp 2:5–11, Rm 5:1–11; 8:1–39; Hb 1:1–4', companions: 'SBLGNT · Wallace', status: 'planned' },
  { id: 'GR501', semester: 5, title: 'Semântica Lexical & Anti-Falácias', focus: 'Sentido vs. referência, raiz, transferência de totalidade, anacronismo, palavra-conceito', companions: 'Silva · Louw & Nida', status: 'planned' },
  { id: 'GR502', semester: 5, title: 'Aspeto Verbal & Voz Média', focus: 'Modelos tradicional, Porter/Fanning e Campbell em diálogo equilibrado', companions: 'Campbell · Silva · Wallace', status: 'planned' },
  { id: 'GR503', semester: 5, title: 'Análise do Discurso', focus: 'Marcado/não marcado, tópico/foco, molduras, conectivos, quadros de discurso', companions: 'Runge', status: 'planned' },
  { id: 'GR601', semester: 6, title: 'Lexicografia & Filologia Koiné', focus: 'Método contextual BDAG + domínios L&N; semitismos, itacismo, gramáticas de referência', companions: 'Louw & Nida · BDF/Robertson (refs)', status: 'planned' },
  { id: 'GR602', semester: 6, title: 'Crítica Textual do NT', focus: 'Testemunhas, critérios externos/internos, SBLGNT vs. TR/Byz em variantes clássicas', companions: 'Paroschi · método Metzger/NA28', status: 'planned' },
  { id: 'GR603', semester: 6, title: 'Oficinas Exegéticas Avançadas', focus: 'Do período grego à homilia/aula com argumentação filológica transparente', companions: 'Wallace · Runge · Silva', status: 'planned' },
  { id: 'GR604', semester: 6, title: 'Tradução Bíblica: Teoria & Prática', focus: 'Análise–transferência–reestruturação, proposições, metáforas, implícitos, coesão', companions: 'Nida & Taber · Beekman & Callow · Paroschi', status: 'planned' },
  { id: 'GR605', semester: 6, title: 'Didática do Grego & Portefólio', focus: 'Tradução anotada, plano de aula, correção de estudantes e defesa oral/escrita', companions: 'Síntese do percurso', status: 'planned' },
];
