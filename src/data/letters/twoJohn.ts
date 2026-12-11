/** Percurso editorial em revisão; texto e etiquetas seguem o SBLGNT/MorphGNT incluído. */
export const TWO_JOHN_FIRST_VERSE = {
  verseId: '2JN.1.1', bookOrder: 63, chapter: 1, verse: 1, reference: '2 Jo 1:1',
  text: 'Ὁ πρεσβύτερος ἐκλεκτῇ κυρίᾳ καὶ τοῖς τέκνοις αὐτῆς, οὓς ἐγὼ ἀγαπῶ ἐν ἀληθείᾳ, καὶ οὐκ ἐγὼ μόνος ἀλλὰ καὶ πάντες οἱ ἐγνωκότες τὴν ἀλήθειαν,',
  words: [
    { surface: 'πρεσβύτερος', strongs: 4245, morph: 'A-NSM', label: 'adjetivo nominativo masculino singular, usado como título', gloss: 'ancião, presbítero' },
    { surface: 'κυρίᾳ', strongs: 2959, morph: 'N-DSF', label: 'substantivo dativo feminino singular', gloss: 'senhora' },
    { surface: 'τέκνοις', strongs: 5043, morph: 'N-DPN', label: 'substantivo dativo neutro plural', gloss: 'filhos' },
    { surface: 'οὓς', strongs: 3739, morph: 'RR-APM', label: 'pronome relativo acusativo masculino plural', gloss: 'a quem, os quais' },
    { surface: 'ἀγαπῶ', strongs: 25, morph: 'V-PAI-1S', label: 'presente ativo do indicativo, 1.ª singular', gloss: 'amo; lema ἀγαπάω' },
    { surface: 'ἀληθείᾳ', strongs: 225, morph: 'N-DSF', label: 'substantivo dativo feminino singular', gloss: 'verdade' },
    { surface: 'ἐγνωκότες', strongs: 1097, morph: 'V-XAP-NPM', label: 'particípio perfeito ativo, nominativo masculino plural', gloss: 'os que conhecem / conheceram, conforme o contexto' },
    { surface: 'ἀλήθειαν', strongs: 225, morph: 'N-ASF', label: 'substantivo acusativo feminino singular', gloss: 'verdade' },
  ],
  relatedLessons: [
    { id: 'gr101-u1-l1', block: 'exposicao', reason: 'Alfabeto e primeiros passos de leitura' },
    { id: 'gr102-u1-l1', block: 'exposicao', reason: 'Artigo e primeiras declinações' },
    { id: 'gr102-u1-l2', block: 'exposicao', reason: 'Concordância e formas substantivadas' },
    { id: 'gr201-u1-l1', block: 'exposicao', reason: 'Presente ativo e pessoa verbal' },
  ],
} as const;

/** O último trecho continua no versículo 2; isto é uma proposta editorial, não resposta única. */
export const TWO_JOHN_TRANSLATIONS = [
  'O presbítero à senhora eleita e aos seus filhos, a quem eu amo em verdade; e não somente eu, mas também todos os que conhecem a verdade,',
  'O ancião à senhora escolhida e aos seus filhos, a quem amo verdadeiramente — e não só eu, mas também todos os que conhecem a verdade,',
] as const;
export const TWO_JOHN_DRAFT_ID = 'carta-2jo-1-1:grToPt:traducao';
export const TWO_JOHN_LESSON_ID = 'carta-2jo-1-1';
