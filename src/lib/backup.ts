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
import type {
  AcademyDraftRecord,
  AcademyLessonRecord,
  CompetencyMasteryRecord,
  NotebookEntry,
  ReaderProfile,
} from './academy/records';
import type { NtVerse } from './morphGntParser';
import type { SrsCardState } from './sm2';

export const BACKUP_FORMAT = 'epignosis-koine-backup';
export const BACKUP_VERSION_V1 = 1;
/** v2 (v1.4.0): acrescenta Academia, competências, rascunhos de workbook, Caderno e perfil de leitura. */
export const BACKUP_VERSION = 2;

export interface BackupDataV1 {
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
}

export interface BackupPayloadV1 {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION_V1;
  appId: 'ao.martinhossmadureira.epignosiskoine';
  exportedAt: string;
  data: BackupDataV1;
}

export interface BackupDataV2 extends BackupDataV1 {
  academyProgress: AcademyLessonRecord[];
  competencyMastery: CompetencyMasteryRecord[];
  academyDrafts: AcademyDraftRecord[];
  notebookEntries: NotebookEntry[];
  readerProfile: ReaderProfile[];
}

export interface BackupPayloadV2 {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  appId: 'ao.martinhossmadureira.epignosiskoine';
  exportedAt: string;
  /** Presente quando o ficheiro v1 foi normalizado em memória para v2 na importação. */
  migratedFrom?: 1;
  data: BackupDataV2;
}

export type AnyBackupPayload = BackupPayloadV1 | BackupPayloadV2;
/** Alias conveniente para consumidores novos. */
export type BackupPayload = BackupPayloadV2;

export type BackupImportMode = 'merge' | 'replace';

export interface BackupSummary {
  exportedAt: string;
  sourceVersion: 1 | 2;
  lessons: number;
  academyLessons: number;
  competenciesMastered: number;
  notes: number;
  srsCards: number;
  translations: number;
  gameStats: number;
  xpTotal: number;
}

const MAX_BACKUP_BYTES = 30 * 1024 * 1024; // 30 MB (v2 inclui Caderno e rascunhos)

function assertArray<T>(value: unknown, label: string): T[] {
  if (!Array.isArray(value)) {
    throw new Error(`Campo "${label}" inválido no backup.`);
  }
  return value as T[];
}

function optionalArray<T>(value: unknown, label: string): T[] {
  return value === undefined ? [] : assertArray<T>(value, label);
}

function validateV2Collections(d: Partial<BackupDataV2>): void {
  for (const r of d.academyProgress ?? []) {
    if (!r || typeof r.lessonId !== 'string' || typeof r.bestOverallPct !== 'number' || !Array.isArray(r.completedBlocks)) {
      throw new Error('Registo academyProgress corrompido no backup.');
    }
  }
  for (const c of d.competencyMastery ?? []) {
    if (!c || typeof c.competencyId !== 'string' || typeof c.masteryPct !== 'number' || c.masteryPct < 0 || c.masteryPct > 100) {
      throw new Error('Registo competencyMastery corrompido no backup.');
    }
  }
  for (const n of d.notebookEntries ?? []) {
    if (!n || typeof n.entryId !== 'string' || typeof n.bodyPt !== 'string' || typeof n.updatedAt !== 'number') {
      throw new Error('Nota do Caderno corrompida no backup.');
    }
    if (n.bodyPt.length > 50_000) throw new Error('Nota do Caderno excede 50.000 caracteres.');
  }
  for (const dr of d.academyDrafts ?? []) {
    if (!dr || typeof dr.draftId !== 'string' || typeof dr.text !== 'string' || dr.text.length > 30_000) {
      throw new Error('Rascunho de workbook inválido no backup.');
    }
  }
}

/** Converte qualquer payload já validado (v1 ou v2) para a forma canónica v2 sem perder campos. */
export function toBackupV2(backup: AnyBackupPayload): BackupPayloadV2 {
  if (backup.version === BACKUP_VERSION) {
    return {
      ...backup,
      data: {
        ...backup.data,
        academyProgress: backup.data.academyProgress ?? [],
        competencyMastery: backup.data.competencyMastery ?? [],
        academyDrafts: backup.data.academyDrafts ?? [],
        notebookEntries: backup.data.notebookEntries ?? [],
        readerProfile: backup.data.readerProfile ?? [],
      },
    };
  }
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    appId: 'ao.martinhossmadureira.epignosiskoine',
    exportedAt: backup.exportedAt,
    migratedFrom: 1,
    data: {
      ...backup.data,
      academyProgress: [],
      competencyMastery: [],
      academyDrafts: [],
      notebookEntries: [],
      readerProfile: [],
    },
  };
}

/** Aceita backups v1 (v1.0–v1.3) e v2 (v1.4+) e devolve sempre a estrutura v2 validada. */
export function parseAndValidateBackup(jsonText: string): BackupPayloadV2 {
  if (jsonText.length > MAX_BACKUP_BYTES) {
    throw new Error('Ficheiro de backup excede o limite de segurança de 30 MB.');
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
  const b = parsed as { format?: unknown; version?: unknown; exportedAt?: unknown; data?: unknown };
  if (b.format !== BACKUP_FORMAT) {
    throw new Error('Este ficheiro não é um backup do Epignósis Koiné.');
  }
  if (b.version !== BACKUP_VERSION_V1 && b.version !== BACKUP_VERSION) {
    throw new Error(`Versão de backup não suportada (${String(b.version)}). Atualize a aplicação.`);
  }
  if (!b.data || typeof b.data !== 'object') {
    throw new Error('Backup sem bloco de dados.');
  }

  const d = b.data as Partial<BackupDataV2>;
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
  if (b.version === BACKUP_VERSION) {
    assertArray(d.academyProgress, 'academyProgress');
    assertArray(d.competencyMastery, 'competencyMastery');
    assertArray(d.academyDrafts, 'academyDrafts');
    assertArray(d.notebookEntries, 'notebookEntries');
    assertArray(d.readerProfile, 'readerProfile');
  }
  validateV2Collections(d);

  const settings = d.settings && typeof d.settings === 'object' ? { settings: d.settings } : {};
  const base: BackupDataV1 = {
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
    ...settings,
  };

  if (b.version === BACKUP_VERSION_V1) {
    return toBackupV2({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION_V1,
      appId: 'ao.martinhossmadureira.epignosiskoine',
      exportedAt: typeof b.exportedAt === 'string' ? b.exportedAt : new Date().toISOString(),
      data: base,
    });
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    appId: 'ao.martinhossmadureira.epignosiskoine',
    exportedAt: typeof b.exportedAt === 'string' ? b.exportedAt : new Date().toISOString(),
    data: {
      ...base,
      academyProgress: optionalArray<AcademyLessonRecord>(d.academyProgress, 'academyProgress'),
      competencyMastery: optionalArray<CompetencyMasteryRecord>(d.competencyMastery, 'competencyMastery'),
      academyDrafts: optionalArray<AcademyDraftRecord>(d.academyDrafts, 'academyDrafts'),
      notebookEntries: optionalArray<NotebookEntry>(d.notebookEntries, 'notebookEntries'),
      readerProfile: optionalArray<ReaderProfile>(d.readerProfile, 'readerProfile'),
    },
  };
}

export function summarizeBackup(backup: AnyBackupPayload): BackupSummary {
  const v2 = toBackupV2(backup);
  return {
    exportedAt: v2.exportedAt,
    sourceVersion: backup.version === BACKUP_VERSION && backup.migratedFrom === 1 ? 1 : backup.version,
    lessons: v2.data.lessonProgress.filter((l) => l.completed).length,
    academyLessons: v2.data.academyProgress.filter((l) => l.completed).length,
    competenciesMastered: v2.data.competencyMastery.filter((c) => c.masteryPct >= 80).length,
    notes: v2.data.notebookEntries.length,
    srsCards: v2.data.srsCards.length,
    translations: v2.data.blindTranslations.length,
    gameStats: v2.data.gameStats.length,
    xpTotal: v2.data.userStats.find((u) => u.id === 'singleton')?.xpTotal ?? 0,
  };
}

export function serializeBackup(payload: AnyBackupPayload): string {
  return JSON.stringify(payload, null, 2);
}
