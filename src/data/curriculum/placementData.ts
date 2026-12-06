export interface PlacementQuestion {
  id: string;
  targetLevel: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  greekSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/**
 * Teste de nivelamento diagnóstico: 10 questões (2 por nível).
 * O nível recomendado é o mais alto cujo bloco o aluno acerta integralmente (com tolerância de 1 erro isolado).
 */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl-1',
    targetLevel: 1,
    prompt: 'Qual é a transliteração correta desta palavra (com gama nasal)?',
    greekSnippet: 'ἄγγελος',
    options: ['aggelos', 'angelos', 'ankelos', 'agēlos'],
    correctIndex: 1,
    explanation: 'γ antes de γ, κ, ξ, χ soa como nasal "n": angelos ("mensageiro/anjo").',
  },
  {
    id: 'pl-2',
    targetLevel: 1,
    prompt: 'O iota subscrito em "ἐν ἀρχῇ" é marca típica de qual caso?',
    greekSnippet: 'ἐν ἀρχῇ',
    options: ['Nominativo', 'Genitivo', 'Dativo', 'Acusativo'],
    correctIndex: 2,
    explanation: 'Na 1ª e 2ª declinações, o dativo singular leva iota subscrito (-ῃ, -ῳ).',
  },
  {
    id: 'pl-3',
    targetLevel: 2,
    prompt: 'Qual é a análise morfológica de "τῷ πνεύματι" em Mt 5:3?',
    greekSnippet: 'τοῖς πτωχοῖς τῷ πνεύματι',
    options: [
      'Dativo singular neutro, 3ª declinação',
      'Genitivo plural masculino',
      'Acusativo singular masculino',
      'Nominativo plural neutro',
    ],
    correctIndex: 0,
    explanation: 'πνεῦμα (neutro em -μα, tema πνευματ-) no dativo singular: πνεύματι, com artigo τῷ.',
  },
  {
    id: 'pl-4',
    targetLevel: 2,
    prompt: 'A forma "Πάτερ" em "Πάτερ ἡμῶν" (Mt 6:9) está em qual caso?',
    greekSnippet: 'Πάτερ ἡμῶν ὁ ἐν τοῖς οὐρανοῖς',
    options: ['Nominativo', 'Acusativo', 'Genitivo', 'Vocativo'],
    correctIndex: 3,
    explanation: 'É vocativo singular de πατήρ (invocação direta), sem -ς e com acento recuado.',
  },
  {
    id: 'pl-5',
    targetLevel: 3,
    prompt: 'Em "σεσῳσμένοι ἐστέ" (Ef 2:8), que tempo/valor verbal tem "σεσῳσμένοι"?',
    greekSnippet: 'Τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ πίστεως',
    options: [
      'Aoristo ativo: ação pontual sem consequência',
      'Perfeito médio/passivo particípio: salvação efetuada com estado resultante permanente',
      'Futuro passivo: serão salvos um dia',
      'Imperfeito ativo: tentavam salvar-se',
    ],
    correctIndex: 1,
    explanation: 'σεσῳσμένοι (de σώζω, σεσωσ-) + ἐστέ = construção perifrástica de perfeito passivo.',
  },
  {
    id: 'pl-6',
    targetLevel: 3,
    prompt: 'De qual verbo é o 2º aoristo "ἦλθον"?',
    greekSnippet: 'ἦλθον πρὸς αὐτόν',
    options: ['ἔχω', 'ἔρχομαι', 'λαμβάνω', 'λύω'],
    correctIndex: 1,
    explanation: 'ἔρχομαι é supletivo: presente ἔρχομαι, futuro ἐλεύσομαι, aoristo ἦλθον.',
  },
  {
    id: 'pl-7',
    targetLevel: 4,
    prompt: 'Em "θεὸς ἦν ὁ λόγος" (Jo 1:1c), qual termo é o sujeito gramatical?',
    greekSnippet: 'καὶ θεὸς ἦν ὁ λόγος',
    options: ['θεός, porque vem primeiro', 'ὁ λόγος, porque tem artigo', 'Ambos são objetos diretos', 'Não há sujeito'],
    correctIndex: 1,
    explanation: 'Numa oração copulativa com dois nominativos, o articulado (ὁ λόγος) identifica o sujeito.',
  },
  {
    id: 'pl-8',
    targetLevel: 4,
    prompt: 'Em "Οὐδὲν ἄρα νῦν κατάκριμα", que função lógica exerce "ἄρα"?',
    greekSnippet: 'Οὐδὲν ἄρα νῦν κατάκριμα τοῖς ἐν Χριστῷ Ἰησοῦ',
    options: [
      'Negação',
      'Inferência/conclusão do argumento anterior (Rm 5–7)',
      'Pergunta direta',
      'Condição contrária aos fatos',
    ],
    correctIndex: 1,
    explanation: 'ἄρα é partícula inferencial pós-positiva ("portanto, por conseguinte").',
  },
  {
    id: 'pl-9',
    targetLevel: 5,
    prompt: 'Num manuscrito grego, o que representa "ΘΣ" com uma barra sobre as letras?',
    greekSnippet: 'ΘΣ',
    options: ['O número 29', 'Nomen sacrum contraído de θεός (nominativo)', 'Abreviação de θάνατος', 'Nota de parágrafo'],
    correctIndex: 1,
    explanation: 'Nomina sacra contraem θεός em ΘΣ (nom.), ΘΝ (ac.), ΘΥ (gen.), ΘΩ (dat.).',
  },
  {
    id: 'pl-10',
    targetLevel: 5,
    prompt: 'Na Septuaginta (LXX), o Salmo 23 ("O Senhor é o meu pastor") corresponde a qual numeração?',
    greekSnippet: 'Ψαλμὸς τῷ Δαυίδ · Κύριος ποιμαίνει με',
    options: ['Salmo 23', 'Salmo 22', 'Salmo 24', 'Salmo 119'],
    correctIndex: 1,
    explanation: 'A LXX une os Sl 9–10 do TM no Sl 9; assim Sl 23 TM = Sl 22 LXX.',
  },
];

export function evaluatePlacement(answers: Array<number | null>): {
  recommendedLevel: 1 | 2 | 3 | 4 | 5;
  correctCount: number;
  byLevel: Record<number, { correct: number; total: number }>;
} {
  const byLevel: Record<number, { correct: number; total: number }> = {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
  };
  let correctCount = 0;

  PLACEMENT_QUESTIONS.forEach((q, idx) => {
    byLevel[q.targetLevel]!.total += 1;
    if (answers[idx] === q.correctIndex) {
      byLevel[q.targetLevel]!.correct += 1;
      correctCount += 1;
    }
  });

  let recommendedLevel: 1 | 2 | 3 | 4 | 5 = 1;
  for (let lvl = 1; lvl <= 5; lvl++) {
    const block = byLevel[lvl]!;
    // Avança enquanto demonstrar domínio do bloco (2/2, ou 1/2 se o total geral >= 7)
    if (block.correct === block.total || (block.correct >= 1 && correctCount >= 7 && lvl < 4)) {
      recommendedLevel = lvl as 1 | 2 | 3 | 4 | 5;
    } else {
      break;
    }
  }

  return { recommendedLevel, correctCount, byLevel };
}
