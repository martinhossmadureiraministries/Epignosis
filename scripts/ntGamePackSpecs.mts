import { CURATED_BY_STRONGS } from '../src/data/curatedLexicon';
import { getBookByOrder } from '../src/data/ntBooks';
import { decodeMorphCode } from '../src/lib/morphGntParser';

type CompactToken = [surface: string, strongsNum: number, morphCode: string];
type CompactVerse = [number, number, number, string, CompactToken[], 0 | 1];
interface StrongMeta {
  p: string;
  g: string;
}

interface ClauseSpec {
  ref: [number, number, number];
  from: number;
  to: number;
  translationPt: string;
  emphasisNote: string;
  roles?: string[];
}

interface LacunaSpec {
  ref: [number, number, number];
  index: number;
  expected: string;
  distractors: [string, string, string];
  explanationPt: string;
  syntaxTag: string;
}

const CLAUSE_SPECS: ClauseSpec[] = [
  {
    ref: [43, 1, 1],
    from: 5,
    to: 12,
    translationPt: 'e o Verbo estava com Deus',
    emphasisNote:
      'πρὸς τὸν θεόν (acusativo) exprime comunhão pessoal face a face: distingue o Verbo de Deus sem o separar da Deidade.',
    roles: ['Conjunção', 'Artigo Nom.', 'Sujeito Nom.', 'Verbo Imperf.', 'Preposição + Acus.', 'Artigo Acus.', 'Objeto de πρός'],
  },
  {
    ref: [43, 14, 6],
    from: 4,
    to: 14,
    translationPt: 'Eu sou o caminho, e a verdade, e a vida',
    emphasisNote:
      'Ἐγώ é enfático (o sujeito já está em εἰμι). A tríade repete o artigo feminino ἡ, coordenando os três predicados com igual peso.',
    roles: [
      'Pronome Enfático', 'Verbo Pres. 1ª Sg.', 'Artigo Nom.', 'Predicado 1',
      'Conjunção', 'Artigo Nom.', 'Predicado 2', 'Conjunção', 'Artigo Nom.', 'Predicado 3',
    ],
  },
  {
    ref: [42, 2, 11],
    from: 1,
    to: 9,
    translationPt: 'nasceu-vos hoje um Salvador, que é Cristo Senhor',
    emphasisNote:
      'χριστὸς κύριος: ambos sem artigo em aposição predicativa a σωτήρ; ὅς (relativo) introduz a identidade messiânica.',
    roles: ['Aoristo Pass. 3ª Sg.', 'Dativo de Vantagem', 'Advérbio', 'Sujeito Nom.', 'Relativo Nom.', 'Verbo Pres. 3ª Sg.', 'Predicado', 'Predicado'],
  },
  {
    ref: [44, 17, 28],
    from: 0,
    to: 8,
    translationPt: 'pois nele vivemos, e nos movemos, e existimos',
    emphasisNote:
      'ἐν αὐτῷ vem antes da pós-positiva γάρ em posição de destaque; segue-se uma tríade na 1ª pessoa do plural.',
    roles: ['Preposição', 'Pronome Dat.', 'Pós-positiva', 'Verbo 1ª Pl.', 'Conjunção', 'Verbo 1ª Pl.', 'Conjunção', 'Verbo 1ª Pl.'],
  },
  {
    ref: [45, 5, 1],
    from: 0,
    to: 6,
    translationPt: 'Justificados, pois, pela fé, paz temos',
    emphasisNote:
      'Δικαιωθέντες (part. aoristo passivo) abre a oração: a justificação precede logicamente a paz. εἰρήνην antecede ἔχομεν por ênfase.',
    roles: ['Part. Aor. Pass.', 'Pós-positiva', 'Preposição', 'Genitivo de Meio', 'Objeto Acus.', 'Verbo Pres. 1ª Pl.'],
  },
  {
    ref: [45, 8, 28],
    from: 3,
    to: 11,
    translationPt: 'para os que amam a Deus, todas as coisas cooperam para o bem',
    emphasisNote:
      'τοῖς ἀγαπῶσι τὸν θεὸν (dativo de vantagem substantivado) abre o quadro; πάντα surge imediatamente antes de συνεργεῖ.',
    roles: ['Artigo Dat.', 'Part. Pres. Dat.', 'Artigo Acus.', 'Objeto do Part.', 'Pronome Acus.', 'Verbo Pres. 3ª Sg.', 'Preposição', 'Objeto de εἰς'],
  },
  {
    ref: [47, 5, 21],
    from: 0,
    to: 8,
    translationPt: 'Àquele que não conheceu pecado, por nós pecado fez',
    emphasisNote:
      'Quiasmo de ἁμαρτίαν: primeiro a inocência de Cristo (τὸν μὴ γνόντα ἁμαρτίαν), depois a imputação sacrificial (ἁμαρτίαν ἐποίησεν).',
    roles: ['Artigo Acus.', 'Negação', 'Part. Aor. Acus.', 'Objeto do Part.', 'Preposição', 'Pronome Gen.', 'Predicado Enfático', 'Verbo Aoristo 3ª Sg.'],
  },
  {
    ref: [50, 4, 13],
    from: 0,
    to: 6,
    translationPt: 'Tudo posso naquele que me fortalece',
    emphasisNote:
      'πάντα à frente marca o alcance total; ἐν τῷ ἐνδυναμοῦντί με usa artigo + particípio no dativo para designar uma pessoa (Cristo).',
    roles: ['Objeto Enfático', 'Verbo Pres. 1ª Sg.', 'Preposição', 'Artigo Dat.', 'Part. Pres. Dat.', 'Objeto do Part.'],
  },
  {
    ref: [51, 1, 15],
    from: 0,
    to: 7,
    translationPt: 'o qual é imagem do Deus invisível',
    emphasisNote:
      'Repetição do artigo genitivo τοῦ … τοῦ liga ἀοράτου diretamente a θεοῦ (epíteto articular).',
    roles: ['Relativo Nom.', 'Verbo Pres. 3ª Sg.', 'Predicado Nom.', 'Artigo Gen.', 'Substantivo Gen.', 'Artigo Gen.', 'Adjetivo Gen.'],
  },
  {
    ref: [55, 1, 7],
    from: 0,
    to: 8,
    translationPt: 'pois Deus não nos deu espírito de covardia',
    emphasisNote:
      'οὐ γάρ abre a negação causal; ὁ θεός (com artigo) surge posposto ao verbo como sujeito retomado.',
    roles: ['Negação', 'Pós-positiva', 'Aoristo 3ª Sg.', 'Objeto Indireto', 'Artigo Nom.', 'Sujeito Nom.', 'Objeto Acus.', 'Genitivo Qualitativo'],
  },
  {
    ref: [60, 1, 3],
    from: 0,
    to: 5,
    translationPt: 'Bendito seja o Deus e Pai',
    emphasisNote:
      'Um único artigo (ὁ) rege θεὸς καὶ πατήρ: ambos os termos designam a mesma pessoa (Regra de Granville Sharp).',
    roles: ['Adjetivo Predicativo', 'Artigo Único', 'Substantivo 1', 'Conjunção', 'Substantivo 2'],
  },
  {
    ref: [58, 4, 12],
    from: 0,
    to: 8,
    translationPt: 'Pois viva é a palavra de Deus, e eficaz',
    emphasisNote:
      'Ζῶν (particípio adjectival) vem antes de γάρ em posição enfática; ἐνεργής (com grave ἐνεργὴς) encerra a cláusula.',
    roles: ['Part. Predicativo', 'Pós-positiva', 'Artigo Nom.', 'Sujeito Nom.', 'Artigo Gen.', 'Genitivo', 'Conjunção', 'Adjetivo Predicativo'],
  },
  {
    ref: [59, 1, 17],
    from: 0,
    to: 7,
    translationPt: 'Toda boa dádiva e todo dom perfeito',
    emphasisNote:
      'Paralelismo poético sem artigo: Πᾶσα δόσις ἀγαθή (fem.) ∥ πᾶν δώρημα τέλειον (neutro).',
    roles: ['Quantificador Fem.', 'Substantivo Fem.', 'Adjetivo Fem.', 'Conjunção', 'Quantificador Neut.', 'Substantivo Neut.', 'Adjetivo Neut.'],
  },
  {
    ref: [62, 1, 5],
    from: 12,
    to: 17,
    translationPt: 'que Deus é luz',
    emphasisNote:
      'φῶς (sem artigo) vem antes de ἐστίν como predicado qualitativo, tal como ἀγάπη em 1Jo 4:8.',
    roles: ['Conjunção', 'Artigo Nom.', 'Sujeito Nom.', 'Predicado Anartro', 'Verbo Pres. 3ª Sg.'],
  },
  {
    ref: [66, 1, 8],
    from: 0,
    to: 7,
    translationPt: 'Eu sou o Alfa e o Ómega',
    emphasisNote:
      'As letras usam artigo neutro (τὸ Ἄλφα … τὸ Ὦ), apesar de o sujeito ser pessoal (Ἐγώ).',
    roles: ['Pronome Enfático', 'Verbo Pres. 1ª Sg.', 'Artigo Neutro', 'Letra Inicial', 'Conjunção', 'Artigo Neutro', 'Letra Final'],
  },
  {
    ref: [66, 5, 12],
    from: 3,
    to: 9,
    translationPt: 'Digno é o Cordeiro que foi imolado',
    emphasisNote:
      'Ἄξιόν (predicativo) abre o cântico; τὸ ἐσφαγμένον é epíteto articular (part. perfeito passivo) que recorda a cruz.',
    roles: ['Predicado Enfático', 'Verbo Pres. 3ª Sg.', 'Artigo Nom.', 'Sujeito Nom.', 'Artigo Nom.', 'Part. Perf. Pass.'],
  },
];

const LACUNA_SPECS: LacunaSpec[] = [
  {
    ref: [43, 1, 1],
    index: 10,
    expected: 'τὸν',
    distractors: ['τὸ', 'τῷ', 'τῶν'],
    syntaxTag: 'Caso regido por preposição',
    explanationPt:
      'πρός ("junto de / com") rege aqui o acusativo: πρὸς τὸν θεόν. τῷ seria dativo e τῶν genitivo; τὸ é neutro.',
  },
  {
    ref: [40, 6, 9],
    index: 8,
    expected: 'τοῖς',
    distractors: ['τοὺς', 'τῶν', 'οἱ'],
    syntaxTag: 'Concordância Dativo Plural',
    explanationPt:
      'ἐν rege o dativo. οὐρανοῖς é substantivo masculino dativo plural, exigindo o artigo τοῖς.',
  },
  {
    ref: [49, 2, 8],
    index: 0,
    expected: 'τῇ',
    distractors: ['τὴν', 'τῆς', 'ἡ'],
    syntaxTag: 'Dativo de causa',
    explanationPt:
      'χάριτί é feminino dativo singular. τῇ concorda em caso, género e número, exprimindo a causa/instrumento da salvação.',
  },
  {
    ref: [48, 2, 20],
    index: 18,
    expected: 'τῇ',
    distractors: ['τὴν', 'τῆς', 'ἡ'],
    syntaxTag: 'Artigo em aposição explicativa',
    explanationPt:
      'ἐν πίστει ζῶ τῇ τοῦ υἱοῦ τοῦ θεοῦ: τῇ (dat. fem. sg.) retoma πίστει e introduz o genitivo objetivo τοῦ υἱοῦ.',
  },
  {
    ref: [51, 1, 15],
    index: 5,
    expected: 'τοῦ',
    distractors: ['τὸν', 'τὸ', 'τῷ'],
    syntaxTag: 'Epíteto articular genitivo',
    explanationPt:
      'εἰκὼν τοῦ θεοῦ τοῦ ἀοράτου: o artigo genitivo masculino singular τοῦ liga o adjetivo ἀοράτου a θεοῦ.',
  },
  {
    ref: [51, 1, 15],
    index: 0,
    expected: 'ὅς',
    distractors: ['ὅν', 'ὃ', 'οἵ'],
    syntaxTag: 'Pronome relativo sujeito',
    explanationPt:
      'ὅς (nominativo masculino singular) retoma Cristo e atua como sujeito do verbo ἐστιν.',
  },
  {
    ref: [46, 15, 3],
    index: 5,
    expected: 'ὃ',
    distractors: ['ὅς', 'ᾧ', 'οἵ'],
    syntaxTag: 'Relativo objeto direto (atração)',
    explanationPt:
      'ὃ (acusativo neutro singular, com espírito suave e grave) funciona como objeto direto de παρέδωκα e παρέλαβον ("o que também recebi").',
  },
  {
    ref: [59, 1, 17],
    index: 16,
    expected: 'ᾧ',
    distractors: ['ὃν', 'οἷς', 'ὅς'],
    syntaxTag: 'Relativo regido por παρά',
    explanationPt:
      'παρά ("junto de / da parte de") rege o dativo de pessoa: παρ’ ᾧ οὐκ ἔνι παραλλαγή ("junto de quem não há mudança").',
  },
  {
    ref: [45, 8, 28],
    index: 3,
    expected: 'τοῖς',
    distractors: ['τοὺς', 'τῶν', 'οἱ'],
    syntaxTag: 'Dativo de vantagem substantivado',
    explanationPt:
      'τοῖς ἀγαπῶσι τὸν θεόν: artigo dativo plural concordando com o particípio ἀγαπῶσι ("para os que amam a Deus").',
  },
  {
    ref: [50, 4, 13],
    index: 3,
    expected: 'τῷ',
    distractors: ['τὸν', 'τοῦ', 'ὁ'],
    syntaxTag: 'Substantivação pelo artigo dativo',
    explanationPt:
      'ἐν rege dativo; τῷ ἐνδυναμοῦντί με = "naquele que me fortalece" (artigo dat. masc. sg. + particípio).',
  },
  {
    ref: [66, 1, 8],
    index: 2,
    expected: 'τὸ',
    distractors: ['ὁ', 'ἡ', 'τὸν'],
    syntaxTag: 'Neutro de letras indeclináveis',
    explanationPt:
      'Nomes de letras do alfabeto tomam artigo neutro: τὸ Ἄλφα καὶ τὸ Ὦ, mesmo com sujeito pessoal Ἐγώ.',
  },
  {
    ref: [58, 1, 3],
    index: 0,
    expected: 'ὃς',
    distractors: ['ὃν', 'ᾧ', 'οἵ'],
    syntaxTag: 'Relativo com acento grave',
    explanationPt:
      'ὃς (relativo nom. masc. sg.) perde o agudo para grave porque é seguido imediatamente de ὢν sem pausa.',
  },
  {
    ref: [42, 2, 11],
    index: 5,
    expected: 'ὅς',
    distractors: ['ἥ', 'ὅ', 'ὅν'],
    syntaxTag: 'Concordância do relativo',
    explanationPt:
      'ὅς concorda em género (masculino) e número (singular) com σωτήρ, e em caso (nominativo) com a função de sujeito de ἐστιν.',
  },
  {
    ref: [43, 14, 6],
    index: 6,
    expected: 'ἡ',
    distractors: ['ὁ', 'τὸ', 'τὴν'],
    syntaxTag: 'Artigo feminino nominativo',
    explanationPt:
      'ὁδός é substantivo feminino da 3ª declinação; como predicado definido no nominativo, exige ἡ.',
  },
];

function shortMorphRole(posCode: string, morphCode: string): string {
  const full = decodeMorphCode(posCode, morphCode);
  return full
    .replace('Substantivo', 'Subst.')
    .replace('Adjetivo', 'Adj.')
    .replace('Singular', 'Sg.')
    .replace('Plural', 'Pl.')
    .replace('Nominativo', 'Nom.')
    .replace('Acusativo', 'Acus.')
    .replace('Genitivo', 'Gen.')
    .replace('Dativo', 'Dat.')
    .replace('Vocativo', 'Voc.')
    .replace('Masculino', 'Masc.')
    .replace('Feminino', 'Fem.')
    .replace('Neutro', 'Neut.');
}

function firstPtGloss(strongs: string, fallbackEn: string, surface: string): string {
  const cur = CURATED_BY_STRONGS.get(strongs);
  if (strongs === 'G3588') return 'o/a';
  if (strongs === 'G2532') return 'e';
  if (strongs === 'G1063') return 'pois';
  if (strongs === 'G1161') return 'e/mas';
  const g = cur?.glossPt ?? fallbackEn;
  const first = g.split(/[,;/(]/)[0]!.trim();
  if (!first) return surface.toLowerCase();
  return /^[Α-ΩἈ-Ὧ]/.test(surface) ? first.charAt(0).toUpperCase() + first.slice(1) : first;
}

export interface NtClauseRound {
  id: string;
  ref: string;
  translationPt: string;
  emphasisNote: string;
  tokens: Array<{ id: string; greek: string; gloss: string; role: string; strongs: string }>;
}

export interface NtLacunaRound {
  id: string;
  ref: string;
  verseId: string;
  syntaxTag: string;
  explanationPt: string;
  strongs: string;
  contextBefore: string[];
  contextAfter: string[];
  correct: string;
  distractors: [string, string, string];
  parsingLabel: string;
  fullGreek: string;
}

export function buildNtGamePack(
  verses: CompactVerse[],
  strongsMeta: Record<string, StrongMeta>,
): { clauses: NtClauseRound[]; lacunae: NtLacunaRound[] } {
  const findVerse = ([b, c, v]: [number, number, number]): CompactVerse => {
    const row = verses.find((x) => x[0] === b && x[1] === c && x[2] === v);
    if (!row) throw new Error(`Versículo ${b}:${c}:${v} não encontrado no corpus.`);
    return row;
  };
  const refOf = (row: CompactVerse, suffix = ''): string => {
    const book = getBookByOrder(row[0])!;
    return `${book.name} ${row[1]}:${row[2]}${suffix}`;
  };

  const clauses: NtClauseRound[] = CLAUSE_SPECS.map((spec, idx) => {
    const row = findVerse(spec.ref);
    if (spec.from < 0 || spec.to > row[4].length || spec.to - spec.from < 3) {
      throw new Error(`Fatia inválida [${spec.from}, ${spec.to}) em ${refOf(row)}`);
    }
    const slice = row[4].slice(spec.from, spec.to);
    if (spec.roles && spec.roles.length !== slice.length) {
      throw new Error(
        `roles (${spec.roles.length}) != tokens (${slice.length}) em ${refOf(row)} [${spec.from},${spec.to})`,
      );
    }
    return {
      id: `nt-wo-${idx + 1}`,
      ref: refOf(row, spec.from > 0 || spec.to < row[4].length ? ' (cláusula)' : ''),
      translationPt: spec.translationPt,
      emphasisNote: spec.emphasisNote,
      tokens: slice.map(([surface, sNum, morph], i) => {
        const strongs = `G${sNum}`;
        const meta = strongsMeta[strongs];
        return {
          id: `ntw${idx + 1}_${i}`,
          greek: surface,
          gloss: firstPtGloss(strongs, meta.g, surface),
          role: spec.roles?.[i] ?? shortMorphRole(meta.p, morph),
          strongs,
        };
      }),
    };
  });

  const lacunae: NtLacunaRound[] = LACUNA_SPECS.map((spec, idx) => {
    const row = findVerse(spec.ref);
    const target = row[4][spec.index];
    if (!target || target[0] !== spec.expected) {
      throw new Error(
        `Lacuna ${refOf(row)}#${spec.index}: esperado "${spec.expected}", encontrado "${target?.[0]}".`,
      );
    }
    if (spec.distractors.includes(spec.expected) || new Set(spec.distractors).size !== 3) {
      throw new Error(`Distratores inválidos em ${refOf(row)}#${spec.index}.`);
    }
    const strongs = `G${target[1]}`;
    const before = row[4].slice(Math.max(0, spec.index - 4), spec.index).map((t) => t[0]);
    const after = row[4].slice(spec.index + 1, spec.index + 5).map((t) => t[0]);
    return {
      id: `lac-${idx + 1}`,
      ref: refOf(row),
      verseId: `${getBookByOrder(row[0])!.code}.${row[1]}.${row[2]}`,
      syntaxTag: spec.syntaxTag,
      explanationPt: spec.explanationPt,
      strongs,
      contextBefore: before,
      contextAfter: after,
      correct: spec.expected,
      distractors: spec.distractors,
      parsingLabel: decodeMorphCode(strongsMeta[strongs].p, target[2]),
      fullGreek: row[3],
    };
  });

  return { clauses, lacunae };
}
