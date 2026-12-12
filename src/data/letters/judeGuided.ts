/** Perguntas em contexto, sem registo de progresso; texto SBLGNT/MorphGNT. */
import type { GuidedQuestion } from '../../components/letters/GuidedQuestions';
export const JUDE_GUIDED: Record<'inicio' | 'lembrete' | 'contraste' | 'imagens' | 'profecia' | 'apostolos' | 'misericordia' | 'louvor', readonly GuidedQuestion[]> = {
  inicio: [
    { id: 'jgi1', verseId: 'JUD.1.1', greek: 'ἠγαπημένοις καὶ Ἰησοῦ Χριστῷ τετηρημένοις κλητοῖς', question: 'O que ἠγαπημένοις e τετηρημένοις têm em comum?', options: ['São particípios perfeitos passivos no dativo plural', 'São imperativos no singular', 'São infinitivos ativos'], correct: 0, feedback: 'Ambos são particípios perfeitos passivos, dativo masculino plural, ligados aos chamados.' },
    { id: 'jgi2', verseId: 'JUD.1.3', greek: 'τῇ ἅπαξ παραδοθείσῃ τοῖς ἁγίοις πίστει', question: 'Com que palavra concorda παραδοθείσῃ?', options: ['ἁγίοις', 'πίστει', 'ἅπαξ'], correct: 1, feedback: 'παραδοθείσῃ e πίστει são dativo feminino singular, apesar da distância.' },
    { id: 'jgi3', verseId: 'JUD.1.3', greek: 'ἀνάγκην ἔσχον γράψαι ὑμῖν', question: 'Qual é o verbo finito nesta expressão?', options: ['γράψαι', 'ἀνάγκην', 'ἔσχον'], correct: 2, feedback: 'ἔσχον é indicativo aoristo, 1.ª singular; γράψαι é infinitivo.' },
  ],
  lembrete: [
    { id: 'jgl1', verseId: 'JUD.1.5', greek: 'Ὑπομνῆσαι δὲ ὑμᾶς βούλομαι', question: 'Que forma é o infinitivo?', options: ['βούλομαι', 'Ὑπομνῆσαι', 'ὑμᾶς'], correct: 1, feedback: 'Ὑπομνῆσαι é infinitivo aoristo ativo; βούλομαι é verbo finito.' },
    { id: 'jgl2', verseId: 'JUD.1.6', greek: 'εἰς κρίσιν μεγάλης ἡμέρας δεσμοῖς ἀϊδίοις ὑπὸ ζόφον τετήρηκεν', question: 'Como o corpus analisa τετήρηκεν?', options: ['Perfeito ativo do indicativo', 'Aoristo passivo do optativo', 'Particípio presente feminino'], correct: 0, feedback: 'τετήρηκεν é perfeito ativo do indicativo, 3.ª singular, de τηρέω.' },
    { id: 'jgl3', verseId: 'JUD.1.7', greek: 'αἱ περὶ αὐτὰς πόλεις', question: 'Que grupo é feminino plural nesta citação?', options: ['αἱ … πόλεις', 'περὶ e αὐτὰς, ambos no nominativo', 'περὶ apenas'], correct: 0, feedback: 'O artigo αἱ e o nome πόλεις são nominativo feminino plural; os particípios femininos plurais do versículo ligam-se às cidades.' },
  ],
  contraste: [
    { id: 'jgc1', verseId: 'JUD.1.8', greek: 'κυριότητα δὲ ἀθετοῦσιν, δόξας δὲ βλασφημοῦσιν', question: 'Qual é a pessoa e número dos dois verbos finitos?', options: ['1.ª singular', '3.ª plural', '2.ª singular'], correct: 1, feedback: 'ἀθετοῦσιν e βλασφημοῦσιν são presentes ativos do indicativo, 3.ª plural.' },
    { id: 'jgc2', verseId: 'JUD.1.9', greek: 'Ἐπιτιμήσαι σοι κύριος', question: 'Que modo é identificado em Ἐπιτιμήσαι?', options: ['Optativo', 'Imperativo', 'Infinitivo'], correct: 0, feedback: 'O corpus analisa Ἐπιτιμήσαι como optativo aoristo ativo, 3.ª singular, expressando um desejo.' },
    { id: 'jgc3', verseId: 'JUD.1.9', greek: 'οὐκ ἐτόλμησεν κρίσιν ἐπενεγκεῖν βλασφημίας', question: 'Que forma é o infinitivo nesta expressão?', options: ['ἐτόλμησεν', 'κρίσιν', 'ἐπενεγκεῖν'], correct: 2, feedback: 'ἐπενεγκεῖν é infinitivo aoristo; ἐτόλμησεν é indicativo aoristo finito.' },
  ],
  imagens: [
    { id: 'jgm1', verseId: 'JUD.1.11', greek: 'τῇ ὁδῷ τοῦ Κάϊν ἐπορεύθησαν', question: 'Como o corpus classifica ἐπορεύθησαν?', options: ['Aoristo passivo do indicativo, 3.ª plural', 'Presente ativo do imperativo', 'Infinitivo perfeito'], correct: 0, feedback: 'A etiqueta é V-API-3P. Neste contexto «seguiram / caminharam» pode ser tradução natural, sem impor um passivo português.' },
    { id: 'jgm2', verseId: 'JUD.1.12', greek: 'νεφέλαι ἄνυδροι ὑπὸ ἀνέμων παραφερόμεναι', question: 'Qual o nome a que se liga παραφερόμεναι?', options: ['ἀνέμων', 'νεφέλαι', 'ὑπό'], correct: 1, feedback: 'νεφέλαι e παραφερόμεναι são femininos plurais; «nuvens … levadas».' },
    { id: 'jgm3', verseId: 'JUD.1.13', greek: 'οἷς ὁ ζόφος τοῦ σκότους εἰς αἰῶνα τετήρηται', question: 'Que forma é o verbo finito?', options: ['σκότους', 'ζόφος', 'τετήρηται'], correct: 2, feedback: 'τετήρηται é perfeito passivo do indicativo, 3.ª singular; ζόφος é o nome sujeito.' },
  ],
  profecia: [
    { id: 'jgp1', verseId: 'JUD.1.14', greek: 'Προεφήτευσεν δὲ καὶ τούτοις ἕβδομος ἀπὸ Ἀδὰμ Ἑνὼχ λέγων', question: 'Qual é o verbo finito que apresenta a fala de Enoque?', options: ['λέγων', 'Προεφήτευσεν', 'ἕβδομος'], correct: 1, feedback: 'Προεφήτευσεν é aoristo do indicativo; λέγων é particípio.' },
    { id: 'jgp2', verseId: 'JUD.1.15', greek: 'ποιῆσαι κρίσιν κατὰ πάντων καὶ ἐλέγξαι πάντας τοὺς ἀσεβεῖς', question: 'Como são analisados ποιῆσαι e ἐλέγξαι?', options: ['Infinitivos aoristos ativos', 'Imperativos presentes', 'Nomes no genitivo'], correct: 0, feedback: 'São infinitivos aoristos ativos; o contexto orienta a sua relação com o anúncio.' },
    { id: 'jgp3', verseId: 'JUD.1.16', greek: 'καὶ τὸ στόμα αὐτῶν λαλεῖ ὑπέρογκα', question: 'Qual é o sujeito singular de λαλεῖ?', options: ['αὐτῶν', 'ὑπέρογκα', 'τὸ στόμα'], correct: 2, feedback: 'τὸ στόμα é o sujeito singular; αὐτῶν significa «deles».' },
  ],
  apostolos: [
    { id: 'jga1', verseId: 'JUD.1.17', greek: 'μνήσθητε τῶν ῥημάτων τῶν προειρημένων', question: 'Como o corpus analisa μνήσθητε?', options: ['Aoristo passivo do imperativo, 2.ª plural', 'Perfeito ativo do indicativo, 3.ª singular', 'Infinitivo presente'], correct: 0, feedback: 'μνήσθητε é imperativo aoristo passivo, 2.ª plural; «lembrai-vos» é tradução contextual.' },
    { id: 'jga2', verseId: 'JUD.1.17', greek: 'τῶν ῥημάτων τῶν προειρημένων', question: 'Com que nome concorda προειρημένων?', options: ['ἀποστόλων', 'ῥημάτων', 'κυρίου'], correct: 1, feedback: 'προειρημένων e ῥημάτων estão no genitivo neutro plural.' },
    { id: 'jga3', verseId: 'JUD.1.18', greek: 'Ἐπ’ ἐσχάτου χρόνου ἔσονται ἐμπαῖκται', question: 'Qual é o tempo de ἔσονται segundo o corpus?', options: ['Imperfeito', 'Perfeito', 'Futuro'], correct: 2, feedback: 'ἔσονται é futuro médio do indicativo, 3.ª plural, de εἰμί.' },
  ],
  misericordia: [
    { id: 'jgme1', verseId: 'JUD.1.21', greek: 'ἑαυτοὺς ἐν ἀγάπῃ θεοῦ τηρήσατε', question: 'Qual é o imperativo nesta expressão?', options: ['ἀγάπῃ', 'τηρήσατε', 'θεοῦ'], correct: 1, feedback: 'τηρήσατε é imperativo aoristo ativo, 2.ª plural: «guardai».' },
    { id: 'jgme2', verseId: 'JUD.1.22', greek: 'καὶ οὓς μὲν ἐλεᾶτε διακρινομένους', question: 'Como o corpus analisa ἐλεᾶτε aqui?', options: ['Imperativo presente ativo, 2.ª plural', 'Optativo aoristo', 'Particípio perfeito'], correct: 0, feedback: 'Nesta edição e análise, ἐλεᾶτε é imperativo presente ativo; os vv. 22–23 têm variantes textuais.' },
    { id: 'jgme3', verseId: 'JUD.1.23', greek: 'τὸν ἀπὸ τῆς σαρκὸς ἐσπιλωμένον χιτῶνα', question: 'Com que nome concorda ἐσπιλωμένον?', options: ['σαρκός', 'πυρός', 'χιτῶνα'], correct: 2, feedback: 'ἐσπιλωμένον e χιτῶνα estão no acusativo masculino singular.' },
  ],
  louvor: [
    { id: 'jglo1', verseId: 'JUD.1.24', greek: 'Τῷ δὲ δυναμένῳ φυλάξαι ὑμᾶς', question: 'Como é analisado φυλάξαι?', options: ['Infinitivo aoristo ativo', 'Indicativo presente', 'Imperativo futuro'], correct: 0, feedback: 'φυλάξαι é infinitivo aoristo ativo, ligado a δυναμένῳ.' },
    { id: 'jglo2', verseId: 'JUD.1.24', greek: 'καὶ στῆσαι κατενώπιον τῆς δόξης αὐτοῦ ἀμώμους', question: 'Que forma é o infinitivo?', options: ['δόξης', 'στῆσαι', 'ἀμώμους'], correct: 1, feedback: 'στῆσαι é infinitivo aoristo ativo; ἀμώμους descreve os destinatários.' },
    { id: 'jglo3', verseId: 'JUD.1.25', greek: 'μόνῳ θεῷ σωτῆρι ἡμῶν', question: 'Em que caso estão μόνῳ, θεῷ e σωτῆρι?', options: ['Nominativo plural', 'Acusativo plural', 'Dativo singular'], correct: 2, feedback: 'Os três estão no dativo masculino singular; σωτῆρι está em aposição a θεῷ.' },
  ],
};

/** Excerto adicional do mesmo corpus; leitura comparativa sem afirmar dependência literária. */
export const JUDE_FURTHER_READING = {
  contraste: [{ verseId: '2PE.2.11', label: 'Ler 2 Pedro 2:10–11', greek: 'ὅπου ἄγγελοι ἰσχύϊ καὶ δυνάμει μείζονες ὄντες οὐ φέρουσιν κατ’ αὐτῶν βλάσφημον κρίσιν.', note: 'Compare o contraste e a linguagem de juízo; leia também o contexto de 2 Pedro.' }],
  apostolos: [{ verseId: '2PE.3.3', label: 'Ler 2 Pedro 3:3', greek: 'τοῦτο πρῶτον γινώσκοντες ὅτι ἐλεύσονται ἐπ’ ἐσχάτων τῶν ἡμερῶν ἐν ἐμπαιγμονῇ ἐμπαῖκται κατὰ τὰς ἰδίας ἐπιθυμίας αὐτῶν πορευόμενοι', note: 'Compare o vocabulário sobre escarnecedores e desejos; as relações entre os textos são discutidas.' }],
  imagens: [{ verseId: '2PE.2.17', label: 'Ler 2 Pedro 2:17', greek: 'Οὗτοί εἰσιν πηγαὶ ἄνυδροι καὶ ὁμίχλαι ὑπὸ λαίλαπος ἐλαυνόμεναι, οἷς ὁ ζόφος τοῦ σκότους τετήρηται.', note: 'Compare as imagens de água, escuridão e vento sem eliminar diferenças de contexto.' }],
} as const;
