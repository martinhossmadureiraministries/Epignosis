/** Ocorrências selecionadas em 2 João. A glossa do cartão é lexical, não uma tradução obrigatória. */
export const TWO_JOHN_VOCABULARY = [
  { strongs: 'G225', verseId: '2JN.1.1', surface: 'ἀληθείᾳ', excerpt: 'οὓς ἐγὼ ἀγαπῶ ἐν ἀληθείᾳ' },
  { strongs: 'G25', verseId: '2JN.1.1', surface: 'ἀγαπῶ', excerpt: 'οὓς ἐγὼ ἀγαπῶ ἐν ἀληθείᾳ' },
  { strongs: 'G3306', verseId: '2JN.1.2', surface: 'μένουσαν', excerpt: 'τὴν ἀλήθειαν τὴν μένουσαν ἐν ἡμῖν' },
  { strongs: 'G1515', verseId: '2JN.1.3', surface: 'εἰρήνη', excerpt: 'ἔσται μεθ’ ἡμῶν χάρις ἔλεος εἰρήνη' },
  { strongs: 'G26', verseId: '2JN.1.3', surface: 'ἀγάπῃ', excerpt: 'ἐν ἀληθείᾳ καὶ ἀγάπῃ' },
  { strongs: 'G1785', verseId: '2JN.1.4', surface: 'ἐντολὴν', excerpt: 'καθὼς ἐντολὴν ἐλάβομεν παρὰ τοῦ πατρός' },
  { strongs: 'G4043', verseId: '2JN.1.4', surface: 'περιπατοῦντας', excerpt: 'περιπατοῦντας ἐν ἀληθείᾳ' },
  { strongs: 'G1322', verseId: '2JN.1.9', surface: 'διδαχῇ', excerpt: 'ὁ μένων ἐν τῇ διδαχῇ' },
] as const;
export const TWO_JOHN_SRS_KEYS: ReadonlySet<string> = new Set(TWO_JOHN_VOCABULARY.map(item => item.strongs));
