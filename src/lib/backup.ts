import type {
  BlindTranslationRecord,
  DailyActivityRecord,
  DailyChallengeRecord,
  GameRunRecord,
  GameStatRecord,
  LessonProgressRecord,
  UserStatsRecord,
  XpLedgerRecord,
} from '../db/koineDb';
import type { LexiconEntry } from '../data/lexiconData';
import type { NtVerse } from './morphGntParser';
import type { SrsCardState } from './sm2';

export const BACKUP_FORMAT = 'epignosis-koine-backup';
export const BACKUP_VERSION = 1;

export interface BackupPayloadV1 {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  appId: 'ao.martinhossmadureira.epignosiskoine';
  exportedAt: string;
  data: {
    lexicon: LexiconEntry[];
    verses: NtVerse[];
    srsCards: SrsCardState[];
    lessonProgress: LessonProgressRecord[];
    blindTranslations: BlindTranslationRecord[];
    gameStats: GameStatRecord[];
    gameRuns: GameRunRecord[];
    xpLedger: XpLedgerRecord[];
    dailyChallenges: DailyChallengeRecord[];
    dailyActivity: DailyActivityRecord[];
    userStats: UserStatsRecord[];
    settings?: Record<string, string>;
  };
}

export type BackupImportMode = 'merge' | 'replace';

export interface BackupSummary {
  exportedAt: string;
  lessons: number;
  srsCards: number;
  translations: number;
  gameStats: number;
  xpTotal: number;
}

const MAX_BACKUP_BYTES = 25 * 1024 * 1024; // 25 MB

function assertArray<T>(value: unknown, label: string): T[] {
  if (!Array.isArray(value)) {
    throw new Error(`Campo "${label}" inválido no backup.`);
  }
  return value as T[];
}

export function parseAndValidateBackup(jsonText: string): BackupPayloadV1 {
  if (jsonText.length > MAX_BACKUP_BYTES) {
    throw new Error('Ficheiro de backup excede o limite de segurança de 25 MB.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('O ficheiro selecionado não é um JSON válido.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Estrutura de backup inválida.');
  }
  const b = parsed as Partial<BackupPayloadV1>;
  if (b.format !== BACKUP_FORMAT) {
    throw new Error('Este ficheiro não é um backup do Epignósis Koiné.');
  }
  if (b.version !== BACKUP_VERSION) {
    throw new Error(`Versão de backup não suportada (${String(b.version)}). Atualize a aplicação.`);
  }
  if (!b.data || typeof b.data !== 'object') {
    throw new Error('Backup sem bloco de dados.');
  }

  const d = b.data;
  const srsCards = assertArray<SrsCardState>(d.srsCards, 'srsCards');
  for (const c of srsCards) {
    if (!c || typeof c.strongs !== 'string' || typeof c.lemma !== 'string') {
      throw new Error('Cartão SM-2 corrompido no backup.');
    }
  }
  const lessonProgress = assertArray<LessonProgressRecord>(d.lessonProgress, 'lessonProgress');
  for (const l of lessonProgress) {
    if (!l || typeof l.lessonId !== 'string' || typeof l.quizScore !== 'number') {
      throw new Error('Registo de lição corrompido no backup.');
    }
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    appId: 'ao.martinhossmadureira.epignosiskoine',
    exportedAt: typeof b.exportedAt === 'string' ? b.exportedAt : new Date().toISOString(),
    data: {
      lexicon: assertArray<LexiconEntry>(d.lexicon, 'lexicon'),
      verses: assertArray<NtVerse>(d.verses, 'verses'),
      srsCards,
      lessonProgress,
      blindTranslations: assertArray<BlindTranslationRecord>(d.blindTranslations, 'blindTranslations'),
      gameStats: assertArray<GameStatRecord>(d.gameStats, 'gameStats'),
      gameRuns: assertArray<GameRunRecord>(d.gameRuns ?? [], 'gameRuns'),
      xpLedger: assertArray<XpLedgerRecord>(d.xpLedger ?? [], 'xpLedger'),
      dailyChallenges: assertArray<DailyChallengeRecord>(d.dailyChallenges ?? [], 'dailyChallenges'),
      dailyActivity: assertArray<DailyActivityRecord>(d.dailyActivity, 'dailyActivity'),
      userStats: assertArray<UserStatsRecord>(d.userStats ?? [], 'userStats'),
      ...(d.settings && typeof d.settings === 'object' ? { settings: d.settings } : {}),
    },
  };
}

export function summarizeBackup(backup: BackupPayloadV1): BackupSummary {
  return {
    exportedAt: backup.exportedAt,
    lessons: backup.data.lessonProgress.filter((l) => l.completed).length,
    srsCards: backup.data.srsCards.length,
    translations: backup.data.blindTranslations.length,
    gameStats: backup.data.gameStats.length,
    xpTotal: backup.data.userStats.find((u) => u.id === 'singleton')?.xpTotal ?? 0,
  };
}

export function serializeBackup(payload: BackupPayloadV1): string {
  return JSON.stringify(payload, null, 2);
}
