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

/** Abertura da carta: continuação da frase anterior e saudação, em revisão. */
export const TWO_JOHN_GREETING = {
  verses: [
    { verseId: '2JN.1.2', bookOrder: 63, chapter: 1, verse: 2, reference: '2 Jo 1:2', text: 'διὰ τὴν ἀλήθειαν τὴν μένουσαν ἐν ἡμῖν, καὶ μεθ’ ἡμῶν ἔσται εἰς τὸν αἰῶνα·' },
    { verseId: '2JN.1.3', bookOrder: 63, chapter: 1, verse: 3, reference: '2 Jo 1:3', text: 'ἔσται μεθ’ ἡμῶν χάρις ἔλεος εἰρήνη παρὰ θεοῦ πατρός, καὶ παρὰ Ἰησοῦ Χριστοῦ τοῦ υἱοῦ τοῦ πατρός, ἐν ἀληθείᾳ καὶ ἀγάπῃ.' },
  ],
  words: [
    { verse: 2, surface: 'ἀλήθειαν', strongs: 225, morph: 'N-ASF', label: 'acusativo feminino singular', gloss: 'verdade; com διὰ nesta expressão, «por causa da verdade»' },
    { verse: 2, surface: 'μένουσαν', strongs: 3306, morph: 'V-PAP-ASF', label: 'particípio presente ativo, acusativo feminino singular', gloss: 'a que permanece; ligado a ἀλήθειαν' },
    { verse: 2, surface: 'ἡμῖν', strongs: 1473, morph: 'RP-DP', label: 'pronome pessoal, dativo plural', gloss: 'nós; ἐν ἡμῖν: «em nós»' },
    { verse: 2, surface: 'ἡμῶν', strongs: 1473, morph: 'RP-GP', label: 'pronome pessoal, genitivo plural', gloss: 'nós; μεθ’ ἡμῶν: «connosco»' },
    { verse: 2, surface: 'ἔσται', strongs: 1510, morph: 'V-FMI-3S', label: 'futuro médio do indicativo, 3.ª singular', gloss: 'será / estará; lema εἰμί' },
    { verse: 3, surface: 'χάρις', strongs: 5485, morph: 'N-NSF', label: 'nominativo feminino singular', gloss: 'graça' },
    { verse: 3, surface: 'ἔλεος', strongs: 1656, morph: 'N-NSN', label: 'nominativo neutro singular', gloss: 'misericórdia' },
    { verse: 3, surface: 'εἰρήνη', strongs: 1515, morph: 'N-NSF', label: 'nominativo feminino singular', gloss: 'paz' },
    { verse: 3, surface: 'ἀγάπῃ', strongs: 26, morph: 'N-DSF', label: 'dativo feminino singular', gloss: 'amor; compare ἐν ἀληθείᾳ καὶ ἀγάπῃ' },
  ],
  relatedLessons: [
    { id: 'gr102-u1-l1', block: 'exposicao', reason: 'Artigo, casos e declinações' },
    { id: 'gr102-u1-l2', block: 'exposicao', reason: 'Concordância no grupo nominal' },
    { id: 'gr201-u1-l3', block: 'exposicao', reason: 'Futuro de εἰμί e leitura de 2 João' },
  ],
  translations: [
    'Por causa da verdade que permanece em nós e estará connosco para sempre. Estarão connosco graça, misericórdia e paz, da parte de Deus Pai e de Jesus Cristo, o Filho do Pai, em verdade e amor.',
    'Por causa da verdade que permanece em nós e ficará connosco para sempre. Graça, misericórdia e paz estarão connosco da parte de Deus Pai e de Jesus Cristo, o Filho do Pai, em verdade e amor.',
  ],
} as const;

/** 2 João 1:4–6. Formas e texto da edição incluída; notas e traduções aguardam revisão. */
export const TWO_JOHN_WALKING = {
  title: '2 João 1:4–6 · Andar na verdade e no amor',
  verses: [
    { verseId: '2JN.1.4', bookOrder: 63, chapter: 1, verse: 4, reference: '2 Jo 1:4', text: 'Ἐχάρην λίαν ὅτι εὕρηκα ἐκ τῶν τέκνων σου περιπατοῦντας ἐν ἀληθείᾳ, καθὼς ἐντολὴν ἐλάβομεν παρὰ τοῦ πατρός.' },
    { verseId: '2JN.1.5', bookOrder: 63, chapter: 1, verse: 5, reference: '2 Jo 1:5', text: 'καὶ νῦν ἐρωτῶ σε, κυρία, οὐχ ὡς ἐντολὴν καινὴν γράφων σοι ἀλλὰ ἣν εἴχομεν ἀπ’ ἀρχῆς, ἵνα ἀγαπῶμεν ἀλλήλους.' },
    { verseId: '2JN.1.6', bookOrder: 63, chapter: 1, verse: 6, reference: '2 Jo 1:6', text: 'καὶ αὕτη ἐστὶν ἡ ἀγάπη, ἵνα περιπατῶμεν κατὰ τὰς ἐντολὰς αὐτοῦ· αὕτη ἡ ἐντολή ἐστιν, καθὼς ἠκούσατε ἀπ’ ἀρχῆς, ἵνα ἐν αὐτῇ περιπατῆτε.' },
  ],
  words: [
    { verse: 4, surface: 'Ἐχάρην', strongs: 5463, morph: 'V-API-1S', label: 'aoristo passivo do indicativo, 1.ª singular, segundo o corpus', gloss: 'alegrei-me; a etiqueta passiva não impõe tradução passiva mecânica' },
    { verse: 4, surface: 'εὕρηκα', strongs: 2147, morph: 'V-XAI-1S', label: 'perfeito ativo do indicativo, 1.ª singular', gloss: 'encontrei; lema εὑρίσκω' },
    { verse: 4, surface: 'περιπατοῦντας', strongs: 4043, morph: 'V-PAP-APM', label: 'particípio presente ativo, acusativo masculino plural', gloss: 'andando; a construção refere-se aos filhos encontrados' },
    { verse: 4, surface: 'ἐλάβομεν', strongs: 2983, morph: 'V-AAI-1P', label: 'aoristo ativo do indicativo, 1.ª plural', gloss: 'recebemos; lema λαμβάνω' },
    { verse: 5, surface: 'ἐρωτῶ', strongs: 2065, morph: 'V-PAI-1S', label: 'presente ativo do indicativo, 1.ª singular', gloss: 'peço; lema ἐρωτάω' },
    { verse: 5, surface: 'εἴχομεν', strongs: 2192, morph: 'V-IAI-1P', label: 'imperfeito ativo do indicativo, 1.ª plural', gloss: 'tínhamos; lema ἔχω' },
    { verse: 5, surface: 'ἀγαπῶμεν', strongs: 25, morph: 'V-PAS-1P', label: 'presente ativo do subjuntivo, 1.ª plural', gloss: 'amemos; em ἵνα ἀγαπῶμεν ἀλλήλους' },
    { verse: 6, surface: 'περιπατῶμεν', strongs: 4043, morph: 'V-PAS-1P', label: 'presente ativo do subjuntivo, 1.ª plural', gloss: 'andemos; lema περιπατέω' },
    { verse: 6, surface: 'περιπατῆτε', strongs: 4043, morph: 'V-PAS-2P', label: 'presente ativo do subjuntivo, 2.ª plural', gloss: 'andeis; lema περιπατέω' },
  ],
  relatedLessons: [
    { id: 'gr201-u1-l1', block: 'exposicao', reason: 'Pessoa, número e introdução ao subjuntivo' },
    { id: 'gr201-u1-l2', block: 'exposicao', reason: 'Imperfeito ativo: compare εἴχομεν' },
    { id: 'gr201-u1-l5', block: 'exposicao', reason: 'Aoristo de λαμβάνω: compare ἐλάβομεν' },
    { id: 'gr201-u1-l8', block: 'exposicao', reason: 'Forma passiva e interpretação contextual' },
  ],
  explanations: [
    'No v. 4, o autor diz que se alegrou ao encontrar pessoas entre os filhos da destinatária andando na verdade. «Alguns dos teus filhos» é uma forma de traduzir ἐκ τῶν τέκνων σου; a frase não afirma por si só que os restantes não andem na verdade.',
    'O v. 5 contrasta um mandamento novo com aquele que tinham desde o princípio. A oração ἵνα ἀγαπῶμεν ἀλλήλους apresenta «que nos amemos uns aos outros»; o contexto deve orientar a ligação da oração.',
    'No v. 6, amor e mandamento são ligados ao andar. περιπατῶμεν e περιπατῆτε são subjuntivos: a primeira forma é 1.ª plural, a segunda 2.ª plural. A palavra ἵνα acompanha cada oração, mas não tem uma tradução única obrigatória em todas as frases.',
  ],
  translations: [
    'Muito me alegrei por encontrar alguns dos teus filhos andando na verdade, conforme o mandamento que recebemos do Pai. E agora peço-te, senhora, não como quem te escreve um mandamento novo, mas aquele que tínhamos desde o princípio: que nos amemos uns aos outros. E o amor é este: que andemos segundo os seus mandamentos. Este é o mandamento, como ouvistes desde o princípio: que andeis nele.',
    'Alegrei-me muito ao encontrar entre os teus filhos pessoas que andam na verdade, tal como recebemos mandamento do Pai. Agora rogo-te, senhora: não te escrevo como se fosse um mandamento novo, mas aquele que tínhamos desde o princípio — que nos amemos mutuamente. E nisto consiste o amor: em andarmos segundo os seus mandamentos. O mandamento, como ouvistes desde o princípio, é que andeis nele.',
  ],
} as const;

/** 2 João 1:7–9; dados editoriais em revisão, com etiquetas SBLGNT/MorphGNT. */
export const TWO_JOHN_WARNING = {
  title: '2 João 1:7–9 · Advertência e permanência',
  verses: [
    { verseId: '2JN.1.7', bookOrder: 63, chapter: 1, verse: 7, reference: '2 Jo 1:7', text: 'ὅτι πολλοὶ πλάνοι ἐξῆλθον εἰς τὸν κόσμον, οἱ μὴ ὁμολογοῦντες Ἰησοῦν Χριστὸν ἐρχόμενον ἐν σαρκί· οὗτός ἐστιν ὁ πλάνος καὶ ὁ ἀντίχριστος.' },
    { verseId: '2JN.1.8', bookOrder: 63, chapter: 1, verse: 8, reference: '2 Jo 1:8', text: 'βλέπετε ἑαυτούς, ἵνα μὴ ἀπολέσητε ἃ εἰργασάμεθα, ἀλλὰ μισθὸν πλήρη ἀπολάβητε.' },
    { verseId: '2JN.1.9', bookOrder: 63, chapter: 1, verse: 9, reference: '2 Jo 1:9', text: 'πᾶς ὁ προάγων καὶ μὴ μένων ἐν τῇ διδαχῇ τοῦ Χριστοῦ θεὸν οὐκ ἔχει· ὁ μένων ἐν τῇ διδαχῇ, οὗτος καὶ τὸν πατέρα καὶ τὸν υἱὸν ἔχει.' },
  ],
  words: [
    { verse: 7, surface: 'ἐξῆλθον', strongs: 1831, morph: 'V-AAI-3P', label: 'aoristo ativo do indicativo, 3.ª plural', gloss: 'saíram; lema ἐξέρχομαι' },
    { verse: 7, surface: 'ὁμολογοῦντες', strongs: 3670, morph: 'V-PAP-NPM', label: 'particípio presente ativo, nominativo masculino plural', gloss: 'confessando; com οἱ μή: «os que não confessam»' },
    { verse: 7, surface: 'ἐρχόμενον', strongs: 2064, morph: 'V-PMP-ASM', label: 'particípio presente médio, acusativo masculino singular, segundo o corpus', gloss: 'vindo; ligado a Ἰησοῦν Χριστόν na construção' },
    { verse: 8, surface: 'βλέπετε', strongs: 991, morph: 'V-PAD-2P', label: 'presente ativo do imperativo, 2.ª plural, segundo o corpus', gloss: 'vede, tende cuidado; a mesma grafia pode ter outra análise fora desta frase' },
    { verse: 8, surface: 'ἀπολέσητε', strongs: 622, morph: 'V-AAS-2P', label: 'aoristo ativo do subjuntivo, 2.ª plural', gloss: 'percais; com ἵνα μή na advertência' },
    { verse: 8, surface: 'εἰργασάμεθα', strongs: 2038, morph: 'V-AMI-1P', label: 'aoristo médio do indicativo, 1.ª plural', gloss: 'trabalhámos; a etiqueta do corpus identifica «nós» nesta edição' },
    { verse: 9, surface: 'μένων', strongs: 3306, morph: 'V-PAP-NSM', label: 'particípio presente ativo, nominativo masculino singular', gloss: 'permanecendo; com o artigo, «aquele que permanece»' },
    { verse: 9, surface: 'ἔχει', strongs: 2192, morph: 'V-PAI-3S', label: 'presente ativo do indicativo, 3.ª singular', gloss: 'tem; lema ἔχω' },
  ],
  relatedLessons: [
    { id: 'gr201-u1-l1', block: 'exposicao', reason: 'Formas finitas, modo e imperativo no contexto' },
    { id: 'gr201-u1-l6', block: 'exposicao', reason: 'Forma média e interpretação em contexto' },
    { id: 'gr201-u1-l9', block: 'exposicao', reason: 'Aoristo médio e pessoa em 2 João' },
  ],
  explanations: [
    'O v. 7 explica o motivo da advertência: «muitos enganadores saíram». O artigo com μὴ ὁμολογοῦντες identifica os que não confessam; ἐρχόμενον está ligado a Jesus Cristo na construção. Uma observação morfológica não decide, por si só, todas as questões históricas ou teológicas da passagem.',
    'No v. 8, βλέπετε é imperativo plural na análise do corpus: «tende cuidado». Depois, ἵνα μή acompanha ἀπολέσητε, subjuntivo aoristo plural. A edição aqui usada regista εἰργασάμεθα, «trabalhámos»; outras tradições textuais podem apresentar variantes.',
    'No v. 9, os particípios ligados ao artigo contrastam quem não permanece com quem permanece no ensino de Cristo. A expressão «ensino de Cristo» exige contexto: o genitivo, isoladamente, não resolve se o foco é o ensino dado por Cristo, o ensino sobre Cristo ou outra relação.',
  ],
  translations: [
    'Porque muitos enganadores saíram pelo mundo, os que não confessam Jesus Cristo vindo em carne. Este é o enganador e o anticristo. Tende cuidado convosco, para que não percais aquilo por que trabalhámos, mas recebais plena recompensa. Todo aquele que vai além e não permanece no ensino de Cristo não tem Deus; aquele que permanece no ensino tem tanto o Pai como o Filho.',
    'Pois muitos enganadores saíram para o mundo: são os que não confessam Jesus Cristo vindo em carne. Este é o enganador e o anticristo. Cuidai de vós mesmos para que não percais o que trabalhámos, mas recebais uma recompensa completa. Quem vai adiante e não permanece na doutrina de Cristo não tem Deus; quem permanece na doutrina, esse tem o Pai e o Filho.',
  ],
} as const;

/** Fecho de 2 João, texto e formas da edição SBLGNT/MorphGNT; interpretação em revisão. */
export const TWO_JOHN_CLOSING = {
  title: '2 João 1:10–13 · Acolhimento e despedida',
  verses: [
    { verseId: '2JN.1.10', bookOrder: 63, chapter: 1, verse: 10, reference: '2 Jo 1:10', text: 'εἴ τις ἔρχεται πρὸς ὑμᾶς καὶ ταύτην τὴν διδαχὴν οὐ φέρει, μὴ λαμβάνετε αὐτὸν εἰς οἰκίαν καὶ χαίρειν αὐτῷ μὴ λέγετε·' },
    { verseId: '2JN.1.11', bookOrder: 63, chapter: 1, verse: 11, reference: '2 Jo 1:11', text: 'ὁ λέγων γὰρ αὐτῷ χαίρειν κοινωνεῖ τοῖς ἔργοις αὐτοῦ τοῖς πονηροῖς.' },
    { verseId: '2JN.1.12', bookOrder: 63, chapter: 1, verse: 12, reference: '2 Jo 1:12', text: 'Πολλὰ ἔχων ὑμῖν γράφειν οὐκ ἐβουλήθην διὰ χάρτου καὶ μέλανος, ἀλλὰ ἐλπίζω γενέσθαι πρὸς ὑμᾶς καὶ στόμα πρὸς στόμα λαλῆσαι, ἵνα ἡ χαρὰ ὑμῶν πεπληρωμένη ᾖ.' },
    { verseId: '2JN.1.13', bookOrder: 63, chapter: 1, verse: 13, reference: '2 Jo 1:13', text: 'Ἀσπάζεταί σε τὰ τέκνα τῆς ἀδελφῆς σου τῆς ἐκλεκτῆς.' },
  ],
  words: [
    { verse: 10, surface: 'ἔρχεται', strongs: 2064, morph: 'V-PMI-3S', label: 'presente médio do indicativo, 3.ª singular', gloss: 'vem; forma média de ἔρχομαι não exige tradução passiva' },
    { verse: 10, surface: 'λαμβάνετε', strongs: 2983, morph: 'V-PAD-2P', label: 'presente ativo do imperativo, 2.ª plural, segundo o corpus', gloss: 'recebei; com μή, «não recebais» nesta instrução' },
    { verse: 10, surface: 'χαίρειν', strongs: 5463, morph: 'V-PAN', label: 'presente ativo do infinitivo', gloss: 'alegrar-se; em χαίρειν λέγειν, expressão de saudação' },
    { verse: 11, surface: 'λέγων', strongs: 3004, morph: 'V-PAP-NSM', label: 'particípio presente ativo, nominativo masculino singular', gloss: 'dizendo; com o artigo, «aquele que diz»' },
    { verse: 11, surface: 'κοινωνεῖ', strongs: 2841, morph: 'V-PAI-3S', label: 'presente ativo do indicativo, 3.ª singular', gloss: 'participa, toma parte; com dativo nesta oração' },
    { verse: 12, surface: 'ἐβουλήθην', strongs: 1014, morph: 'V-API-1S', label: 'aoristo passivo do indicativo, 1.ª singular, segundo o corpus', gloss: 'quis; a forma passiva não impõe «fui querido» na tradução' },
    { verse: 12, surface: 'γενέσθαι', strongs: 1096, morph: 'V-AMN', label: 'aoristo médio do infinitivo', gloss: 'ir / estar junto, conforme a construção com πρὸς ὑμᾶς' },
    { verse: 12, surface: 'πεπληρωμένη', strongs: 4137, morph: 'V-XPP-NSF', label: 'particípio perfeito passivo, nominativo feminino singular', gloss: 'completa; concorda com ἡ χαρά e acompanha ᾖ' },
    { verse: 12, surface: 'ᾖ', strongs: 1510, morph: 'V-PAS-3S', label: 'presente ativo do subjuntivo, 3.ª singular', gloss: 'seja / esteja; com ἵνα e πεπληρωμένη' },
    { verse: 13, surface: 'Ἀσπάζεταί', strongs: 782, morph: 'V-PMI-3S', label: 'presente médio do indicativo, 3.ª singular', gloss: 'saúda; o sujeito τὰ τέκνα é plural neutro' },
  ],
  relatedLessons: [
    { id: 'gr201-u1-l1', block: 'exposicao', reason: 'Imperativos, infinitivos e subjuntivo no fecho' },
    { id: 'gr201-u1-l6', block: 'exposicao', reason: 'Formas médias de ἔρχομαι e ἀσπάζομαι em contexto' },
    { id: 'gr201-u1-l9', block: 'exposicao', reason: 'Aoristo médio de γίνομαι e seus limites' },
  ],
  explanations: [
    'Os vv. 10–11 continuam a advertência dos vv. 7–9: εἴ introduz a condição, e μὴ λαμβάνετε / μὴ λέγετε são instruções plurais segundo a análise do corpus. χαίρειν λέγειν é uma expressão de saudação; ὁ λέγων identifica quem a pronuncia. O alcance histórico e a aplicação da advertência exigem a leitura do contexto, não apenas uma etiqueta gramatical.',
    'No v. 12, o autor contrapõe escrever por meio de papel e tinta ao desejo de estar com os destinatários e falar «boca a boca», isto é, pessoalmente. O infinitivo γενέσθαι depende de ἐλπίζω; ἵνα introduz a finalidade, com ᾖ e o particípio πεπληρωμένη concordando com χαρά. A edição deste corpus lê ὑμῶν («a vossa alegria»); há variantes noutras tradições.',
    'No v. 13, τὰ τέκνα («os filhos») é sujeito plural neutro de Ἀσπάζεταί, verbo singular; uma concordância singular com sujeito neutro plural é possível em grego. σε e σου são singulares, em contraste com ὑμᾶς / ὑμῖν no v. 12. A identidade da senhora e da irmã exige interpretação contextual, não é resolvida pela gramática.',
  ],
  translations: [
    'Se alguém vem a vós e não traz este ensino, não o recebais em casa nem lhe deis as boas-vindas; pois quem lhe dá as boas-vindas participa nas suas obras más. Embora tenha muitas coisas para vos escrever, não quis fazê-lo com papel e tinta, mas espero ir ter convosco e falar pessoalmente, para que a vossa alegria seja completa. Os filhos da tua irmã eleita saúdam-te.',
    'Se alguém vai ter convosco e não traz esta doutrina, não o acolhais em casa nem o saudeis; porque aquele que o saúda toma parte nas suas más obras. Tendo muito que vos escrever, não quis fazê-lo por meio de papel e tinta; antes, espero estar convosco e falar face a face, para que a vossa alegria esteja completa. Os filhos da tua irmã escolhida enviam-te saudações.',
  ],
} as const;
