import { getWordOfTheDay } from './wordOfTheDay';

export const WORD_NOTIFICATION_BASE = 73000000;
export const WORD_NOTIFICATION_DAYS = 60;
export const WORD_NOTIFICATION_CHANNEL = 'ek-palavra-do-dia';
export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function isDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
export function wordNotificationIds(): { id: number }[] {
  return Array.from({ length: WORD_NOTIFICATION_DAYS }, (_, index) => ({ id: WORD_NOTIFICATION_BASE + index }));
}
/** Uma entrada por data local: conteúdo igual à palavra do dia mostrada na app. */
export function buildWordNotificationPlan(time: string, now = new Date()) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Escolha uma hora válida.');
  const [hour, minute] = time.split(':').map(Number) as [number, number];
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  if (start.getTime() <= now.getTime() + 30_000) start.setDate(start.getDate() + 1);
  return Array.from({ length: WORD_NOTIFICATION_DAYS }, (_, index) => {
    // Reconstruir cada dia preserva a hora local em mudanças de horário de verão.
    const at = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index, hour, minute, 0, 0);
    const dateKey = localDateKey(at);
    const { entry } = getWordOfTheDay(dateKey);
    return {
      id: WORD_NOTIFICATION_BASE + index,
      channelId: WORD_NOTIFICATION_CHANNEL,
      title: `Palavra grega do dia · ${entry.lemma}`,
      body: `${entry.glossPt} · ${entry.strongs}. Toque para estudar e criar um cartão.`,
      smallIcon: 'ic_stat_epignosis',
      isExactNotification: false,
      schedule: { at },
      extra: { route: `/jogos/palavra-do-dia?data=${dateKey}`, dateKey },
    };
  });
}
