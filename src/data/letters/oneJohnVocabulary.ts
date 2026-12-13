/** Vocabulário selecionado por capítulo; cada ocorrência é atestada no corpus incluído. */
export const ONE_JOHN_VOCABULARY = [
  { strongs: 'G3056', verseId: '1JN.1.1', surface: 'λόγου', excerpt: 'περὶ τοῦ λόγου τῆς ζωῆς' },
  { strongs: 'G191', verseId: '1JN.1.3', surface: 'ἀκηκόαμεν', excerpt: 'ὃ ἑωράκαμεν καὶ ἀκηκόαμεν' },
  { strongs: 'G5457', verseId: '1JN.1.5', surface: 'φῶς', excerpt: 'ὁ θεὸς φῶς ἐστιν' },
  { strongs: 'G266', verseId: '1JN.1.9', surface: 'ἁμαρτίας', excerpt: 'ἐὰν ὁμολογῶμεν τὰς ἁμαρτίας ἡμῶν' },
  { strongs: 'G1097', verseId: '1JN.2.3', surface: 'γινώσκομεν', excerpt: 'γινώσκομεν ὅτι ἐγνώκαμεν αὐτόν' },
  { strongs: 'G1785', verseId: '1JN.2.3', surface: 'ἐντολὰς', excerpt: 'ἐὰν τὰς ἐντολὰς αὐτοῦ τηρῶμεν' },
  { strongs: 'G5083', verseId: '1JN.2.3', surface: 'τηρῶμεν', excerpt: 'ἐὰν τὰς ἐντολὰς αὐτοῦ τηρῶμεν' },
  { strongs: 'G3306', verseId: '1JN.2.10', surface: 'μένει', excerpt: 'ὁ ἀγαπῶν τὸν ἀδελφὸν αὐτοῦ ἐν τῷ φωτὶ μένει' },
  { strongs: 'G2889', verseId: '1JN.2.15', surface: 'κόσμον', excerpt: 'Μὴ ἀγαπᾶτε τὸν κόσμον' },
  { strongs: 'G26', verseId: '1JN.3.1', surface: 'ἀγάπην', excerpt: 'ἴδετε ποταπὴν ἀγάπην δέδωκεν ἡμῖν ὁ πατὴρ' },
  { strongs: 'G5043', verseId: '1JN.3.2', surface: 'τέκνα', excerpt: 'νῦν τέκνα θεοῦ ἐσμεν' },
  { strongs: 'G5590', verseId: '1JN.3.16', surface: 'ψυχὴν', excerpt: 'ὑπὲρ ἡμῶν τὴν ψυχὴν αὐτοῦ ἔθηκεν' },
  { strongs: 'G2041', verseId: '1JN.3.18', surface: 'ἔργῳ', excerpt: 'ἀλλὰ ἐν ἔργῳ καὶ ἀληθείᾳ' },
  { strongs: 'G4151', verseId: '1JN.4.1', surface: 'πνεύματα', excerpt: 'ἀλλὰ δοκιμάζετε τὰ πνεύματα' },
  { strongs: 'G1080', verseId: '1JN.4.7', surface: 'γεγέννηται', excerpt: 'ὁ ἀγαπῶν ἐκ τοῦ θεοῦ γεγέννηται' },
  { strongs: 'G5401', verseId: '1JN.4.18', surface: 'φόβος', excerpt: 'φόβος οὐκ ἔστιν ἐν τῇ ἀγάπῃ' },
  { strongs: 'G25', verseId: '1JN.4.19', surface: 'ἀγαπῶμεν', excerpt: 'ἡμεῖς ἀγαπῶμεν, ὅτι αὐτὸς πρῶτος ἠγάπησεν ἡμᾶς' },
  { strongs: 'G4100', verseId: '1JN.5.1', surface: 'πιστεύων', excerpt: 'Πᾶς ὁ πιστεύων ὅτι Ἰησοῦς ἐστιν ὁ χριστὸς' },
  { strongs: 'G4102', verseId: '1JN.5.4', surface: 'πίστις', excerpt: 'ἡ πίστις ἡμῶν' },
  { strongs: 'G3141', verseId: '1JN.5.11', surface: 'μαρτυρία', excerpt: 'καὶ αὕτη ἐστὶν ἡ μαρτυρία' },
  { strongs: 'G2222', verseId: '1JN.5.11', surface: 'ζωὴν', excerpt: 'ζωὴν αἰώνιον ἔδωκεν ὁ θεὸς ἡμῖν' },
  { strongs: 'G5442', verseId: '1JN.5.21', surface: 'φυλάξατε', excerpt: 'Τεκνία, φυλάξατε ἑαυτὰ ἀπὸ τῶν εἰδώλων' },
] as const;

/** Sets filtram a fila existente, não criam nem reiniciam cartões. */
export const ONE_JOHN_SRS_KEYS: ReadonlySet<string> = new Set(ONE_JOHN_VOCABULARY.map(item => item.strongs));
export function oneJohnChapterKeys(chapter: number): ReadonlySet<string> {
  return new Set(ONE_JOHN_VOCABULARY.filter(item => Number(item.verseId.split('.')[1]) === chapter).map(item => item.strongs));
}
