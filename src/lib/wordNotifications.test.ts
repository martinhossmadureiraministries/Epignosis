import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { LocalNotificationsPlugin } from '@capacitor/local-notifications';
import { getWordOfTheDay } from './wordOfTheDay';
import { buildWordNotificationPlan, isDateKey, localDateKey, WORD_NOTIFICATION_BASE, WORD_NOTIFICATION_DAYS, wordNotificationIds } from './wordNotifications';
import { createWordNotificationScheduler } from './wordNotificationScheduler';
import { REMINDER_NOTIFICATION_ID } from '../native/reminders';
import { wrapCardText } from './wordCard';

test('palavras agendadas são as mesmas da app para cada data, com horários futuros e sem colisão com lembrete existente', () => {
  for (const now of [new Date(2026, 11, 31, 7, 0), new Date(2026, 11, 31, 9, 0)]) {
    const plan = buildWordNotificationPlan('08:00', now);
    assert.equal(plan.length, WORD_NOTIFICATION_DAYS);
    assert.equal(new Set(plan.map((n) => n.id)).size, WORD_NOTIFICATION_DAYS);
    assert.ok(plan.every((n) => n.id !== REMINDER_NOTIFICATION_ID && n.schedule.at.getTime() > now.getTime()));
    for (const item of plan) {
      const date = localDateKey(item.schedule.at);
      const entry = getWordOfTheDay(date).entry;
      assert.equal(item.extra.dateKey, date);
      assert.equal(item.extra.route, `/jogos/palavra-do-dia?data=${date}`);
      assert.ok(item.title.includes(entry.lemma));
      assert.ok(item.body.includes(entry.glossPt));
      assert.equal(item.schedule.at.getHours(), 8);
      assert.equal(item.isExactNotification, false);
    }
  }
  assert.throws(() => buildWordNotificationPlan('25:80'));
  assert.equal(wordNotificationIds()[0]?.id, WORD_NOTIFICATION_BASE);
  assert.equal(isDateKey('2024-02-29'), true);
  assert.equal(isDateKey('2026-02-29'), false);
});

test('agendamento local pede permissão apenas sob ação do utilizador; desativação não interfere com outros lembretes', async () => {
  const events: string[] = [];
  let allowed = false;
  let scheduled = 0;
  const driver = {
    checkPermissions: async () => { events.push('check'); return { display: allowed ? 'granted' : 'denied' }; },
    requestPermissions: async () => { events.push('request'); allowed = true; return { display: 'granted' }; },
    createChannel: async () => { events.push('channel'); },
    cancel: async ({ notifications }: { notifications: { id: number }[] }) => { assert.deepEqual(notifications, wordNotificationIds()); events.push('cancel'); },
    schedule: async ({ notifications }: { notifications: unknown[] }) => { scheduled = notifications.length; events.push('schedule'); return { notifications: [] }; },
  } as unknown as LocalNotificationsPlugin;
  const s = createWordNotificationScheduler(driver, () => true);
  assert.equal((await s.schedule('08:00', false)).ok, false);
  assert.deepEqual(events, ['check']);
  assert.equal((await s.schedule('08:00', true)).ok, true);
  assert.deepEqual(events.slice(1), ['check', 'request', 'channel', 'cancel', 'schedule']);
  assert.equal(scheduled, 60);
  await Promise.all([s.schedule('09:00', false), s.cancel()]);
  assert.equal(events.at(-1), 'cancel');
  assert.equal((await createWordNotificationScheduler(driver, () => false).schedule('08:00', true)).ok, false);
});

test('quebra de texto do cartão não descarta palavras nem ultrapassa a largura para entradas longas', () => {
  const text = 'ἀγάπη palavra compridíssimacompridíssima em português';
  const lines = wrapCardText(text, 10, (s) => Array.from(s).length);
  assert.ok(lines.every((line) => Array.from(line).length <= 10));
  assert.equal(lines.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
});

test('falha no agendamento tenta remover uma eventual programação parcial', async () => {
  let cancels = 0;
  const driver = {
    checkPermissions: async () => ({ display: 'granted' }),
    createChannel: async () => {},
    cancel: async () => { cancels++; },
    schedule: async () => { throw new Error('falha'); },
  } as unknown as LocalNotificationsPlugin;
  const result = await createWordNotificationScheduler(driver, () => true).schedule('08:00', false);
  assert.equal(result.ok, false);
  assert.match(result.message, /falha/);
  assert.equal(cancels, 2);
});
