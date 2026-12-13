import { db, type EpignosisDB } from '../db/koineDb';
import { TWO_JOHN_DRAFT_ID, TWO_JOHN_LESSON_ID } from '../data/letters/twoJohn';

export type LetterDraft = '1' | '2-3' | '4-6' | '7-9' | '10-13' | '1jo-1-1-4' | '1jo-1-5-7' | '1jo-1-8-10' | '1jo-2-1-6' | '1jo-2-7-11' | '1jo-2-12-17' | '1jo-2-18-23' | '1jo-2-24-29' | '1jo-3-1-3' | '1jo-3-4-10' | '1jo-3-11-18' | '1jo-3-19-24' | '1jo-4-1-6' | '1jo-4-7-12' | '1jo-4-13-21' | '1jo-5-1-5' | '1jo-5-6-12' | '1jo-5-13-21' | '3jo-1-1-4' | '3jo-1-5-8' | '3jo-1-9-15' | 'fm-1-1-7' | 'fm-1-8-16' | 'fm-1-17-25' | 'jd-1-1-4' | 'jd-1-5-7' | 'jd-1-8-10' | 'jd-1-11-13' | 'jd-1-14-16' | 'jd-1-17-19' | 'jd-1-20-23' | 'jd-1-24-25' | '2pe-1-1-4' | '2pe-1-5-11' | '2pe-1-12-21' | '2pe-2-1-10' | '2pe-2-11-22' | '2pe-3-1-10' | '2pe-3-11-18' | '1pe-1-1-5' | '1pe-1-6-12' | '1pe-1-13-21' | '1pe-1-22-25' | '1pe-2-1-10' | '1pe-2-11-17' | '1pe-2-18-25' | '1pe-3-1-7' | '1pe-3-8-17' | '1pe-3-18-22' | '1pe-4-1-11' | '1pe-4-12-19' | '1pe-5-1-7' | '1pe-5-8-14';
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
  '1jo-2-12-17': { draftId: 'carta-1jo-2-12-17:grToPt:traducao', lessonId: 'carta-1jo-2-12-17' },
  '1jo-2-18-23': { draftId: 'carta-1jo-2-18-23:grToPt:traducao', lessonId: 'carta-1jo-2-18-23' },
  '1jo-2-24-29': { draftId: 'carta-1jo-2-24-29:grToPt:traducao', lessonId: 'carta-1jo-2-24-29' },
  '1jo-3-1-3': { draftId: 'carta-1jo-3-1-3:grToPt:traducao', lessonId: 'carta-1jo-3-1-3' },
  '1jo-3-4-10': { draftId: 'carta-1jo-3-4-10:grToPt:traducao', lessonId: 'carta-1jo-3-4-10' },
  '1jo-3-11-18': { draftId: 'carta-1jo-3-11-18:grToPt:traducao', lessonId: 'carta-1jo-3-11-18' },
  '1jo-3-19-24': { draftId: 'carta-1jo-3-19-24:grToPt:traducao', lessonId: 'carta-1jo-3-19-24' },
  '1jo-4-1-6': { draftId: 'carta-1jo-4-1-6:grToPt:traducao', lessonId: 'carta-1jo-4-1-6' },
  '1jo-4-7-12': { draftId: 'carta-1jo-4-7-12:grToPt:traducao', lessonId: 'carta-1jo-4-7-12' },
  '1jo-4-13-21': { draftId: 'carta-1jo-4-13-21:grToPt:traducao', lessonId: 'carta-1jo-4-13-21' },
  '1jo-5-1-5': { draftId: 'carta-1jo-5-1-5:grToPt:traducao', lessonId: 'carta-1jo-5-1-5' },
  '1jo-5-6-12': { draftId: 'carta-1jo-5-6-12:grToPt:traducao', lessonId: 'carta-1jo-5-6-12' },
  '1jo-5-13-21': { draftId: 'carta-1jo-5-13-21:grToPt:traducao', lessonId: 'carta-1jo-5-13-21' },
  '3jo-1-1-4': { draftId: 'carta-3jo-1-1-4:grToPt:traducao', lessonId: 'carta-3jo-1-1-4' },
  '3jo-1-5-8': { draftId: 'carta-3jo-1-5-8:grToPt:traducao', lessonId: 'carta-3jo-1-5-8' },
  '3jo-1-9-15': { draftId: 'carta-3jo-1-9-15:grToPt:traducao', lessonId: 'carta-3jo-1-9-15' },
  'fm-1-1-7': { draftId: 'carta-fm-1-1-7:grToPt:traducao', lessonId: 'carta-fm-1-1-7' },
  'fm-1-8-16': { draftId: 'carta-fm-1-8-16:grToPt:traducao', lessonId: 'carta-fm-1-8-16' },
  'fm-1-17-25': { draftId: 'carta-fm-1-17-25:grToPt:traducao', lessonId: 'carta-fm-1-17-25' },
  'jd-1-1-4': { draftId: 'carta-jd-1-1-4:grToPt:traducao', lessonId: 'carta-jd-1-1-4' },
  'jd-1-5-7': { draftId: 'carta-jd-1-5-7:grToPt:traducao', lessonId: 'carta-jd-1-5-7' },
  'jd-1-8-10': { draftId: 'carta-jd-1-8-10:grToPt:traducao', lessonId: 'carta-jd-1-8-10' },
  'jd-1-11-13': { draftId: 'carta-jd-1-11-13:grToPt:traducao', lessonId: 'carta-jd-1-11-13' },
  'jd-1-14-16': { draftId: 'carta-jd-1-14-16:grToPt:traducao', lessonId: 'carta-jd-1-14-16' },
  'jd-1-17-19': { draftId: 'carta-jd-1-17-19:grToPt:traducao', lessonId: 'carta-jd-1-17-19' },
  'jd-1-20-23': { draftId: 'carta-jd-1-20-23:grToPt:traducao', lessonId: 'carta-jd-1-20-23' },
  '1pe-1-22-25': { draftId: 'carta-1pe-1-22-25:grToPt:traducao', lessonId: 'carta-1pe-1-22-25' },
  '1pe-2-1-10': { draftId: 'carta-1pe-2-1-10:grToPt:traducao', lessonId: 'carta-1pe-2-1-10' },
  '1pe-2-11-17': { draftId: 'carta-1pe-2-11-17:grToPt:traducao', lessonId: 'carta-1pe-2-11-17' },
  '1pe-2-18-25': { draftId: 'carta-1pe-2-18-25:grToPt:traducao', lessonId: 'carta-1pe-2-18-25' },
  '1pe-3-1-7': { draftId: 'carta-1pe-3-1-7:grToPt:traducao', lessonId: 'carta-1pe-3-1-7' },
  '1pe-3-8-17': { draftId: 'carta-1pe-3-8-17:grToPt:traducao', lessonId: 'carta-1pe-3-8-17' },
  '1pe-3-18-22': { draftId: 'carta-1pe-3-18-22:grToPt:traducao', lessonId: 'carta-1pe-3-18-22' },
  '1pe-4-1-11': { draftId: 'carta-1pe-4-1-11:grToPt:traducao', lessonId: 'carta-1pe-4-1-11' },
  '1pe-5-1-7': { draftId: 'carta-1pe-5-1-7:grToPt:traducao', lessonId: 'carta-1pe-5-1-7' },
  '1pe-5-8-14': { draftId: 'carta-1pe-5-8-14:grToPt:traducao', lessonId: 'carta-1pe-5-8-14' },
  '1pe-4-12-19': { draftId: 'carta-1pe-4-12-19:grToPt:traducao', lessonId: 'carta-1pe-4-12-19' },
  '1pe-1-13-21': { draftId: 'carta-1pe-1-13-21:grToPt:traducao', lessonId: 'carta-1pe-1-13-21' },
  '1pe-1-6-12': { draftId: 'carta-1pe-1-6-12:grToPt:traducao', lessonId: 'carta-1pe-1-6-12' },
  '1pe-1-1-5': { draftId: 'carta-1pe-1-1-5:grToPt:traducao', lessonId: 'carta-1pe-1-1-5' },
  '2pe-3-11-18': { draftId: 'carta-2pe-3-11-18:grToPt:traducao', lessonId: 'carta-2pe-3-11-18' },
  '2pe-3-1-10': { draftId: 'carta-2pe-3-1-10:grToPt:traducao', lessonId: 'carta-2pe-3-1-10' },
  '2pe-2-11-22': { draftId: 'carta-2pe-2-11-22:grToPt:traducao', lessonId: 'carta-2pe-2-11-22' },
  '2pe-2-1-10': { draftId: 'carta-2pe-2-1-10:grToPt:traducao', lessonId: 'carta-2pe-2-1-10' },
  '2pe-1-12-21': { draftId: 'carta-2pe-1-12-21:grToPt:traducao', lessonId: 'carta-2pe-1-12-21' },
  '2pe-1-5-11': { draftId: 'carta-2pe-1-5-11:grToPt:traducao', lessonId: 'carta-2pe-1-5-11' },
  '2pe-1-1-4': { draftId: 'carta-2pe-1-1-4:grToPt:traducao', lessonId: 'carta-2pe-1-1-4' },
  'jd-1-24-25': { draftId: 'carta-jd-1-24-25:grToPt:traducao', lessonId: 'carta-jd-1-24-25' },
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
