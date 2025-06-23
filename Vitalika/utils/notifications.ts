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

/**
 * 2️⃣ Cancela todos los recordatorios programados.
 */
export async function cancelAllReminders(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * 3️⃣ Programa recordatorios diarios (por ejemplo 2:30 AM para probar).
 */
export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  // Primero cancela cualquier programación previa
  await cancelAllReminders();

  // En Android, asegúrate de crear el canal antes de programar
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  }

  const times = [
    { hour: 23, minute: 0 },   // 11:00 PM
    { hour: 23, minute: 30 },  // 11:30 PM
    { hour: 0, minute: 0 },    // 12:00 AM (medianoche)
  ] as const;

  for (const t of times) {
    const trigger = {
      hour:    t.hour,
      minute:  t.minute,
      repeats: true,
      channelId: 'default',     
    } as any;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '¡Hora de Vitalika!',
        body:  'Pasa por la app y sigue activo tu progreso 💪',
        sound: true,
      },
      trigger,                 
    });
  }
}
