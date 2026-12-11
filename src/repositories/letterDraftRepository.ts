import { db, type EpignosisDB } from '../db/koineDb';
import { TWO_JOHN_DRAFT_ID, TWO_JOHN_LESSON_ID } from '../data/letters/twoJohn';

export type LetterDraft = '1' | '2-3' | '4-6' | '7-9' | '10-13' | '1jo-1-1-4' | '1jo-1-5-7' | '1jo-1-8-10' | '1jo-2-1-6' | '1jo-2-7-11';
const KEYS: Record<LetterDraft, { draftId: string; lessonId: string }> = {
  '1': { draftId: TWO_JOHN_DRAFT_ID, lessonId: TWO_JOHN_LESSON_ID },
  '2-3': { draftId: 'carta-2jo-1-2-3:grToPt:traducao', lessonId: 'carta-2jo-1-2-3' },
  '4-6': { draftId: 'carta-2jo-1-4-6:grToPt:traducao', lessonId: 'carta-2jo-1-4-6' },
  '7-9': { draftId: 'carta-2jo-1-7-9:grToPt:traducao', lessonId: 'carta-2jo-1-7-9' },
  '10-13': { draftId: 'carta-2jo-1-10-13:grToPt:traducao', lessonId: 'carta-2jo-1-10-13' },
  '1jo-1-1-4': { draftId: 'carta-1jo-1-1-4:grToPt:traducao', lessonId: 'carta-1jo-1-1-4' },
  '1jo-1-5-7': { draftId: 'carta-1jo-1-5-7:grToPt:traducao', lessonId: 'carta-1jo-1-5-7' },
  '1jo-1-8-10': { draftId: 'carta-1jo-1-8-10:grToPt:traducao', lessonId: 'carta-1jo-1-8-10' },
  '1jo-2-1-6': { draftId: 'carta-1jo-2-1-6:grToPt:traducao', lessonId: 'carta-1jo-2-1-6' },
  '1jo-2-7-11': { draftId: 'carta-1jo-2-7-11:grToPt:traducao', lessonId: 'carta-1jo-2-7-11' },
};
/** Rascunhos independentes, incluídos no backup v2; preserva as chaves anteriores. */
export class LetterDraftRepository {
  constructor(private readonly target: EpignosisDB = db) {}
  async load(section: LetterDraft = '1'): Promise<string> {
    return (await this.target.academyDrafts.get(KEYS[section].draftId))?.text ?? '';
  }
  async save(text: string, section: LetterDraft = '1'): Promise<void> {
    const { draftId, lessonId } = KEYS[section];
    await this.target.academyDrafts.put({ draftId, lessonId, kind: 'grToPt', itemId: 'traducao', text: text.slice(0, 30_000), revealed: false, updatedAt: Date.now() });
  }
}
export const letterDraftRepository = new LetterDraftRepository();
