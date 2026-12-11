import { normalizeLookup } from './declension';

export type NounDeclension = '1.ª' | '2.ª' | '3.ª';
export interface NounClue { candidates: NounDeclension[]; reason: string }
/** Apenas pistas de famílias ensinadas, não valida o lema nem gera formas. */
export function identifyNounClue(nominative: string, genitive: string): NounClue {
  const n = normalizeLookup(nominative);
  const g = normalizeLookup(genitive);
  const fallback = { candidates: [] as NounDeclension[], reason: 'Não há pista suficientemente específica neste guia. Consulte o lema, o genitivo e o género num léxico; pode tratar-se de outro padrão, palavra indeclinável, forma flexionada ou pares que não correspondem.' };
  if (!n || !g || !/^[α-ω]+$/u.test(n) || !/^[α-ω]+$/u.test(g)) return fallback;
  if (n.endsWith('οσ') && g.endsWith('ουσ')) return { candidates: ['3.ª'], reason: 'O par -ος / -ους lembra neutros da 3.ª, como τὸ ὄρος, ὄρους. Confirme o género e o lema.' };
  if (n.endsWith('μα') && g.endsWith('ματοσ')) return { candidates: ['3.ª'], reason: 'O par -μα / -ματος lembra neutros da 3.ª com tema em -ματ-, como σῶμα, σώματος.' };
  if (n.endsWith('ισ') && g.endsWith('εωσ')) return { candidates: ['3.ª'], reason: 'O par -ις / -εως lembra uma família vocálica da 3.ª, como πόλις, πόλεως.' };
  if (n.endsWith('ευσ') && g.endsWith('εωσ')) return { candidates: ['3.ª'], reason: 'O par -εύς / -έως lembra uma família da 3.ª, como βασιλεύς, βασιλέως.' };
  if ((n.endsWith('ησ') || n.endsWith('ασ')) && g.endsWith('ου')) return { candidates: ['1.ª'], reason: 'O par -ης/-ας / -ου lembra masculinos da 1.ª, como προφήτης, προφήτου. Confirme que é substantivo e o género no léxico.' };
  if ((n.endsWith('οσ') || n.endsWith('ον')) && g.endsWith('ου')) return { candidates: ['2.ª'], reason: 'O par -ος/-ον / -ου lembra a 2.ª declinação, como λόγος, λόγου ou ἔργον, ἔργου.' };
  if ((n.endsWith('α') || n.endsWith('η')) && (g.endsWith('ησ') || g.endsWith('ασ'))) return { candidates: ['1.ª'], reason: 'O par -α/-η / -ας/-ης lembra femininos da 1.ª, como ἀλήθεια, ἀληθείας ou δόξα, δόξης.' };
  if (g.endsWith('οσ') && !g.endsWith('ουσ')) return { candidates: ['3.ª'], reason: 'O genitivo em -ος é pista frequente da 3.ª, como σάρξ, σαρκός ou πατήρ, πατρός. Consulte o tema e as exceções.' };
  return fallback;
}

export interface NounFamily { title: string; example: string; rule: string; caution: string; lesson: string; modelId: string }
export const NOUN_FAMILIES: NounFamily[] = [
  { title: '1.ª · feminino em η', example: 'γραφή · γραφῆς', rule: 'Em muitos femininos o η mantém-se no singular: γραφή, γραφῆς, γραφῇ, γραφήν.', caution: 'O genitivo plural em -ῶν é apresentado aqui como paradigma; verifique cada ocorrência no corpus.', lesson: 'gr102-u1-l1', modelId: 'graphe' },
  { title: '1.ª · α puro e α/η misto', example: 'ἀλήθεια · ἀληθείας / δόξα · δόξης', rule: 'Compare o α mantido após ε, ι ou ρ em ἀλήθεια com a alternância de δόξα: δόξης, δόξῃ, δόξαν.', caution: 'Estas são famílias frequentes, não um gerador automático para todos os nomes em α.', lesson: 'gr102-u1-l1', modelId: 'doxa' },
  { title: '1.ª · masculino', example: 'προφήτης · προφήτου', rule: 'Nomes masculinos em -ης ou -ας podem ter genitivo singular em -ου, embora pertençam à 1.ª.', caution: 'Não determine a declinação por -ου isolado; confirme também nominativo e género.', lesson: 'gr102-u1-l1', modelId: 'prophetes' },
  { title: '2.ª · masculino e neutro', example: 'λόγος · λόγου / ἔργον · ἔργου', rule: 'Compare λόγοι, λόγους, λόγοις; no neutro, nom./ac./voc. coincidem: ἔργον e ἔργα.', caution: 'Nem todo nominativo em -ος é masculino ou da 2.ª: τὸ ὄρος, τοῦ ὄρους é neutro da 3.ª.', lesson: 'gr102-u1-l1', modelId: 'logos' },
  { title: '3.ª · dentais e neutros -ματ-', example: 'σῶμα · σώματος', rule: 'O genitivo revela -ματ-; no dativo plural do modelo, σώμασι(ν), o τ não aparece antes de σ.', caution: 'A forma nominativa não mostra necessariamente o tema completo; aprenda também o genitivo.', lesson: 'gr102-u2-l1', modelId: 'soma' },
  { title: '3.ª · velares', example: 'σάρξ · σαρκός', rule: 'O tema σαρκ- reaparece em σαρκός e σάρκα; a combinação κ + σ produz ξ em certas formas.', caution: 'Não acrescente as terminações mecanicamente sem verificar tema, acento e variantes.', lesson: 'gr102-u2-l1', modelId: 'sarx' },
  { title: '3.ª · -ις / -εως', example: 'πόλις · πόλεως', rule: 'πόλιν é acusativo singular; πόλεις pode ser nominativo ou acusativo plural. Dat. pl. πόλεσι(ν).', caution: 'Nem todas as palavras terminadas em -ις seguem este modelo; confira o genitivo.', lesson: 'gr102-u2-l2', modelId: 'polis' },
  { title: '3.ª · -εύς / -έως', example: 'βασιλεύς · βασιλέως', rule: 'Compare βασιλέα, βασιλεῦ e o dativo plural βασιλεῦσι(ν).', caution: 'A grafia e o acento precisam de atenção; não basta substituir letras.', lesson: 'gr102-u2-l2', modelId: 'basileus' },
  { title: '3.ª · neutro -ος / -ους', example: 'ὄρος · ὄρους', rule: 'τὸ ὄρος faz dativo ὄρει e plural nom./ac./voc. ὄρη.', caution: 'Não confunda com ὁ λόγος / λόγου; -ος isolado não decide género nem declinação.', lesson: 'gr102-u2-l2', modelId: 'oros' },
  { title: '3.ª · temas irregulares', example: 'πατήρ · πατρός / γυνή · γυναικός', rule: 'Memorize também πατέρα, πάτερ, πατράσι(ν); γυναῖκα, γύναι, γυναιξί(ν).', caution: 'As alternâncias de tema, vocativo e acento não se deduzem com segurança só do nominativo.', lesson: 'gr102-u2-l2', modelId: 'gyne' },
];

export interface DeclensionDiagnostic { id: string; display: string; correct: NounDeclension; explanation: string; evidence: Array<{ book: number; chapter: number; verse: number; surface: string; strong: number; morph: string }> }
export const DECLENSION_DIAGNOSTICS: DeclensionDiagnostic[] = [
  { id: 'logos', display: 'ὁ λόγος, τοῦ λόγου', correct: '2.ª', explanation: 'λόγος / λόγου corresponde aqui ao modelo masculino da 2.ª. Compare ὄρος / ὄρους.', evidence: [{ book: 40, chapter: 5, verse: 37, surface: 'λόγος', strong: 3056, morph: 'N-NSM' }, { book: 40, chapter: 5, verse: 32, surface: 'λόγου', strong: 3056, morph: 'N-GSM' }] },
  { id: 'oros', display: 'τὸ ὄρος, τοῦ ὄρους', correct: '3.ª', explanation: 'ὄρος é neutro da 3.ª, não é o masculino λόγος da 2.ª; o genitivo é ὄρους.', evidence: [{ book: 42, chapter: 3, verse: 5, surface: 'ὄρος', strong: 3735, morph: 'N-NSN' }, { book: 40, chapter: 5, verse: 14, surface: 'ὄρους', strong: 3735, morph: 'N-GSN' }] },
  { id: 'prophetes', display: 'ὁ προφήτης, τοῦ προφήτου', correct: '1.ª', explanation: 'O genitivo em -ου não obriga à 2.ª: προφήτης é masculino da 1.ª.', evidence: [{ book: 40, chapter: 13, verse: 57, surface: 'προφήτης', strong: 4396, morph: 'N-NSM' }, { book: 40, chapter: 1, verse: 22, surface: 'προφήτου', strong: 4396, morph: 'N-GSM' }] },
  { id: 'polis', display: 'ἡ πόλις, τῆς πόλεως', correct: '3.ª', explanation: 'πόλις / πόλεως pertence a uma família vocálica da 3.ª; acusativo πόλιν.', evidence: [{ book: 40, chapter: 5, verse: 14, surface: 'πόλις', strong: 4172, morph: 'N-NSF' }, { book: 40, chapter: 10, verse: 14, surface: 'πόλεως', strong: 4172, morph: 'N-GSF' }] },
  { id: 'doxa', display: 'ἡ δόξα, τῆς δόξης', correct: '1.ª', explanation: 'δόξα alterna α no nominativo e η no genitivo e dativo singular.', evidence: [{ book: 42, chapter: 2, verse: 9, surface: 'δόξα', strong: 1391, morph: 'N-NSF' }, { book: 40, chapter: 19, verse: 28, surface: 'δόξης', strong: 1391, morph: 'N-GSF' }] },
  { id: 'basileus', display: 'ὁ βασιλεύς, τοῦ βασιλέως', correct: '3.ª', explanation: 'βασιλεύς / βασιλέως pertence à 3.ª; vocativo βασιλεῦ.', evidence: [{ book: 40, chapter: 2, verse: 2, surface: 'βασιλεὺς', strong: 935, morph: 'N-NSM' }, { book: 40, chapter: 2, verse: 1, surface: 'βασιλέως', strong: 935, morph: 'N-GSM' }] },
  { id: 'gyne', display: 'ἡ γυνή, τῆς γυναικός', correct: '3.ª', explanation: 'O genitivo γυναικός revela o tema oblíquo γυναικ-; o vocativo é γύναι.', evidence: [{ book: 40, chapter: 9, verse: 20, surface: 'γυνὴ', strong: 1135, morph: 'N-NSF' }, { book: 40, chapter: 19, verse: 10, surface: 'γυναικός', strong: 1135, morph: 'N-GSF' }] },
  { id: 'pater', display: 'ὁ πατήρ, τοῦ πατρός', correct: '3.ª', explanation: 'πατήρ apresenta alternância de tema: πατρός, πατέρα, πάτερ.', evidence: [{ book: 40, chapter: 5, verse: 48, surface: 'πατὴρ', strong: 3962, morph: 'N-NSM' }, { book: 40, chapter: 2, verse: 22, surface: 'πατρὸς', strong: 3962, morph: 'N-GSM' }] },
];
