import type { LocalNotificationsPlugin } from '@capacitor/local-notifications';
import { buildWordNotificationPlan, WORD_NOTIFICATION_CHANNEL, wordNotificationIds } from './wordNotifications';

export interface WordNotificationResult { ok: boolean; message: string }
type Driver = Pick<LocalNotificationsPlugin, 'checkPermissions' | 'requestPermissions' | 'createChannel' | 'cancel' | 'schedule'>;
/** Operações serializadas evitam que uma renovação ultrapasse uma desativação. */
export function createWordNotificationScheduler(driver: Driver, isAndroid: () => boolean) {
  let queue: Promise<unknown> = Promise.resolve();
  function serial<T>(task: () => Promise<T>): Promise<T> {
    const result = queue.then(task, task);
    queue = result.catch(() => undefined);
    return result;
  }
  return {
    cancel(): Promise<void> {
      return serial(async () => {
        if (!isAndroid()) return;
        await driver.cancel({ notifications: wordNotificationIds() });
      });
    },
    schedule(time: string, requestPermission: boolean): Promise<WordNotificationResult> {
      return serial(async () => {
        if (!isAndroid()) return { ok: false, message: 'Notificações da palavra do dia estão disponíveis na app Android instalada.' };
        let replaced = false;
        try {
          const plan = buildWordNotificationPlan(time);
          let permission = await driver.checkPermissions();
          if (permission.display !== 'granted' && requestPermission) permission = await driver.requestPermissions();
          if (permission.display !== 'granted') return { ok: false, message: 'Permita notificações nas definições do Android para receber a palavra do dia.' };
          await driver.createChannel({ id: WORD_NOTIFICATION_CHANNEL, name: 'Palavra grega do dia', description: 'Uma palavra grega e a sua glosa em português', importance: 3, visibility: 1 });
          await driver.cancel({ notifications: wordNotificationIds() });
          replaced = true;
          await driver.schedule({ notifications: plan });
          return { ok: true, message: `Palavra do dia agendada para cerca das ${time}. Abra a app pelo menos a cada 60 dias para renovar; o Android pode atrasar a entrega.` };
        } catch (e) {
          if (replaced) await driver.cancel({ notifications: wordNotificationIds() }).catch(() => undefined);
          return { ok: false, message: e instanceof Error ? `Não foi possível agendar: ${e.message}` : 'Não foi possível agendar a palavra do dia.' };
        }
      });
    },
  };
}
