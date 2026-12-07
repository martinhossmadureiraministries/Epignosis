/**
 * Importa o Novo Testamento Grego COMPLETO (SBLGNT + MorphGNT) + índice Strong canónico.
 *
 * Fontes upstream pinadas por commit (ver NOTICE.md):
 *  - morphgnt/sblgnt                  @ aaed91e57c8e4a8dc9a2383e129ca5e75fe6393d (SBLGNT EULA + parsing CC BY-SA 3.0)
 *  - morphgnt/morphological-lexicon   @ 0dca2af89f413cbb24f617ddbdc347e9d798ddf3 (numeração GK + citações + gloss Dodson)
 *  - morphgnt/strongs-dictionary-xml  @ dd6758b82f46b620804a8ea677d715844679eea1 (Strong 1890 — domínio público)
 *  - STEPBible/STEPBible-Data (TAGNT) @ 5de0a47f35f0fc13dfe1430d104e5db8a4285f9c (Tyndale House / STEPBible — CC BY 4.0)
 *
 * Integridade Strong:
 *  1) Strong XML (NFC exato) + bijeção GK→Strong validada pelos headwords do Strong XML
 *     (corrige 19 linhas de `lexemes.yaml` cuja coluna `strongs` veio desalinhada, ex.: ἁμαρτία=182→G266).
 *  2) Para as 168 grafias/lemas SBLGNT sem chave direta em 1890, alinhamento por versículo+superfície
 *     contra TAGNT (Tyndale House): quando dStrong é estendido (>5624) e sStrong clássico existe (≤5624),
 *     usa-se o Strong clássico; senão mantém-se o Extended Strong de Tyndale (ex.: G6075 προσαίτης).
 *  3) Mantemos Strong canónico POR LEMA (λέγω=G3004, ὁράω=G3708, ἐγώ=G1473) em vez de fragmentar formas
 *     supletivas/oblíquas — essencial para que o SM-2 ensine o verbo/pronome inteiro e não fragmentos.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import YAML from 'yaml';
import { INITIAL_LEXICON } from '../src/data/lexiconData';
import { CURATED_LEXICON_PT } from '../src/data/curatedLexiconPt';
import { normalizeGreekNFC } from '../src/lib/greekOrthography';
import { stripGreekDiacritics, transliterateGreek } from '../src/lib/greekPhonetics';
import { decodeMorphCode } from '../src/lib/morphGntParser';

const STEP_SHA = '5de0a47f35f0fc13dfe1430d104e5db8a4285f9c';
const UPSTREAM = [
  { repo: 'sblgnt', sha: 'aaed91e57c8e4a8dc9a2383e129ca5e75fe6393d', dir: 'sblgnt-master' },
  { repo: 'morphological-lexicon', sha: '0dca2af89f413cbb24f617ddbdc347e9d798ddf3', dir: 'morphological-lexicon-master' },
  { repo: 'strongs-dictionary-xml', sha: 'dd6758b82f46b620804a8ea677d715844679eea1', dir: 'strongs-dictionary-xml-master' },
] as const;

const TAGNT_FILES = [
  { local: 'TAGNT-Mat-Jhn.tsv', remote: 'TAGNT%20Mat-Jhn%20-%20Translators%20Amalgamated%20Greek%20NT%20-%20STEPBible.org%20CC-BY.txt' },
  { local: 'TAGNT-Act-Rev.tsv', remote: 'TAGNT%20Act-Rev%20-%20Translators%20Amalgamated%20Greek%20NT%20-%20STEPBible.org%20CC-BY.txt' },
] as const;

const CACHE_DIR = '.cache/upstream';
const OUT_DIR = 'src/data/generated';

export const NT_BOOKS = [
  { key: '61-Mt', tag: 'Mat', order: 40, code: 'MAT', name: 'Mateus', abbr: 'Mt' },
  { key: '62-Mk', tag: 'Mrk', order: 41, code: 'MRK', name: 'Marcos', abbr: 'Mc' },
  { key: '63-Lk', tag: 'Luk', order: 42, code: 'LUK', name: 'Lucas', abbr: 'Lc' },
  { key: '64-Jn', tag: 'Jhn', order: 43, code: 'JHN', name: 'João', abbr: 'Jo' },
  { key: '65-Ac', tag: 'Act', order: 44, code: 'ACT', name: 'Atos', abbr: 'At' },
  { key: '66-Ro', tag: 'Rom', order: 45, code: 'ROM', name: 'Romanos', abbr: 'Rm' },
  { key: '67-1Co', tag: '1Co', order: 46, code: '1CO', name: '1 Coríntios', abbr: '1Co' },
  { key: '68-2Co', tag: '2Co', order: 47, code: '2CO', name: '2 Coríntios', abbr: '2Co' },
  { key: '69-Ga', tag: 'Gal', order: 48, code: 'GAL', name: 'Gálatas', abbr: 'Gl' },
  { key: '70-Eph', tag: 'Eph', order: 49, code: 'EPH', name: 'Efésios', abbr: 'Ef' },
  { key: '71-Php', tag: 'Php', order: 50, code: 'PHP', name: 'Filipenses', abbr: 'Fp' },
  { key: '72-Col', tag: 'Col', order: 51, code: 'COL', name: 'Colossenses', abbr: 'Cl' },
  { key: '73-1Th', tag: '1Th', order: 52, code: '1TH', name: '1 Tessalonicenses', abbr: '1Ts' },
  { key: '74-2Th', tag: '2Th', order: 53, code: '2TH', name: '2 Tessalonicenses', abbr: '2Ts' },
  { key: '75-1Ti', tag: '1Ti', order: 54, code: '1TI', name: '1 Timóteo', abbr: '1Tm' },
  { key: '76-2Ti', tag: '2Ti', order: 55, code: '2TI', name: '2 Timóteo', abbr: '2Tm' },
  { key: '77-Tit', tag: 'Tit', order: 56, code: 'TIT', name: 'Tito', abbr: 'Tt' },
  { key: '78-Phm', tag: 'Phm', order: 57, code: 'PHM', name: 'Filémon', abbr: 'Fm' },
  { key: '79-Heb', tag: 'Heb', order: 58, code: 'HEB', name: 'Hebreus', abbr: 'Hb' },
  { key: '80-Jas', tag: 'Jas', order: 59, code: 'JAS', name: 'Tiago', abbr: 'Tg' },
  { key: '81-1Pe', tag: '1Pe', order: 60, code: '1PE', name: '1 Pedro', abbr: '1Pe' },
  { key: '82-2Pe', tag: '2Pe', order: 61, code: '2PE', name: '2 Pedro', abbr: '2Pe' },
  { key: '83-1Jn', tag: '1Jn', order: 62, code: '1JN', name: '1 João', abbr: '1Jo' },
  { key: '84-2Jn', tag: '2Jn', order: 63, code: '2JN', name: '2 João', abbr: '2Jo' },
  { key: '85-3Jn', tag: '3Jn', order: 64, code: '3JN', name: '3 João', abbr: '3Jo' },
  { key: '86-Jud', tag: 'Jud', order: 65, code: 'JUD', name: 'Judas', abbr: 'Jd' },
  { key: '87-Re', tag: 'Rev', order: 66, code: 'REV', name: 'Apocalipse', abbr: 'Ap' },
] as const;

/** Crases/compostos aramaicos e leituras conjecturais exclusivas do SBLGNT face a NA28/Strong 1890. */
const SBLGNT_EXPLICIT_OVERRIDES: Record<string, string> = {
  προσαίτης: 'G6075', // substantivo exato "mendigo" em Tyndale Extended Strongs (evita confundir com τυφλός)
  θά: 'G3134', // 1Co 16:22 μαρὰν ἀθά (aramaico dividido em 2 tokens no SBLGNT)
  μαράνα: 'G3134',
  μήγε: 'G3363', // crase μή + γε ("para que não / caso contrário"), sStrong G3363 no TAGNT
  Ἰωβήλ: 'G5601', // Lc 3:32 conjectura SBLGNT τοῦ Ἰωβήλ onde NA28/TAGNT leem τοῦ Ἰωβήδ (Obed)
  ἀφυστερέω: 'G650', // Tg 5:4 SBLGNT ἀφυστερημένος = ἀπεστερημένος (ἀποστερέω, reter por fraude)
  ἔσθω: 'G2068', // Mc 1:6 SBLGNT ἔσθων = ἐσθίων (ἐσθίω, comer)
};

function lettersOnly(s: string): string {
  return stripGreekDiacritics(normalizeGreekNFC(s).replace(/[^\p{L}]/gu, ''))
    .toLowerCase()
    .replace(/ς/g, 'σ');
}

/** Converte (pos, parsing) de 8 colunas CCAT/MorphGNT para o morphCode canónico da app. */
export function toCanonicalMorphCode(posRaw: string, p: string): { posCode: string; morphCode: string } {
  const posCode = posRaw.replace(/-$/, '');
  if (posCode === 'V') {
    const [person, tense, voice, mood, kase, num, gender] = p.split('');
    if (mood === 'N') return { posCode, morphCode: `V-${tense}${voice}N` };
    if (mood === 'P') return { posCode, morphCode: `V-${tense}${voice}P-${kase}${num}${gender}` };
    return { posCode, morphCode: `V-${tense}${voice}${mood}-${person}${num}` };
  }
  if (p === '--------') return { posCode, morphCode: posCode };
  if (posCode === 'D') {
    const deg = p[7];
    return { posCode, morphCode: deg && deg !== '-' ? `D-${deg}` : 'D' };
  }
  const kase = p[4] ?? '-';
  const num = p[5] ?? '-';
  const gender = p[6] ?? '-';
  const deg = p[7] ?? '-';
  const tail = [kase, num, gender, deg].filter((c) => c && c !== '-').join('');
  return { posCode, morphCode: tail ? `${posCode}-${tail}` : posCode };
}

/** Remove sinais do aparato crítico SBLGNT (⸀⸁⸂⸃⸄⸅ ¶ ⟦⟧) para leitura limpa. */
export function cleanSblgntSigla(text: string): string {
  return text
    .replace(/[\u2E00-\u2E7F¶⟦⟧]/g, '')
    .replace(/\u0387/g, '·')
    .replace(/ ([,.;·])/g, '$1')
    .replace(/\s+—/g, ' —')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function buildGreekSentence(texts: string[]): string {
  return cleanSblgntSigla(texts.join(' '));
}

export function hasSblgntSigla(texts: string[]): boolean {
  return texts.some((t) => /[\u2E00-\u2E7F¶⟦⟧]/.test(t));
}

async function ensureUpstream(): Promise<void> {
  await mkdir(CACHE_DIR, { recursive: true });
  for (const u of UPSTREAM) {
    const target = path.join(CACHE_DIR, u.dir);
    if (existsSync(target)) continue;
    const tgz = path.join(CACHE_DIR, `${u.repo}.tar.gz`);
    const url = `https://codeload.github.com/morphgnt/${u.repo}/tar.gz/${u.sha}`;
    console.log(`[upstream] A descarregar ${u.repo}@${u.sha.slice(0, 8)}…`);
    execFileSync('curl', ['-fsSL', url, '-o', tgz]);
    execFileSync('tar', ['-xzf', tgz, '-C', CACHE_DIR]);
    const extracted = path.join(CACHE_DIR, `${u.repo}-${u.sha}`);
    if (existsSync(extracted) && extracted !== target) await rename(extracted, target);
  }
  const stepDir = path.join(CACHE_DIR, 'stepbible');
  await mkdir(stepDir, { recursive: true });
  for (const f of TAGNT_FILES) {
    const dest = path.join(stepDir, f.local);
    if (existsSync(dest)) continue;
    const url = `https://api.github.com/repos/STEPBible/STEPBible-Data/contents/Translators%20Amalgamated%20OT%2BNT/${f.remote}?ref=${STEP_SHA}`;
    console.log(`[upstream] A descarregar STEPBible ${f.local}…`);
    execFileSync('curl', ['-fsSL', '-H', 'Accept: application/vnd.github.raw', url, '-o', dest]);
  }
}

interface TagRow {
  dNum: number;
  sNum: number | null;
  word: string;
  eds: string;
  vars: string;
  lexForm: string;
  gloss: string;
  idx: number;
}

function parseStrongNum(raw: string | undefined): number | null {
  const m = (raw ?? '').match(/G0*(\d+)/);
  return m ? Number.parseInt(m[1], 10) : null;
}

export interface StrongEntryRecord {
  s: string;
  l: string; // lema canónico (NFC)
  p: string; // posCode (N, V, RA, ...)
  f: number; // frequência REAL no NT
  g: string; // glossa base EN (Dodson / Tyndale / Strong — usada só quando não curada em PT)
  t: string; // transliteração erasmiana
  c?: string; // forma de citação completa
  m?: string; // classe morfológica Mounce
  er: string; // primeira referência no NT
  eg: string; // versículo grego da primeira ocorrência
  v?: string[]; // grafias de lema alternativas no SBLGNT
}

async function loadTagntIndex(): Promise<Map<string, TagRow[]>> {
  const tagToOrder = new Map<string, number>(NT_BOOKS.map((b) => [b.tag, b.order]));
  const byVerse = new Map<string, TagRow[]>();
  for (const f of TAGNT_FILES) {
    const content = (await readFile(path.join(CACHE_DIR, 'stepbible', f.local), 'utf8')).replace(/^\uFEFF/, '');
    for (const line of content.split('\n')) {
      const m = line.match(/^([A-Za-z0-9]+)\.(\d+)\.(\d+)#(\d+)=([^\t]*)\t/);
      if (!m) continue;
      const order = tagToOrder.get(m[1]);
      if (!order) continue;
      if (m[5].includes('/')) continue; // apenas leituras principais
      const cols = line.split('\t');
      const dNum = parseStrongNum(cols[3]);
      if (dNum === null) continue;
      const lexRaw = cols[4] ?? '';
      const eq = lexRaw.lastIndexOf('=');
      const key = `${order}.${Number.parseInt(m[2], 10)}.${Number.parseInt(m[3], 10)}`;
      if (!byVerse.has(key)) byVerse.set(key, []);
      byVerse.get(key)!.push({
        dNum,
        sNum: parseStrongNum(cols[12]),
        word: (cols[1] ?? '').split(' ')[0],
        eds: cols[5] ?? '',
        vars: cols[6] ?? '',
        lexForm: eq >= 0 ? normalizeGreekNFC(lexRaw.slice(0, eq)) : '',
        gloss: eq >= 0 ? lexRaw.slice(eq + 1).trim() : lexRaw.trim(),
        idx: Number.parseInt(m[4], 10),
      });
    }
  }
  return byVerse;
}

async function main(): Promise<void> {
  await ensureUpstream();
  await mkdir(OUT_DIR, { recursive: true });

  // 1) Strong XML (domínio público)
  const xml = await readFile(path.join(CACHE_DIR, 'strongs-dictionary-xml-master/strongsgreek.xml'), 'utf8');
  const exactXml = new Map<string, string>();
  const unaccXml = new Map<string, Set<string>>();
  const strongXmlInfo = new Map<string, { headword: string; defEn: string }>();
  const entryRe = /<entry strongs="(\d+)">([\s\S]*?)<\/entry>/g;
  let m: RegExpExecArray | null;
  while ((m = entryRe.exec(xml))) {
    const s = `G${Number.parseInt(m[1], 10)}`;
    const body = m[2];
    const head = body.split(/<strongs_def>|<strongs_derivation>/)[0];
    const g = head.match(/<greek[^>]*unicode="([^"]*)"/);
    if (!g) continue;
    const hw = normalizeGreekNFC(g[1].trim());
    const defEn = (body.match(/<strongs_def>([\s\S]*?)<\/strongs_def>/)?.[1] ?? '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    strongXmlInfo.set(s, { headword: hw, defEn });
    exactXml.set(hw, s);
    const key = lettersOnly(hw);
    if (!unaccXml.has(key)) unaccXml.set(key, new Set());
    unaccXml.get(key)!.add(s);
  }

  // 2) lexemes.yaml — bijeção GK → Strong validada por headword exato no Strong XML
  const lexRaw = YAML.parse(
    await readFile(path.join(CACHE_DIR, 'morphological-lexicon-master/lexemes.yaml'), 'utf8'),
  ) as Record<string, Record<string, unknown>>;
  const byLemmaNfc = new Map<string, Record<string, unknown>>();
  const gkFixed = new Map<number, string>();
  const gkVotes = new Map<number, Map<string, number>>();
  for (const [k, v] of Object.entries(lexRaw)) {
    const lemma = normalizeGreekNFC(k);
    byLemmaNfc.set(lemma, v);
    if (typeof v.gk !== 'number') continue;
    const xs = exactXml.get(lemma);
    if (xs) gkFixed.set(v.gk, xs);
    if (typeof v.strongs === 'number') {
      const s = `G${v.strongs}`;
      if (!gkVotes.has(v.gk)) gkVotes.set(v.gk, new Map());
      const vm = gkVotes.get(v.gk)!;
      vm.set(s, (vm.get(s) ?? 0) + 1);
    }
  }
  let correctedCorruptRows = 0;
  for (const [gk, vm] of gkVotes) {
    const best = [...vm.entries()].sort((a, b) => b[1] - a[1])[0];
    if (!gkFixed.has(gk) && best) gkFixed.set(gk, best[0]);
    else if (best && gkFixed.get(gk) !== best[0]) correctedCorruptRows++;
  }

  const curatedByLemma = new Map<string, string>();
  for (const e of INITIAL_LEXICON) {
    for (const part of e.lemma.split(',')) curatedByLemma.set(normalizeGreekNFC(part.trim()), e.strongs);
  }

  const tagntIndex = await loadTagntIndex();
  const variantVotes = new Map<string, Map<string, { count: number; tagRow?: TagRow }>>();

  const resolveLexicalStrong = (lemmaRaw: string, posCode: string): string | undefined => {
    const clean = normalizeGreekNFC(lemmaRaw.replace(/[()]/g, ''));
    if (SBLGNT_EXPLICIT_OVERRIDES[clean]) return SBLGNT_EXPLICIT_OVERRIDES[clean];
    if (curatedByLemma.has(clean)) return curatedByLemma.get(clean)!;
    if (clean === 'τις' && posCode === 'RI') return 'G5101';
    const ex = exactXml.get(clean);
    if (ex) return ex;
    if (clean === 'τις' && posCode === 'RI') return 'G5101';
    const e = byLemmaNfc.get(normalizeGreekNFC(lemmaRaw)) ?? byLemmaNfc.get(clean);
    if (e && typeof e.gk === 'number' && gkFixed.has(e.gk)) return gkFixed.get(e.gk);
    if (e && typeof e.strongs === 'number') return `G${e.strongs}`;
    const xc = unaccXml.get(lettersOnly(clean));
    if (xc && xc.size === 1) return [...xc][0]!;
    return undefined;
  };

  // 2b) 1.ª passagem: resolver lemas variante SBLGNT por consenso TAGNT em TODO o NT,
  //     exigindo unicidade (evita falhas por deslocamento de índice quando o TR insere palavras).
  const sblDir = path.join(CACHE_DIR, 'sblgnt-master');
  for (const book of NT_BOOKS) {
    const lines = (await readFile(path.join(sblDir, `${book.key}-morphgnt.txt`), 'utf8')).split('\n');
    let prevVerse = '';
    let tokenIdxInVerse = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const parts = trimmed.split(/\s+/);
      const [, posRaw, , , wordRaw, , lemmaRaw] = parts;
      const chapter = Number.parseInt(trimmed.slice(2, 4), 10);
      const verseNum = Number.parseInt(trimmed.slice(4, 6), 10);
      const vKey = `${chapter}.${verseNum}`;
      if (vKey !== prevVerse) {
        prevVerse = vKey;
        tokenIdxInVerse = 0;
      }
      tokenIdxInVerse++;
      const cleanLemma = normalizeGreekNFC(lemmaRaw).replace(/[()]/g, '');
      if (resolveLexicalStrong(lemmaRaw, posRaw.replace(/-$/, ''))) continue;
      if (SBLGNT_EXPLICIT_OVERRIDES[cleanLemma]) continue;

      const allRows = tagntIndex.get(`${book.order}.${chapter}.${verseNum}`) ?? [];
      const wk = lettersOnly(normalizeGreekNFC(wordRaw));
      const sblRows = allRows.filter((r) => r.eds.includes('SBL'));
      const matched =
        sblRows.find((r) => r.idx === tokenIdxInVerse && lettersOnly(r.word) === wk) ??
        allRows.find((r) => r.idx === tokenIdxInVerse && lettersOnly(r.word) === wk) ??
        allRows.filter((r) => lettersOnly(r.word) === wk).find((r) => r.eds.includes('SBL')) ??
        allRows.find((r) => lettersOnly(r.word) === wk) ??
        allRows.find(
          (r) =>
            r.vars.includes('SBL:') &&
            lettersOnly((r.vars.split('SBL:')[1] ?? '').split(/[;+]/)[0]) === wk,
        );
      if (!matched) continue;
      const strongs = `G${matched.dNum > 5624 && matched.sNum !== null && matched.sNum <= 5624 ? matched.sNum : matched.dNum}`;
      if (!variantVotes.has(cleanLemma)) variantVotes.set(cleanLemma, new Map());
      const vm = variantVotes.get(cleanLemma)!;
      const cur = vm.get(strongs) ?? { count: 0 };
      cur.count++;
      cur.tagRow = matched;
      vm.set(strongs, cur);
    }
  }

  const variantLemmaStrongs = new Map<string, { strongs: string; tagRow?: TagRow }>();
  for (const [lemma, vm] of variantVotes) {
    const distinct = [...vm.keys()];
    if (distinct.length > 1) {
      throw new Error(`Lema variante ${lemma} com múltiplos Strong no TAGNT: ${distinct.join(', ')}`);
    }
    const s = distinct[0];
    if (s) {
      const entry = vm.get(s)!;
      variantLemmaStrongs.set(lemma, {
        strongs: s,
        ...(entry.tagRow ? { tagRow: entry.tagRow } : {}),
      });
    }
  }

  // 3) 2.ª passagem: gerar corpus compacto + índice Strong com frequências reais
  const strongsMap = new Map<string, StrongEntryRecord>();
  type CompactVerse = [number, number, number, string, Array<[string, number, string]>, 0 | 1];
  const verses: CompactVerse[] = [];
  let totalTokens = 0;
  let tagntResolvedTokens = 0;

  for (const book of NT_BOOKS) {
    const lines = (await readFile(path.join(sblDir, `${book.key}-morphgnt.txt`), 'utf8')).split('\n');
    let currentVerseKey = '';
    let currentCh = 0;
    let currentV = 0;
    let currentTexts: string[] = [];
    let currentTokens: Array<[string, number, string]> = [];
    let tokenIdxInVerse = 0;

    const flush = () => {
      if (!currentTokens.length) return;
      verses.push([
        book.order,
        currentCh,
        currentV,
        buildGreekSentence(currentTexts),
        currentTokens,
        hasSblgntSigla(currentTexts) ? 1 : 0,
      ]);
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const parts = trimmed.split(/\s+/);
      const [, posRaw, parseRaw, textRaw, wordRaw, , lemmaRaw] = parts;
      const chapter = Number.parseInt(trimmed.slice(2, 4), 10);
      const verseNum = Number.parseInt(trimmed.slice(4, 6), 10);
      const vKey = `${chapter}.${verseNum}`;
      if (vKey !== currentVerseKey && currentVerseKey !== '') {
        flush();
        currentTexts = [];
        currentTokens = [];
        tokenIdxInVerse = 0;
      }
      currentVerseKey = vKey;
      currentCh = chapter;
      currentV = verseNum;
      tokenIdxInVerse++;

      const { posCode, morphCode } = toCanonicalMorphCode(posRaw, parseRaw);
      const lemmaNfc = normalizeGreekNFC(lemmaRaw);
      const cleanLemma = lemmaNfc.replace(/[()]/g, '');
      const surface = normalizeGreekNFC(wordRaw);
      const textNfc = normalizeGreekNFC(textRaw);

      let strongs = resolveLexicalStrong(lemmaRaw, posCode);
      let matchedTagRow: TagRow | undefined;

      if (!strongs) {
        const variant = variantLemmaStrongs.get(cleanLemma);
        if (variant) {
          strongs = variant.strongs;
          matchedTagRow = variant.tagRow;
          tagntResolvedTokens++;
        }
      }

      if (!strongs) {
        throw new Error(`Token sem Strong: ${book.code}.${chapter}.${verseNum}#${tokenIdxInVerse} ${surface} (${lemmaRaw})`);
      }

      const label = decodeMorphCode(posCode, morphCode);
      if (!label) throw new Error(`Parsing vazio em ${book.code} ${chapter}:${verseNum} ${surface} (${morphCode})`);

      const strongsNum = Number.parseInt(strongs.slice(1), 10);
      currentTexts.push(textNfc);
      currentTokens.push([surface, strongsNum, morphCode]);
      totalTokens++;

      const refLabel = `${book.name} ${chapter}:${verseNum}`;
      let rec = strongsMap.get(strongs);
      if (!rec) {
        const xmlInfo = strongXmlInfo.get(strongs);
        const lexInfo =
          byLemmaNfc.get(lemmaNfc) ??
          byLemmaNfc.get(cleanLemma) ??
          byLemmaNfc.get(matchedTagRow?.lexForm.split(',')[0]?.trim() ?? '');
        const canonicalLemma = xmlInfo?.headword ?? cleanLemma;
        const enGloss =
          String(lexInfo?.gloss ?? '').trim() ||
          matchedTagRow?.gloss ||
          xmlInfo?.defEn.split(';')[0]?.trim() ||
          '—';
        const citation =
          (typeof lexInfo?.['full-citation-form'] === 'string'
            ? normalizeGreekNFC(String(lexInfo['full-citation-form']))
            : '') || matchedTagRow?.lexForm || '';
        rec = {
          s: strongs,
          l: canonicalLemma,
          p: posCode,
          f: 0,
          g: enGloss,
          t: transliterateGreek(canonicalLemma, 'erasmian'),
          ...(citation ? { c: citation } : {}),
          ...(typeof lexInfo?.['mounce-morphcat'] === 'string'
            ? { m: String(lexInfo['mounce-morphcat']) }
            : {}),
          er: refLabel,
          eg: '',
        };
        strongsMap.set(strongs, rec);
      }
      rec.f++;
      if (cleanLemma !== rec.l && lettersOnly(cleanLemma) !== lettersOnly(rec.l)) {
        if (!rec.v) rec.v = [];
        if (!rec.v.includes(cleanLemma)) rec.v.push(cleanLemma);
      }
    }
    flush();
  }

  // Preencher versículo grego de exemplo na primeira ocorrência canónica
  const bookByOrder = new Map<number, (typeof NT_BOOKS)[number]>(NT_BOOKS.map((b) => [b.order, b]));
  const filled = new Set<string>();
  for (const [order, ch, vn, greek, toks] of verses) {
    const b = bookByOrder.get(order)!;
    const ref = `${b.name} ${ch}:${vn}`;
    for (const [, sNum] of toks) {
      const s = `G${sNum}`;
      if (filled.has(s)) continue;
      const rec = strongsMap.get(s)!;
      rec.er = ref;
      rec.eg = greek;
      filled.add(s);
    }
  }

  const sortedStrongs = [...strongsMap.values()].sort(
    (a, b) => b.f - a.f || Number.parseInt(a.s.slice(1), 10) - Number.parseInt(b.s.slice(1), 10),
  );
  const strongsObj: Record<string, StrongEntryRecord> = {};
  for (const rec of sortedStrongs) strongsObj[rec.s] = rec;

  await writeFile(`${OUT_DIR}/strongsIndex.json`, JSON.stringify(strongsObj));
  await writeFile(`${OUT_DIR}/ntCompactCorpus.json`, JSON.stringify(verses));

  // Catálogo canónico real dos 27 livros no SBLGNT (capítulos e versículos por capítulo)
  const catalog = NT_BOOKS.map((b) => {
    const bookVerses = verses.filter((v) => v[0] === b.order);
    const chapters = Math.max(...bookVerses.map((v) => v[1]));
    const versesPerChapter: number[] = [];
    const omittedVerses: Array<{ chapter: number; verses: number[] }> = [];
    for (let c = 1; c <= chapters; c++) {
      const maxV = Math.max(0, ...bookVerses.filter((v) => v[1] === c).map((v) => v[2]));
      versesPerChapter.push(maxV);
      const presentSet = new Set(bookVerses.filter((v) => v[1] === c).map((v) => v[2]));
      const missing: number[] = [];
      for (let v = 1; v <= maxV; v++) {
        if (!presentSet.has(v)) missing.push(v);
      }
      if (missing.length) omittedVerses.push({ chapter: c, verses: missing });
    }
    return {
      order: b.order,
      code: b.code,
      name: b.name,
      abbr: b.abbr,
      chapters,
      verses: bookVerses.length,
      versesPerChapter,
      omittedVerses,
    };
  });
  await writeFile(`${OUT_DIR}/bookCatalog.json`, JSON.stringify(catalog));

  // Metadados mínimos dos 546 lemas curados em PT (frequência real + POS code) — ~14 KB no bundle
  const allCuratedStrongs = new Set([...INITIAL_LEXICON.map((e) => e.strongs), ...CURATED_LEXICON_PT.map((t) => t[0])]);
  const curatedFreq: Record<string, [number, string]> = {};
  for (const s of allCuratedStrongs) {
    const rec = strongsMap.get(s);
    if (rec) curatedFreq[s] = [rec.f, rec.p];
  }
  await writeFile(`${OUT_DIR}/curatedFreq.json`, JSON.stringify(curatedFreq));

  // Subconjunto leve do índice Strong apenas para os lemas curados (evita importar 2,1 MB no bundle inicial)
  const curatedMeta: Record<string, StrongEntryRecord> = {};
  for (const s of allCuratedStrongs) {
    const rec = strongsObj[s];
    if (rec) curatedMeta[s] = rec;
  }
  await writeFile(`${OUT_DIR}/curatedMeta.json`, JSON.stringify(curatedMeta));

  // Pack de cláusulas e lacunas reais do NT completo para jogos (Ordem SBLGNT, Desafio Diário, Restaurador)
  const { buildNtGamePack } = await import('./ntGamePackSpecs.mts');
  const gamePack = buildNtGamePack(verses, Object.fromEntries(strongsMap));
  await writeFile(`${OUT_DIR}/ntGamePack.json`, JSON.stringify(gamePack));

  const curatedStrongs = new Set(INITIAL_LEXICON.map((e) => e.strongs));
  const missingCurated = INITIAL_LEXICON.filter((e) => !strongsMap.has(e.strongs)).map((e) => e.strongs);
  const uncuratedTop = sortedStrongs.filter((r) => !curatedStrongs.has(r.s));
  await writeFile(
    '/tmp/top-uncurated.txt',
    uncuratedTop
      .slice(0, 650)
      .map((r, i) => `${i + 1}. ${r.s} | ${r.l} | ${r.p} | ${r.f}x | ${r.c ?? ''} | ${r.m ?? ''} | ${r.g}`)
      .join('\n'),
  );

  console.log(`✓ Linhas corrompidas de strongs em lexemes.yaml corrigidas via GK: ${correctedCorruptRows}`);
  console.log(`✓ Tokens variante resolvidos via alinhamento Tyndale TAGNT: ${tagntResolvedTokens}`);
  console.log(`✓ Livros: ${NT_BOOKS.length} | Versículos: ${verses.length} | Tokens: ${totalTokens}`);
  console.log(
    `✓ Strong únicos no NT: ${sortedStrongs.length} (curados atuais presentes: ${INITIAL_LEXICON.length - missingCurated.length}/${INITIAL_LEXICON.length})`,
  );
  if (missingCurated.length) console.log('  Curados sem ocorrência literal no SBLGNT:', missingCurated.join(', '));
  console.log(
    '✓ strongsIndex.json:',
    ((await readFile(`${OUT_DIR}/strongsIndex.json`)).length / 1024).toFixed(1),
    'KiB | ntCompactCorpus.json:',
    ((await readFile(`${OUT_DIR}/ntCompactCorpus.json`)).length / 1024 / 1024).toFixed(2),
    'MiB | curatedMeta.json:',
    ((await readFile(`${OUT_DIR}/curatedMeta.json`)).length / 1024).toFixed(1),
    'KiB',
  );
  console.log('→ Lista de frequência para curadoria PT em /tmp/top-uncurated.txt');
}

await main();
