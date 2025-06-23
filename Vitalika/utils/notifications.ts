// utils/notifications.ts
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import * as Notifications from 'expo-notifications';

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
  if (Platform.OS === 'web') {
    return false;
  }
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

export async function cancelAllReminders(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
}
export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS === 'web') return;

  // 1️⃣ Cancela solo la primera vez (si quieres permitir re-agendar manualmente)
  await Notifications.cancelAllScheduledNotificationsAsync();

  // 2️⃣ Crea canal Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name:       'Default',
      importance: Notifications.AndroidImportance.HIGH,
      sound:      'default',
    });
  }
  
  const now = new Date();
  const times = [ 
    { hour: 19, minute: 55 },  
    { hour: 20,  minute: 15 }, 
    { hour: 20,  minute: 25 }, 
    { hour: now.getHours(), minute: now.getMinutes() + 2 }, // en 2 minutos
  ] as const;

   for (const t of times) {
    const trigger: Notifications.CalendarTriggerInput = {
      type:    Notifications.SchedulableTriggerInputTypes.CALENDAR,  
      hour:    t.hour,
      minute:  t.minute,
      repeats: true,
    };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '¡Hora de Vitalika!',
        body:  'Pasa por la app y sigue activo tu progreso 💪',
        sound: 'default',
        // @ts-ignore (si tus defs no incluyen android aquí)
        android: { channelId: 'default' },
      },
      trigger,
    });
  }
}