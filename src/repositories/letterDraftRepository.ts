import { db, type EpignosisDB } from '../db/koineDb';
import { TWO_JOHN_DRAFT_ID, TWO_JOHN_LESSON_ID } from '../data/letters/twoJohn';

/** Rascunho separado do progresso e XP; reaproveita a coleção incluída no backup v2. */
export class LetterDraftRepository {
  constructor(private readonly target: EpignosisDB = db) {}
  async load(): Promise<string> {
    return (await this.target.academyDrafts.get(TWO_JOHN_DRAFT_ID))?.text ?? '';
  }
  async save(text: string): Promise<void> {
    await this.target.academyDrafts.put({ draftId: TWO_JOHN_DRAFT_ID, lessonId: TWO_JOHN_LESSON_ID, kind: 'grToPt', itemId: 'traducao', text: text.slice(0, 30_000), revealed: false, updatedAt: Date.now() });
  }
}
export const letterDraftRepository = new LetterDraftRepository();
