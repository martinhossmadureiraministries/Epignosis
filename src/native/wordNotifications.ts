import { LocalNotifications } from '@capacitor/local-notifications';
import { createWordNotificationScheduler } from '../lib/wordNotificationScheduler';
import { isAndroidApp } from './platform';

const scheduler = createWordNotificationScheduler(LocalNotifications, isAndroidApp);
export const cancelWordNotifications = scheduler.cancel;
export const scheduleWordNotifications = scheduler.schedule;
