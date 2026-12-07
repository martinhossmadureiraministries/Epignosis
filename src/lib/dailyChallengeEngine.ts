import { GREEK_ALPHABET, GREEK_DIPHTHONGS } from '../data/courseData';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import type { LexiconEntry } from '../data/lexiconData';
import { SBLGNT_CORPUS } from '../data/sblgntCorpus';
import gamePackJson from '../data/generated/ntGamePack.json';
import { decodeMorphCode } from './morphGntParser';
import { transliterateGreek } from './greekPhonetics';

export interface DailyQuestion {
  id: string;
  category: 'Fonética' | 'Morfologia' | 'Vocabulário' | 'Sintaxe';
  prompt: string;
  greekDisplay?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  strongs?: string;
}

function hashDateSeed(dateKey: string): number {
  let h = 1779033703 ^ dateKey.length;
  for (let i = 0; i < dateKey.length; i++) {
    h = Math.imul(h ^ dateKey.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithIndices<T>(items: T[], rand: () => number): { items: T[]; correctIndex: number } {
  const indexed = items.map((item, i) => ({ item, orig: i }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j]!, indexed[i]!];
  }
  return {
    items: indexed.map((x) => x.item),
    correctIndex: indexed.findIndex((x) => x.orig === 0),
  };
}

function pickDistractors(
  correct: string,
  pool: string[],
  rand: () => number,
  count = 3,
): string[] {
  const unique = [...new Set(pool.filter((x) => x !== correct && x.length > 0))];
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [unique[i], unique[j]] = [unique[j]!, unique[i]!];
  }
  return [correct, ...unique.slice(0, count)];
}

function firstGloss(entry: LexiconEntry): string {
  return entry.glossPt.split(/[,;/]/)[0]!.trim();
}

export const DAILY_CHALLENGE_LENGTH = 7;

/**
 * Gera 7 questões determinísticas a partir da data local (YYYY-MM-DD).
 * 100% offline: mesmo seed = exatas mesmas perguntas em qualquer fuso/dispositivo.
 */
export function generateDailyChallenge(dateKey: string): { seed: number; questions: DailyQuestion[] } {
  const seed = hashDateSeed(dateKey);
  const rand = mulberry32(seed);
  const questions: DailyQuestion[] = [];

  const singleCurated = CURATED_LEXICON.filter((e) => !e.lemma.includes(',') && !e.lemma.includes('/'));
  const nonArticleLex = singleCurated.filter((e) => !['Artigo', 'Pronome', 'Partícula'].includes(e.pos));
  const contentLex = singleCurated.filter(
    (e) => e.pos.startsWith('Substantivo') || e.pos.startsWith('Verbo') || e.pos.startsWith('Adjetivo'),
  );

  // 1) Fonética: som Erasmiano de letra
  const letter = GREEK_ALPHABET[Math.floor(rand() * GREEK_ALPHABET.length)]!;
  {
    const pool = GREEK_ALPHABET.filter((l) => l.upper !== letter.upper).map((l) => l.name);
    const sh = shuffleWithIndices(pickDistractors(letter.name, pool, rand), rand);
    questions.push({
      id: `${dateKey}-q1`,
      category: 'Fonética',
      prompt: 'Qual é o nome correto desta letra grega?',
      greekDisplay: `${letter.upper} ${letter.lower}${letter.finalForm ? ' ' + letter.finalForm : ''}`,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: `${letter.name}: som erasmiano ${letter.erasmianSound}; koiné ${letter.koineSound}. Ex.: ${letter.exampleGreek} (${letter.exampleGloss}).`,
    });
  }

  // 2) Fonética: ditongo / iota subscrito
  {
    const diph = GREEK_DIPHTHONGS[Math.floor(rand() * GREEK_DIPHTHONGS.length)]!;
    const pool = GREEK_DIPHTHONGS.filter((d) => d.pair !== diph.pair).map((d) => d.pair);
    const sh = shuffleWithIndices(pickDistractors(diph.pair, pool, rand), rand);
    questions.push({
      id: `${dateKey}-q2`,
      category: 'Fonética',
      prompt: `Em "${diph.example}" (${diph.gloss}), qual ditongo aparece com som erasmiano "${diph.erasmian}"?`,
      greekDisplay: diph.example,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: `${diph.pair}: ${diph.note}`,
    });
  }

  // 3) Transliteração
  {
    const entry = contentLex[Math.floor(rand() * contentLex.length)]!;
    const correct = transliterateGreek(entry.lemma, 'erasmian');
    const pool = contentLex.map((e) => transliterateGreek(e.lemma, 'erasmian'));
    const sh = shuffleWithIndices(pickDistractors(correct, pool, rand), rand);
    questions.push({
      id: `${dateKey}-q3`,
      category: 'Fonética',
      prompt: 'Escolha a transliteração erasmiana correta:',
      greekDisplay: entry.lemma,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: `${entry.lemma} → ${correct} (${entry.glossPt}).`,
      strongs: entry.strongs,
    });
  }

  // 4) Vocabulário Grego → Português
  {
    const entry = contentLex[Math.floor(rand() * contentLex.length)]!;
    const correct = firstGloss(entry);
    const pool = contentLex.map(firstGloss);
    const sh = shuffleWithIndices(pickDistractors(correct, pool, rand), rand);
    questions.push({
      id: `${dateKey}-q4`,
      category: 'Vocabulário',
      prompt: 'Qual é a glosa principal deste vocábulo do NT?',
      greekDisplay: entry.lemma,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: `${entry.lemma} (${entry.strongs}, ${entry.freqNT}× no NT): ${entry.glossPt}.`,
      strongs: entry.strongs,
    });
  }

  // 5) Vocabulário Português → Grego
  {
    const entry = nonArticleLex[Math.floor(rand() * nonArticleLex.length)]!;
    const pool = nonArticleLex.map((e) => e.lemma);
    const sh = shuffleWithIndices(pickDistractors(entry.lemma, pool, rand), rand);
    questions.push({
      id: `${dateKey}-q5`,
      category: 'Vocabulário',
      prompt: `Qual lema grego corresponde a "${firstGloss(entry)}" (${entry.pos})?`,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: `${entry.lemma} — ${entry.definitionPt}`,
      strongs: entry.strongs,
    });
  }

  // 6) Morfologia: análise de token real (15 versículos anotados + lacunas de 11 livros do NT)
  {
    const lacunaTokens = gamePackJson.lacunae.map((l) => ({
      surface: l.correct,
      lemma: l.correct,
      strongs: l.strongs,
      morphCode: '',
      fullParsing: l.parsingLabel,
      ref: l.ref,
    }));
    const baseCandidates = SBLGNT_CORPUS.flatMap((v) =>
      v.tokens
        .filter((t) => ['N', 'V', 'A', 'RA'].some((p) => t.morphCode.startsWith(`${p}-`)) && t.morphCode.length >= 6)
        .map((t) => ({
          surface: t.surface,
          lemma: t.lemma,
          strongs: t.strongs,
          morphCode: t.morphCode,
          fullParsing: decodeMorphCode(t.pos, t.morphCode),
          ref: v.refLabel,
        })),
    );
    const candidates = [...baseCandidates, ...lacunaTokens];
    const chosen = candidates[Math.floor(rand() * candidates.length)]!;
    const correct = chosen.fullParsing;
    const pool = [...new Set(candidates.map((c) => c.fullParsing))];
    const sh = shuffleWithIndices(pickDistractors(correct, pool, rand), rand);
    questions.push({
      id: `${dateKey}-q6`,
      category: 'Morfologia',
      prompt: `Analise morfologicamente "${chosen.surface.replace(/[.,;·]/g, '')}" em ${chosen.ref}:`,
      greekDisplay: chosen.morphCode ? `${chosen.surface}  [${chosen.morphCode}]` : chosen.surface,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: chosen.morphCode ? `${chosen.morphCode} = ${correct}.` : `${correct}.`,
      strongs: chosen.strongs,
    });
  }

  // 7) Sintaxe / Partícula exegética
  {
    const syntaxPool = [
      {
        greek: 'θεὸς ἦν ὁ λόγος',
        prompt: 'Em Jo 1:1c ("θεὸς ἦν ὁ λόγος"), qual é o sujeito gramatical?',
        correct: 'ὁ λόγος (possui artigo)',
        wrong: ['θεός (por vir antes do verbo)', 'Ambos em aposição sem sujeito', 'ἦν (verbo impessoal)'],
        exp: 'O termo com artigo (ὁ λόγος) é o sujeito; θεός anartro pré-verbal é predicado qualitativo (Colwell).',
      },
      {
        greek: 'Οὐδὲν ἄρα νῦν κατάκριμα',
        prompt: 'Em Rm 8:1, qual é o valor de ἄρα?',
        correct: 'Conclusão/inferência do argumento anterior',
        wrong: ['Negação enfática', 'Pergunta retórica', 'Comparação de igualdade'],
        exp: 'ἄρα é partícula pós-positiva inferencial ("portanto"): encerra o arco de Rm 5–7.',
      },
      {
        greek: 'Τῇ γὰρ χάριτί ἐστε σεσῳσμένοι',
        prompt: 'Em Ef 2:8, o que expressa o perfeito σεσῳσμένοι?',
        correct: 'Estado resultante permanente de uma salvação efetuada',
        wrong: ['Salvação apenas futura e incerta', 'Tentativa contínua sem sucesso', 'Ordem direta no imperativo'],
        exp: 'O perfeito retrata ação concluída cujo estado permanece ("tendes sido salvos e assim estais").',
      },
      {
        greek: 'Οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον',
        prompt: 'Em Jo 3:16, "ὥστε ... ἔδωκεν" (com indicativo) introduz:',
        correct: 'O resultado real do amor de Deus',
        wrong: ['Uma condição impossível', 'Uma pergunta indireta', 'Um desejo não realizado'],
        exp: 'ὥστε + indicativo marca resultado efetivamente realizado: Deus entregou o Filho.',
      },
      {
        greek: 'Εὐλογητὸς ὁ θεὸς καὶ πατὴρ',
        prompt: 'Em 1Pe 1:3 ("Εὐλογητὸς ὁ θεὸς καὶ πατὴρ"), um só artigo (ὁ) liga θεός e πατήρ. Isso indica:',
        correct: 'Referem-se à mesma pessoa (Regra de Granville Sharp)',
        wrong: ['São dois deuses distintos', 'πατήρ é verbo no aoristo', 'Erro de copista sem sentido'],
        exp: 'Dois substantivos singulares pessoais ligados por καί sob um único artigo descrevem a mesma pessoa.',
      },
      {
        greek: 'Ἐγώ εἰμι τὸ Ἄλφα καὶ τὸ Ὦ',
        prompt: 'Por que razão Ap 1:8 usa artigos neutros (τὸ Ἄλφα … τὸ Ὦ) com sujeito masculino Ἐγώ?',
        correct: 'Letras indeclináveis do alfabeto são substantivadas no neutro',
        wrong: ['O sujeito é impessoal', 'τὸ é sempre masculino em koiné', 'Indica dualidade de pessoas'],
        exp: 'Nomes de letras são tratados gramaticalmente como neutros (τὸ γράμμα), independentemente de quem fala.',
      },
      {
        greek: 'πάντα ἰσχύω ἐν τῷ ἐνδυναμοῦντί με',
        prompt: 'Em Fp 4:13, a expressão τῷ ἐνδυναμοῦντί με é formada por artigo + particípio no dativo e significa:',
        correct: '“Naquele que me fortalece” (substantivação de pessoa)',
        wrong: ['“Enquanto eu me esforçava no passado”', '“Para que eu não desista”', '“Sem força alguma”'],
        exp: 'Artigo dativo masculino singular + particípio presente substantiva o agente: aquele que capacita continuamente.',
      },
      {
        greek: 'τὸν μὴ γνόντα ἁμαρτίαν ὑπὲρ ἡμῶν ἁμαρτίαν ἐποίησεν',
        prompt: 'Em 2Co 5:21, a repetição de ἁμαρτίαν em posições espelhadas forma um recurso literário chamado:',
        correct: 'Quiasmo (inversão paralela A-B // B-A)',
        wrong: ['Elipse verbal obrigatória', 'Hendíadis de dois verbos', 'Anacoluto sem solução'],
        exp: 'τὸν μὴ γνόντα ἁμαρτίαν (A) … ὑπὲρ ἡμῶν (B) // ἁμαρτίαν (A’) ἐποίησεν: destaca a troca sacrificial.',
      },
    ];
    const s = syntaxPool[Math.floor(rand() * syntaxPool.length)]!;
    const sh = shuffleWithIndices([s.correct, ...s.wrong], rand);
    questions.push({
      id: `${dateKey}-q7`,
      category: 'Sintaxe',
      prompt: s.prompt,
      greekDisplay: s.greek,
      options: sh.items,
      correctIndex: sh.correctIndex,
      explanation: s.exp,
    });
  }

  return { seed, questions };
}
