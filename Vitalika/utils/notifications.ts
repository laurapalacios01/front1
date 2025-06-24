// utils/notifications.ts
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// 0️⃣ Handler para primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert:   true,
    shouldPlaySound:   true,
    shouldSetBadge:    false,
    shouldShowBanner:  true,
    shouldShowList:    true,
  }),
});

/**
 * 1️⃣ Pide permiso al usuario para mostrar notificaciones.
 */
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
 * 2️⃣ Programa recordatorios diarios a las 12:00, 15:00 y 18:00.
 *    En Android usa CalendarTriggerInput (requiere useNextNotificationsApi).
 */
export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS !== 'android') return;

  // Aseguramos que exista el canal
  await Notifications.setNotificationChannelAsync('default', {
    name:       'Default',
    importance: Notifications.AndroidImportance.HIGH,
    sound:      'default',
  });

  // Horarios fijos
  const horarios = [
    { hour: 12, minute: 0 },
    { hour: 15, minute: 0 },
    { hour: 18, minute: 0 },
  ] as const;

  for (const { hour, minute } of horarios) {
    console.log(`🕒 Programando notificación diaria a ${hour.toString().padStart(2,'0')}:${minute.toString().padStart(2,'0')}`);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '¡Hora de Vitalika!',
        body:  'Pasa por la app y sigue activo tu progreso 💪',
        sound: 'default',
        // @ts-ignore: propiedad Android only
        android: { channelId: 'default' },
      },
      trigger: {
        type:    Notifications.SchedulableTriggerInputTypes.CALENDAR,
        hour,
        minute,
        repeats: true,
      } as Notifications.CalendarTriggerInput,
    });
  }
}
