import { LocalNotifications } from '@capacitor/local-notifications';
import type { PluginListenerHandle } from '@capacitor/core';
import { isNativeApp } from './platform';

export const REMINDER_CHANNEL_ID = 'ek-daily-study';
export const REMINDER_NOTIFICATION_ID = 20260101;

export interface ReminderScheduleResult {
  ok: boolean;
  message: string;
}

function nextOccurrence(timeHHmm: string): Date {
  const [h, m] = timeHHmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h ?? 19, m ?? 30, 0, 0);
  if (d.getTime() <= Date.now() + 30_000) d.setDate(d.getDate() + 1);
  return d;
}

export async function ensureReminderChannel(): Promise<void> {
  if (!isNativeApp()) return;
  await LocalNotifications.createChannel({
    id: REMINDER_CHANNEL_ID,
    name: 'Lembretes de Estudo',
    description: 'Lembrete diário para revisão SM-2 e Desafio Diário de Grego Koiné',
    importance: 4,
    visibility: 1,
    vibration: true,
  });
}

export async function cancelDailyReminder(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_NOTIFICATION_ID }] });
  } catch {
    // Nada pendente
  }
}

export async function scheduleDailyReminder(timeHHmm: string): Promise<ReminderScheduleResult> {
  if (!isNativeApp()) {
    return {
      ok: false,
      message: 'Lembretes por notificação estão disponíveis na app Android. Na Web, adicione a app ao ecrã principal.',
    };
  }
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') {
      return { ok: false, message: 'Permissão de notificações negada nas definições do Android.' };
    }

    // Android 12+ (S): alarmes exatos exigem permissão específica
    const exact = await LocalNotifications.checkExactNotificationSetting();
    let exactGranted = exact.exact_alarm === 'granted';
    if (!exactGranted) {
      const after = await LocalNotifications.changeExactNotificationSetting();
      exactGranted = after.exact_alarm === 'granted';
    }

    await ensureReminderChannel();
    await cancelDailyReminder();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_NOTIFICATION_ID,
          channelId: REMINDER_CHANNEL_ID,
          title: 'Hora do Scriptorium · Epignósis Koiné',
          body: 'Reveja os seus cartões Strong (SM-2) e complete o Desafio Diário de hoje.',
          smallIcon: 'ic_stat_epignosis',
          schedule: {
            at: nextOccurrence(timeHHmm),
            every: 'day',
            allowWhileIdle: exactGranted,
          },
          extra: { route: '/jogos/diario' },
        },
      ],
    });

    return {
      ok: true,
      message: exactGranted
        ? `Lembrete diário agendado para as ${timeHHmm} (alarme exato).`
        : `Lembrete diário agendado para as ${timeHHmm} (horário aproximado — autorize "Alarmes e lembretes" no Android para hora exata).`,
    };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Não foi possível agendar o lembrete.',
    };
  }
}

/** Regista o deep link ao tocar na notificação local. */
export function listenNotificationDeepLinks(onNavigate: (route: string) => void): () => void {
  if (!isNativeApp()) return () => {};
  let handle: PluginListenerHandle | undefined;
  let disposed = false;
  void LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
    const extra = event.notification.extra as { route?: unknown } | undefined;
    if (typeof extra?.route === 'string' && extra.route.startsWith('/')) {
      onNavigate(extra.route);
    }
  }).then((h) => {
    if (disposed) void h.remove();
    else handle = h;
  });
  return () => {
    disposed = true;
    void handle?.remove();
  };
}
