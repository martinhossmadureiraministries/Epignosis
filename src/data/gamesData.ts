import type { MemoryPairSeed, WordOrderToken } from '../lib/greekGamesLogic';

export interface WordSearchRoundSeed {
  id: string;
  /** Strong do lema alvo para rematch. */
  strongs: string;
  prompt: string;
  hint: string;
  targetWord: string;
  lemma: string;
  seed: number;
}

export const WORD_SEARCH_ROUNDS: WordSearchRoundSeed[] = [
  {
    id: 'ws-1',
    strongs: 'G3089',
    prompt: 'Encontre o Aoristo Ativo Indicativo 1ª Sg de λύω',
    hint: 'Aumento ἐ- + λυ + formativo -σα (desatei)',
    targetWord: 'ἔλυσα',
    lemma: 'λύω',
    seed: 42,
  },
  {
    id: 'ws-2',
    strongs: 'G3056',
    prompt: 'Encontre o Dativo Singular Masculino de λόγος',
    hint: 'Terminação com iota subscrito (-ῳ)',
    targetWord: 'λόγῳ',
    lemma: 'λόγος',
    seed: 108,
  },
  {
    id: 'ws-3',
    strongs: 'G1125',
    prompt: 'Encontre o Perfeito Ativo Indicativo 3ª Sg de γράφω',
    hint: 'Reduplicação γε- + sufixo -κε',
    targetWord: 'γέγραφε',
    lemma: 'γράφω',
    seed: 215,
  },
  {
    id: 'ws-4',
    strongs: 'G4102',
    prompt: 'Encontre o Genitivo Singular de πίστις',
    hint: 'Substantivo da 3ª declinação em -εως',
    targetWord: 'πίστεως',
    lemma: 'πίστις',
    seed: 311,
  },
];

export interface WordOrderRoundSeed {
  id: string;
  ref: string;
  translationPt: string;
  emphasisNote: string;
  tokens: WordOrderToken[];
}

export const WORD_ORDER_ROUNDS: WordOrderRoundSeed[] = [
  {
    id: 'wo-1',
    ref: 'João 1:1 (Parte A)',
    translationPt: 'No princípio era o Verbo',
    emphasisNote: 'Ἐν ἀρχῇ vem na frente para ecoar Gênesis 1:1 antes de apresentar ὁ λόγος.',
    tokens: [
      { id: 't1', greek: 'Ἐν', gloss: 'Em', role: 'Preposição' },
      { id: 't2', greek: 'ἀρχῇ', gloss: 'princípio', role: 'Dativo Sg.' },
      { id: 't3', greek: 'ἦν', gloss: 'era', role: 'Verbo Imperf.' },
      { id: 't4', greek: 'ὁ', gloss: 'o', role: 'Artigo Nom.' },
      { id: 't5', greek: 'λόγος', gloss: 'Verbo', role: 'Sujeito Nom.' },
    ],
  },
  {
    id: 'wo-2',
    ref: '1 João 4:8 (Parte B)',
    translationPt: 'porque Deus é amor',
    emphasisNote: 'ὁ θεὸς leva artigo (sujeito); ἀγάπη vem sem artigo antes do verbo (predicativo qualitativo).',
    tokens: [
      { id: 'j1', greek: 'ὅτι', gloss: 'porque', role: 'Conjunção' },
      { id: 'j2', greek: 'ὁ', gloss: 'o', role: 'Artigo Nom.' },
      { id: 'j3', greek: 'θεὸς', gloss: 'Deus', role: 'Sujeito Nom.' },
      { id: 'j4', greek: 'ἀγάπη', gloss: 'amor', role: 'Predicativo' },
      { id: 'j5', greek: 'ἐστίν', gloss: 'é', role: 'Verbo Pres.' },
    ],
  },
  {
    id: 'wo-3',
    ref: 'Romanos 8:1',
    translationPt: 'Nenhuma, portanto, agora condenação há',
    emphasisNote: 'Οὐδὲν ("nenhuma") abre a frase com força retórica máxima, seguido da pós-positiva ἄρα.',
    tokens: [
      { id: 'r1', greek: 'Οὐδὲν', gloss: 'Nenhuma', role: 'Adjetivo Neg.' },
      { id: 'r2', greek: 'ἄρα', gloss: 'portanto', role: 'Pós-positiva' },
      { id: 'r3', greek: 'νῦν', gloss: 'agora', role: 'Advérbio' },
      { id: 'r4', greek: 'κατάκριμα', gloss: 'condenação', role: 'Subst. Neutro' },
    ],
  },
];

export const MEMORY_PARADIGM_PAIRS: MemoryPairSeed[] = [
  { pairId: 'm1', greek: 'λόγῳ', analysis: 'Substantivo, Dativo, Singular, Masculino', gloss: 'à/pela palavra' },
  { pairId: 'm2', greek: 'ἔλυσα', analysis: 'Verbo, Aoristo Ativo Indicativo, 1ª Sg.', gloss: 'eu desatei' },
  { pairId: 'm3', greek: 'τῆς γραφῆς', analysis: 'Substantivo, Genitivo, Singular, Feminino', gloss: 'da Escritura' },
  { pairId: 'm4', greek: 'λέλυκα', analysis: 'Verbo, Perfeito Ativo Indicativo, 1ª Sg.', gloss: 'tenho desatado' },
  { pairId: 'm5', greek: 'τὰ ἔργα', analysis: 'Substantivo, Nom./Acus., Plural, Neutro', gloss: 'as obras' },
  { pairId: 'm6', greek: 'πιστεύοντι', analysis: 'Particípio Presente Ativo, Dat., Sg., Masc.', gloss: 'ao que crê' },
];

export interface BlitzWordSeed {
  greek: string;
  gloss: string;
  hint: string;
}

export const TRANSLIT_BLITZ_WORDS: BlitzWordSeed[] = [
  { greek: 'λόγος', gloss: 'palavra, verbo', hint: 'logos' },
  { greek: 'θεός', gloss: 'Deus', hint: 'theos' },
  { greek: 'ἀγάπη', gloss: 'amor', hint: 'agape / agapi' },
  { greek: 'χάρις', gloss: 'graça', hint: 'charis / kharis' },
  { greek: 'πίστις', gloss: 'fé', hint: 'pistis' },
  { greek: 'πνεῦμα', gloss: 'espírito', hint: 'pneuma / pnevma' },
  { greek: 'κύριος', gloss: 'Senhor', hint: 'kyrios / kurios' },
  { greek: 'ζωή', gloss: 'vida', hint: 'zoe / zoi' },
  { greek: 'φῶς', gloss: 'luz', hint: 'phos / fos' },
  { greek: 'δόξα', gloss: 'glória', hint: 'doxa' },
  { greek: 'εἰρήνη', gloss: 'paz', hint: 'eirene / irini' },
  { greek: 'γραφή', gloss: 'Escritura', hint: 'graphe / grafi' },
];

export interface RootDetectiveRoundSeed {
  id: string;
  /** Strong representativo da família para rematch e revisão SM-2. */
  strongsFocus: string;
  root: string;
  meaning: string;
  candidates: Array<{ greek: string; gloss: string; isDerivative: boolean }>;
}

export const ROOT_DETECTIVE_ROUNDS: RootDetectiveRoundSeed[] = [
  {
    id: 'rd-1',
    strongsFocus: 'G1124',
    root: 'γραφ-',
    meaning: 'escrever, inscrever',
    candidates: [
      { greek: 'γραφή', gloss: 'Escritura', isDerivative: true },
      { greek: 'γράφω', gloss: 'escrever', isDerivative: true },
      { greek: 'γραμματεύς', gloss: 'escriba', isDerivative: true },
      { greek: 'ἐπιγραφή', gloss: 'inscrição', isDerivative: true },
      { greek: 'λόγος', gloss: 'palavra', isDerivative: false },
      { greek: 'φωνή', gloss: 'voz', isDerivative: false },
      { greek: 'ἀλήθεια', gloss: 'verdade', isDerivative: false },
      { greek: 'βιβλίον', gloss: 'livro', isDerivative: false },
    ],
  },
  {
    id: 'rd-2',
    strongsFocus: 'G4102',
    root: 'πιστ-',
    meaning: 'confiar, ser fiel',
    candidates: [
      { greek: 'πίστις', gloss: 'fé', isDerivative: true },
      { greek: 'πιστεύω', gloss: 'crer', isDerivative: true },
      { greek: 'πιστός', gloss: 'fiel', isDerivative: true },
      { greek: 'ἄπιστος', gloss: 'incrédulo', isDerivative: true },
      { greek: 'ἐλπίς', gloss: 'esperança', isDerivative: false },
      { greek: 'χάρις', gloss: 'graça', isDerivative: false },
      { greek: 'ἀγάπη', gloss: 'amor', isDerivative: false },
      { greek: 'δόξα', gloss: 'glória', isDerivative: false },
    ],
  },
  {
    id: 'rd-3',
    strongsFocus: 'G4982',
    root: 'σω- / σωτ-',
    meaning: 'salvar, resgatar, preservar',
    candidates: [
      { greek: 'σῴζω', gloss: 'salvar', isDerivative: true },
      { greek: 'σωτηρία', gloss: 'salvação', isDerivative: true },
      { greek: 'σωτήρ', gloss: 'Salvador', isDerivative: true },
      { greek: 'σωτήριον', gloss: 'livramento', isDerivative: true },
      { greek: 'σταυρός', gloss: 'cruz', isDerivative: false },
      { greek: 'θάνατος', gloss: 'morte', isDerivative: false },
      { greek: 'ἁμαρτία', gloss: 'pecado', isDerivative: false },
      { greek: 'ζωή', gloss: 'vida', isDerivative: false },
    ],
  },
];
