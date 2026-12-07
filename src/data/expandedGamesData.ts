// Dados curados para os 6 novos jogos da v1.1.0.
// Todas as formas gregas foram verificadas contra o corpus SBLGNT/MorphGNT (testado em expandedGames.test.ts).

export interface ScriptioContinuaSeed {
  id: string;
  ref: string;
  words: string[];
  translationPt: string;
  notePt: string;
}

export const SCRIPTIO_CONTINUA_ROUNDS: ScriptioContinuaSeed[] = [
  {
    id: 'sc-1',
    ref: 'João 1:1a',
    words: ['Ἐν', 'ἀρχῇ', 'ἦν', 'ὁ', 'λόγος'],
    translationPt: 'No princípio era o Verbo',
    notePt: 'Nos papiros unciais não havia espaços nem acentos: ENARXHHNOLOGOS. Repare em ἦν + ὁ → HNO.',
  },
  {
    id: 'sc-2',
    ref: 'João 1:14a',
    words: ['Καὶ', 'ὁ', 'λόγος', 'σὰρξ', 'ἐγένετο'],
    translationPt: 'E o Verbo se fez carne',
    notePt: 'KAIHOLOGOSSARXEGENETO — a leitura contínua exige reconhecer o artigo HO colado às palavras vizinhas.',
  },
  {
    id: 'sc-3',
    ref: 'Efésios 2:8a',
    words: ['Τῇ', 'γὰρ', 'χάριτί', 'ἐστε', 'σεσῳσμένοι'],
    translationPt: 'Pois pela graça sois salvos',
    notePt: 'THGARXARITIESTESESWSMENOI — os ditongos EI/OI e o sigma final Σ no interior da cadeia testam a segmentação.',
  },
  {
    id: 'sc-4',
    ref: 'Romanos 8:1a',
    words: ['Οὐδὲν', 'ἄρα', 'νῦν', 'κατάκριμα'],
    translationPt: 'Nenhuma, portanto, agora condenação há',
    notePt: 'OUDENARANUNKATAKRIMA — partículas curtas como ARA e NUN desaparecem facilmente entre palavras longas.',
  },
  {
    id: 'sc-5',
    ref: '1 João 4:8b',
    words: ['ὁ', 'θεὸς', 'ἀγάπη', 'ἐστίν'],
    translationPt: 'Deus é amor',
    notePt: 'HOTHEOSAGAPHESTIN — o copista do P74/𝔓66 lia sem iota subscrito nem acentos circunflexos.',
  },
  {
    id: 'sc-6',
    ref: 'Apocalipse 1:8a',
    words: ['Ἐγώ', 'εἰμι', 'τὸ', 'Ἄλφα', 'καὶ', 'τὸ', 'Ὦ'],
    translationPt: 'Eu sou o Alfa e o Ómega',
    notePt: 'EGOEIMITOALFAKAITOW — TO repete-se; W final é a letra ómega (não o artigo).',
  },
];

export type DiphthongCategory = 'proprio' | 'improprio' | 'dierese';

export const DIPHTHONG_CATEGORY_LABELS: Record<DiphthongCategory, { title: string; hint: string }> = {
  proprio: { title: 'Ditongo próprio', hint: 'Duas vogais plenas na mesma sílaba (αι, ει, οι, υι, αυ, ευ, ηυ, ου)' },
  improprio: { title: 'Ditongo impróprio (iota subscrito)', hint: 'Vogal longa α/η/ω com iota subscrito (ᾳ, ῃ, ῳ)' },
  dierese: { title: 'Diérese (hiato)', hint: 'Trema ¨ sobre ι/υ: as vogais pronunciam-se em sílabas separadas' },
};

export interface DiphthongTrailSeed {
  id: string;
  /** Strong exato da forma no versículo citado (para rematch). */
  strongs?: string;
  word: string;
  /** Subsequência exata destacada na palavra (ex.: 'ῳ' em 'θεῷ'). */
  cluster: string;
  category: DiphthongCategory;
  ref: string;
  gloss: string;
  erasmianSyllables: string;
  explanation: string;
}

export const DIPHTHONG_TRAIL_ROUNDS: DiphthongTrailSeed[] = [
  { id: 'dt-1', strongs: 'G4102', word: 'πίστει', cluster: 'ει', category: 'proprio', ref: 'Gl 2:20', gloss: 'fé (dat.)', erasmianSyllables: 'πί-στει', explanation: 'ει é ditongo próprio: /eɪ/ na erasmiana, /i/ na koiné (iotacismo).' },
  { id: 'dt-2', strongs: 'G2316', word: 'θεῷ', cluster: 'ῳ', category: 'improprio', ref: 'Fp 2:6', gloss: 'a Deus (dat.)', erasmianSyllables: 'θε-ῷ', explanation: 'ῳ é ómega com iota subscrito (dativo da 2ª decl.): /oːi/ → /oː/ na koiné.' },
  { id: 'dt-3', strongs: 'G2268', word: 'Ἠσαΐας', cluster: 'αϊ', category: 'dierese', ref: 'Mt 3:3', gloss: 'Isaías', erasmianSyllables: 'Ἠ-σα-ΐ-ας', explanation: 'O trema em ΐ quebra o ditongo αι: lê-se a-í em sílabas separadas (do hebraico Yeshayahu).' },
  { id: 'dt-4', strongs: 'G2588', word: 'καρδίᾳ', cluster: 'ᾳ', category: 'improprio', ref: 'Mt 5:8', gloss: 'coração (dat.)', erasmianSyllables: 'καρ-δί-ᾳ', explanation: 'ᾳ é alfa com iota subscrito (dativo da 1ª decl.): /aːi/ na erasmiana, /a/ na koiné.' },
  { id: 'dt-5', strongs: 'G129', word: 'αἷμα', cluster: 'αἷ', category: 'proprio', ref: 'Jo 1:13', gloss: 'sangue', erasmianSyllables: 'αἷ-μα', explanation: 'αι com espírito áspero é ditongo próprio (/aɪ/); o espírito não cria diérese.' },
  { id: 'dt-6', strongs: 'G4336', word: 'προσηύχετο', cluster: 'ηυ', category: 'proprio', ref: 'Mc 1:35', gloss: 'orava', erasmianSyllables: 'προ-σηύ-χε-το', explanation: 'ηυ é ditongo próprio (/ɛːu/ erasmiano → /iv/ na koiné), típico do aumento de εὔχομαι.' },
  { id: 'dt-7', strongs: 'G5207', word: 'υἱός', cluster: 'υἱ', category: 'proprio', ref: 'Jo 3:16', gloss: 'Filho', erasmianSyllables: 'υἱ-ός', explanation: 'υι (aqui υἱ com áspero) é ditongo próprio (/yi/ erasmiano → /i/ na koiné).' },
  { id: 'dt-8', strongs: 'G2448', word: 'Ἰουδαΐα', cluster: 'αΐ', category: 'dierese', ref: 'Mt 2:1', gloss: 'Judeia', erasmianSyllables: 'Ἰ-ου-δα-ΐ-α', explanation: 'A palavra tem ου (ditongo) e αϊ (diérese): o trema separa α de ΐ.' },
  { id: 'dt-9', strongs: 'G3624', word: 'οἶκος', cluster: 'οἶ', category: 'proprio', ref: 'Lc 1:27', gloss: 'casa', erasmianSyllables: 'οἶ-κος', explanation: 'οι com espírito suave e circunflexo continua a ser ditongo próprio (/oɪ/ → /i/ na koiné).' },
  { id: 'dt-10', strongs: 'G1124', word: 'γραφῇ', cluster: 'ῃ', category: 'improprio', ref: '2Tm 3:16', gloss: 'Escritura (dat.)', erasmianSyllables: 'γρα-φῇ', explanation: 'ῃ é eta com iota subscrito: ditongo impróprio (/ɛːi/ → /i/ na koiné).' },
  { id: 'dt-11', strongs: 'G3475', word: 'Μωϋσῆς', cluster: 'ωϋ', category: 'dierese', ref: 'Jo 1:45', gloss: 'Moisés', erasmianSyllables: 'Μω-ϋ-σῆς', explanation: 'O trema em ϋ indica hiato ω-υ (transliteração de Moshéh), não ditongo.' },
  { id: 'dt-12', strongs: 'G266', word: 'ἁμαρτίᾳ', cluster: 'ᾳ', category: 'improprio', ref: 'Jo 8:34', gloss: 'pecado (dat.)', erasmianSyllables: 'ἁ-μαρ-τί-ᾳ', explanation: 'Observe que ίᾳ tem vogais em sílabas distintas por acentuação, mas ᾳ sozinho é ditongo impróprio.' },
  { id: 'dt-13', strongs: 'G846', word: 'αὐτοῦ', cluster: 'οῦ', category: 'proprio', ref: 'Jo 1:3', gloss: 'dele', erasmianSyllables: 'αὐ-τοῦ', explanation: 'αυ e ου são ditongos próprios: /aʊ/ e /uː/ (erasmiana). Apenas um cluster pode ser destacado de cada vez!' },
  { id: 'dt-14', strongs: 'G1338', word: 'διϊκνούμενος', cluster: 'ιϊ', category: 'dierese', ref: 'Hb 4:12', gloss: 'penetrando', erasmianSyllables: 'δι-ϊ-κνού-με-νος', explanation: 'Trema raro em ιϊ: separa o iota final da preposição διά do iota inicial de ἱκνέομαι.' },
];

export interface FalseFriendSeed {
  id: string;
  strongs?: string;
  lemma: string;
  ref: string;
  prompt: string;
  options: [string, string, string];
  correctIndex: number;
  explanation: string;
}

export const FALSE_FRIENDS_ROUNDS: FalseFriendSeed[] = [
  {
    id: 'ff-1',
    strongs: 'G3466',
    lemma: 'μυστήριον',
    ref: 'Ef 1:9',
    prompt: 'No NT, μυστήριον (ex.: "o mistério da sua vontade") significa sobretudo…',
    options: [
      'Um segredo esotérico inacessível, reservado a iniciados',
      'Um plano de Deus antes oculto e agora revelado em Cristo',
      'Um enigma filosófico que a razão humana jamais compreenderá',
    ],
    correctIndex: 1,
    explanation:
      'Falso amigo do português "mistério": na koiné neotestamentária não aponta para o incompreensível, mas para o que foi ocultado nos tempos antigos e agora tornado manifesto (cf. Rm 16:25–26; Cl 1:26).',
  },
  {
    id: 'ff-2',
    strongs: 'G1849',
    lemma: 'ἐξουσία',
    ref: 'Mt 28:18',
    prompt: 'Qual a diferença chave entre ἐξουσία ("toda a autoridade me foi dada") e δύναμις?',
    options: [
      'ἐξουσία é autoridade/delegação legítima; δύναμις é poder/capacidade de agir',
      'ἐξουσία é apenas força militar bruta; δύναμις é autoridade jurídica',
      'São sinónimos absolutos intermutáveis em todos os contextos',
    ],
    correctIndex: 0,
    explanation:
      'ἐξουσία (de ἔξεστιν, "é lícito") designa direito, permissão e autoridade delegada; δύναμις designa capacidade/potência eficaz. Cristo recebe autoridade régia legítima em Mt 28:18.',
  },
  {
    id: 'ff-3',
    strongs: 'G2537',
    lemma: 'καινός',
    ref: '2Co 5:17',
    prompt: 'Em "nova (καινή) criação", καινός contrasta tipicamente com νέος porque…',
    options: [
      'καινός indica novidade qualitativa (natureza/qualidade); νέος indica juventude ou recência no tempo',
      'καινός significa apenas "recém-fabricado ontem", enquanto νέος é eterno',
      'καινός é usado só para vinho novo e odres, nunca para realidades espirituais',
    ],
    correctIndex: 0,
    explanation:
      'καινός enfatiza o que é novo em espécie/qualidade, inédito em natureza (καινὴ διαθήκη, καινὴ κτίσις); νέος marca o que é jovem ou recente cronologicamente (ἄνθρωπος νέος).',
  },
  {
    id: 'ff-4',
    strongs: 'G25',
    lemma: 'ἀγαπάω / φιλέω',
    ref: 'Jo 5:20 · 2Tm 4:10',
    prompt: 'É correto afirmar que "ἀγαπάω é sempre amor divino incondicional e φιλέω é mera amizade humana"?',
    options: [
      'Sim, sem nenhuma exceção em todo o Novo Testamento',
      'Não: há sobreposição semântica real; o Pai φιλεῖ o Filho (Jo 5:20) e Demas ἠγάπησεν o presente século (2Tm 4:10)',
      'Sim, porque φιλέω nunca é usado de Deus na koiné',
    ],
    correctIndex: 1,
    explanation:
      'Este é um dos falsos amigos homiléticos mais repetidos. João usa ambos para o amor do Pai pelo Filho (ἀγαπᾷ em 3:35; φιλεῖ em 5:20) e pelos discípulos. O contexto decide o sentido, não uma regra rígida.',
  },
  {
    id: 'ff-5',
    strongs: 'G4561',
    lemma: 'σάρξ',
    ref: 'Jo 1:14 · Rm 8:9',
    prompt: 'Em João 1:14 ("ὁ λόγος σὰρξ ἐγένετο"), σάρξ significa…',
    options: [
      'A natureza pecaminosa e rebelde, tornando o Verbo pecador',
      'Apenas os músculos e tecidos, negando que tivesse alma humana',
      'A condição humana concreta e frágil em plenitude, sem conotação de pecado pessoal em Cristo',
    ],
    correctIndex: 2,
    explanation:
      'Em Paulo, σάρξ pode designar a existência em rebelião autónoma contra Deus ("andar segundo a carne"). Em Jo 1:14 designa a entrada do Verbo na verdadeira e frágil existência humana — sem pecado (Hb 4:15).',
  },
  {
    id: 'ff-6',
    strongs: 'G2889',
    lemma: 'κόσμος',
    ref: 'Jo 3:16 · Jo 15:18',
    prompt: 'Quando João usa κόσμος em Jo 3:16 e Jo 15:18 ("se o mundo vos odeia"), refere-se…',
    options: [
      'Sempre e apenas ao planeta Terra como esfera física',
      'À ordem humana (criada por Deus e amada por Ele, mas caída e frequentemente hostil a Cristo)',
      'Exclusivamente ao Império Romano pagão',
    ],
    correctIndex: 1,
    explanation:
      'κόσμος originalmente significa "ordem/ornamento" (daí "cosmética"). No NT raramente é o globo terrestre: designa a criação ordenada ou a humanidade organizada em autonomia face a Deus.',
  },
  {
    id: 'ff-7',
    strongs: 'G4102',
    lemma: 'πίστις',
    ref: 'Hb 11:1 · Gl 5:22',
    prompt: 'Reduzir πίστις a "assentimento intelectual sem evidência (fé cega)" é correto?',
    options: [
      'Não: envolve confiança pessoal, fidelidade e fidelidade confiável (pode até significar "fidelidade" em Gl 5:22)',
      'Sim: πίστις significa literalmente acreditar contra as provas',
      'Não: πίστις significa apenas cumprimento de rituais religiosos',
    ],
    correctIndex: 0,
    explanation:
      'πίστις / πιστεύω partem de πείθω (persuadir/confiar): é confiança pessoal baseada na fidelidade de quem promete, podendo também significar fidelidade/integridade (fruto do Espírito em Gl 5:22).',
  },
  {
    id: 'ff-8',
    strongs: 'G166',
    lemma: 'αἰώνιος',
    ref: 'Mt 25:46 · Jo 17:3',
    prompt: 'Em ζωὴ αἰώνιος ("vida eterna"), αἰώνιος carrega apenas a ideia de duração infinita?',
    options: [
      'Sim, é puramente matemático: tempo sem fim e nada mais',
      'Não: é qualitativo e escatológico — a vida pertencente ao αἰών vindouro, que já irrompe em Cristo (Jo 17:3)',
      'Não: significa sempre "temporário, de uma era curta"',
    ],
    correctIndex: 1,
    explanation:
      'Derivado de αἰών ("era/época"), αἰώνιος qualifica a realidade como pertencente à era vindoura de Deus. Jo 17:3 define-a relacionalmente: conhecer o único Deus verdadeiro e Jesus Cristo.',
  },
  {
    id: 'ff-9',
    strongs: 'G3875',
    lemma: 'παράκλητος / παρακαλέω',
    ref: 'Jo 14:16 · Rm 12:8',
    prompt: 'Traduzir παρακαλέω sempre por "consolar (aliviar tristeza)" é suficiente?',
    options: [
      'Sim, significa unicamente dar consolo emocional em funerais',
      'Não: o núcleo é chamar para junto de si — exortar, encorajar, admoestar, suplicar e também consolar',
      'Não: significa apenas convocar um tribunal militar',
    ],
    correctIndex: 1,
    explanation:
      'παρά ("junto") + καλέω ("chamar"): abrange exortação pastoral (1Ts 5:14), súplica (Fp 4:2), encorajamento e consolação (2Co 1:4). Daí παράκλητος = Advogado/Encorajador/Auxiliador.',
  },
  {
    id: 'ff-10',
    strongs: 'G1344',
    lemma: 'δικαιόω',
    ref: 'Rm 5:1 · Lc 7:35',
    prompt: 'No uso forense paulino ("justificados pela fé", Δικαιωθέντες ἐκ πίστεως), δικαιόω significa primariamente…',
    options: [
      'Declarar justo / absolver em juízo (veredito forense de retidão)',
      'Infundir quimicamente virtude até o pecador se tornar interiormente impecável',
      'Fazer penitência para compensar dívidas passadas',
    ],
    correctIndex: 0,
    explanation:
      'No contexto judicial da koiné e da LXX, δικαιόω é pronunciar um veredito de justiça/absolvição (cf. Dt 25:1 LXX; Rm 8:33, oposto a κατακρίνω). Não significa "tornar moralmente perfeito no ato".',
  },
];

export interface IntruderForm {
  surface: string;
  lemma: string;
  morphCode: string;
  note: string;
}

export interface IntruderRoundSeed {
  id: string;
  criterion: string;
  forms: [IntruderForm, IntruderForm, IntruderForm, IntruderForm];
  /** Índice 0..3 do intruso em `forms`. */
  intruderIndex: number;
  explanation: string;
  strongsFocus?: string;
}

const f = (surface: string, lemma: string, morphCode: string, note: string): IntruderForm => ({
  surface,
  lemma,
  morphCode,
  note,
});

export const INTRUDER_ROUNDS: IntruderRoundSeed[] = [
  {
    id: 'ig-1',
    criterion: 'Aoristo Ativo Indicativo, 3ª pessoa do singular',
    forms: [
      f('ἔγραψεν', 'γράφω', 'V-AAI-3S', 'Aoristo 1 (sigmático) 3ª sg. — ν móvel'),
      f('ἐποίησεν', 'ποιέω', 'V-AAI-3S', 'Aoristo 1 (contrato -έω → ησ-) 3ª sg.'),
      f('ἦλθεν', 'ἔρχομαι', 'V-AAI-3S', 'Aoristo 2 (tema λιθ-) 3ª sg.'),
      f('ποιεῖ', 'ποιέω', 'V-PAI-3S', 'Presente Ativo Indicativo 3ª sg. (sem aumento!)'),
    ],
    intruderIndex: 3,
    explanation:
      'ἔγραψεν (1º aor.), ἐποίησεν (1º aor.) e ἦλθεν (2º aor.) são todos Aoristo Ativo 3ª sg. com aumento syllábico. ποιεῖ é Presente Ativo 3ª sg.',
  },
  {
    id: 'ig-2',
    criterion: 'Genitivo Plural',
    forms: [
      f('ἀνθρώπων', 'ἄνθρωπος', 'N-GPM', 'Gen. pl. masc. (2ª decl.)'),
      f('λόγων', 'λόγος', 'N-GPM', 'Gen. pl. masc. (2ª decl.)'),
      f('ἀδελφοῖς', 'ἀδελφός', 'N-DPM', 'Dativo pl. masc. (-οις) — INTRUSO'),
      f('προφητῶν', 'προφήτης', 'N-GPM', 'Gen. pl. masc. (1ª decl. masc.)'),
    ],
    intruderIndex: 2,
    explanation:
      'ἀνθρώπων, λόγων e προφητῶν terminam em -ων (genitivo plural, com acento circunflexo na 1ª/2ª decl.). ἀδελφοῖς é Dativo plural (-οις).',
  },
  {
    id: 'ig-3',
    criterion: 'Forma que PODE ser Aoristo Ativo Indicativo, 1ª pessoa do singular (sincretismo aceite)',
    forms: [
      f('ἐκάλεσα', 'καλέω', 'V-AAI-1S', 'Apenas 1ª sg. (-σα)'),
      f('ἦλθον', 'ἔρχομαι', 'V-AAI-1S', 'Ambíguo: 1ª sg. OU 3ª pl. do 2º aoristo!'),
      f('εἶπον', 'λέγω', 'V-AAI-1S', 'Ambíguo: 1ª sg. OU 3ª pl. do 2º aoristo!'),
      f('προσεκύνησαν', 'προσκυνέω', 'V-AAI-3P', 'Apenas 3ª pl. (-σαν) — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'Cuidado com o sincretismo! No 2º aoristo (ἦλθον, εἶπον, ἔλαβον), a desinência -ον serve tanto para 1ª sg. como para 3ª pl. Mas o 1º aoristo -σαν (προσεκύνησαν) só pode ser 3ª pl.',
  },
  {
    id: 'ig-4',
    criterion: 'Neutro Plural (Nom./Acus. Pl.)',
    forms: [
      f('τέκνα', 'τέκνον', 'N-NPN', 'Neutro plural (-α), 2ª decl.'),
      f('ἔργα', 'ἔργον', 'N-NPN', 'Neutro plural (-α), 2ª decl. (nom./acus.)'),
      f('πνεύματα', 'πνεῦμα', 'N-NPN', 'Neutro plural (-ματα), 3ª decl.'),
      f('λόγοι', 'λόγος', 'N-NPM', 'Masculino nominativo plural (-οι) — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'τέκνα, ἔργα e πνεύματα são neutros plurais (em grego, sujeitos neutros plurais frequentemente regem verbo no singular!). λόγοι é masculino plural.',
  },
  {
    id: 'ig-5',
    criterion: 'Particípio Aoristo Ativo, Nominativo Singular Masculino',
    forms: [
      f('πιστεύσας', 'πιστεύω', 'V-AAP-NSM', 'Part. 1º aor. at. nom. sg. masc. (-σας)'),
      f('ἀκούσας', 'ἀκούω', 'V-AAP-NSM', 'Part. 1º aor. at. nom. sg. masc. (-σας)'),
      f('ἰδών', 'ὁράω', 'V-AAP-NSM', 'Part. 2º aor. at. nom. sg. masc. (-ών)'),
      f('εἰπόντος', 'λέγω', 'V-AAP-GSM', 'Part. 2º aor. at. GENITIVO sg. masc./neut. (-οντος) — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'πιστεύσας, ἀκούσας (1º aor.) e ἰδών (2º aor.) estão no nominativo sg. masc. εἰπόντος é genitivo sg. (-οντος), usado frequentemente em genitivo absoluto.',
  },
  {
    id: 'ig-6',
    criterion: 'Dativo Singular da 3ª Declinação (desinência -ι)',
    forms: [
      f('σαρκί', 'σάρξ', 'N-DSF', 'Dat. sg. fem. (tema σαρκ- + ι)'),
      f('ὀνόματι', 'ὄνομα', 'N-DSN', 'Dat. sg. neut. (tema ὀνοματ- + ι)'),
      f('πνεύματι', 'πνεῦμα', 'N-DSN', 'Dat. sg. neut. (tema πνευματ- + ι)'),
      f('χάριτος', 'χάρις', 'N-GSF', 'Genitivo sg. fem. (tema χαριτ- + ος) — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'σαρκί, ὀνόματι e πνεύματι têm o iota datival (-ι) da 3ª declinação. χάριτος revela o tema em -τ (χαριτ-), mas -ος é desinência de genitivo singular.',
  },
  {
    id: 'ig-7',
    criterion: 'Imperfeito Indicativo de εἰμί',
    forms: [
      f('ἦν', 'εἰμί', 'V-IAI-3S', 'Imperfeito 3ª sg. ("era")'),
      f('ἦσαν', 'εἰμί', 'V-IAI-3P', 'Imperfeito 3ª pl. ("eram")'),
      f('ἦμεν', 'εἰμί', 'V-IAI-1P', 'Imperfeito 1ª pl. ("éramos")'),
      f('εἰσιν', 'εἰμί', 'V-PAI-3P', 'Presente 3ª pl. ("são/estão") — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'ἦν, ἦσαν e ἦμεν são formas imperfeitas de εἰμί. εἰσιν é presente indicativo 3ª pl. (atenção: ἦτε pode ser imperfeito 2ª pl., mas também subjuntivo presente 2ª pl.!).',
  },
  {
    id: 'ig-8',
    criterion: 'Imperfeito Médio/Passivo ou Deponente, 3ª pessoa do singular',
    forms: [
      f('ἐπορεύετο', 'πορεύομαι', 'V-IMI-3S', 'Imperf. médio deponente 3ª sg. ("ia/caminhava")'),
      f('ἐδύνατο', 'δύναμαι', 'V-IMI-3S', 'Imperf. médio deponente 3ª sg. ("podia")'),
      f('ἐπληροῦτο', 'πληρόω', 'V-IPI-3S', 'Imperf. passivo 3ª sg. ("era cumprido")'),
      f('ἐποίει', 'ποιέω', 'V-IAI-3S', 'Imperf. ATIVO 3ª sg. ("fazia") — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'ἐπορεύετο, ἐδύνατο e ἐπληροῦτο têm a desinência média/passiva -ετο/-ατο com aumento. ἐποίει é imperfeito ativo (-ει contratado de -εε).',
  },
  {
    id: 'ig-9',
    criterion: 'Particípio Presente Ativo, Nominativo Plural Masculino',
    forms: [
      f('λέγοντες', 'λέγω', 'V-PAP-NPM', 'Pres. at. part. nom. pl. masc. (-οντες)'),
      f('ἔχοντες', 'ἔχω', 'V-PAP-NPM', 'Pres. at. part. nom. pl. masc. (-οντες)'),
      f('ἀκούοντες', 'ἀκούω', 'V-PAP-NPM', 'Pres. at. part. nom. pl. masc. (-οντες)'),
      f('ἐλθόντες', 'ἔρχομαι', 'V-AAP-NPM', 'AORISTO at. part. nom. pl. masc. (2º aor. λιθ-) — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'λέγοντες, ἔχοντες e ἀκούοντες são do presente. ἐλθόντες tem exatamente a mesma desinência (-οντες), mas o tema é de 2º aoristo (ἦλθον)! Só o tema revela o tempo.',
  },
  {
    id: 'ig-10',
    criterion: 'Genitivo Singular Feminino da 1ª Declinação',
    forms: [
      f('γραφῆς', 'γραφή', 'N-GSF', 'Gen. sg. fem. (-ῆς)'),
      f('δόξης', 'δόξα', 'N-GSF', 'Gen. sg. fem. (-ης após ξ)'),
      f('ἀληθείας', 'ἀλήθεια', 'N-GSF', 'Gen. sg. fem. (-ας longo após ε/ι/ρ)'),
      f('βασιλείᾳ', 'βασιλεία', 'N-DSF', 'Dativo sg. fem. (-ᾳ com iota subscrito) — INTRUSO'),
    ],
    intruderIndex: 3,
    explanation:
      'γραφῆς, δόξης e ἀληθείας são genitivos singulares. βασιλείᾳ tem iota subscrito (ᾳ), marca do dativo singular. (Nota: καρδίας/βασιλείας são homógrafas gen. sg. e acus. pl.!).',
  },
];
