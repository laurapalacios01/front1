// utils/notifications.ts
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert:  true,
    shouldPlaySound:  true,
    shouldSetBadge:   false,
    shouldShowBanner: true,
    shouldShowList:   true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (!Device.isDevice) {
    alert('Las notificaciones sólo funcionan en dispositivo real');
    return false;
  }
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    alert('Necesitamos permiso para enviarte recordatorios');
    return false;
  }
  return true;
}

/**
 * scheduleDailyReminders:
 *  • Sólo crea el canal (una vez).
 *  • Programa N triggers (repetitivos) **sin** cancelar nada.
 */
export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS !== 'android') return;

  // 1️⃣ Aseguramos que exista el canal
  await Notifications.setNotificationChannelAsync('default', {
    name:       'Default',
    importance: Notifications.AndroidImportance.HIGH,
    sound:      'default',
  });

  // 2️⃣ Definimos tus horas
  const horarios = [
    { hour: 13, minute: 31 },
    { hour: 12, minute: 0 },
    { hour: 18, minute: 0 },
  ] as const;

  const now = Date.now();
  for (const { hour, minute } of horarios) {
    // calculamos segundos hasta la próxima ocurrencia
    const target = new Date(now);
    target.setHours(hour, minute, 0, 0);
    if (target.getTime() <= now) {
      target.setDate(target.getDate() + 1);
    }
    const secondsUntil = Math.round((target.getTime() - now) / 1000);

    console.log(
      `🕒 [scheduleDailyReminders] programando ${hour
        .toString()
        .padStart(2, '0')}:${minute.toString().padStart(2, '0')} en ${secondsUntil}s`
    );

    // 3️⃣ programamos el trigger por intervalo (da soporte en Android)
    const trigger: Notifications.TimeIntervalTriggerInput = {
      type:    Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: secondsUntil,
      repeats: true,
    };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '¡Hora de Vitalika!',
        body:  'Pasa por la app y sigue activo tu progreso 💪',
        sound: 'default',
        // @ts-ignore — solo Android
        android: { channelId: 'default' },
      },
      trigger,
    });
  }
}
