import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * 1️⃣ Pide permiso al usuario para mostrar notificaciones.
 */
export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    // no hacemos nada en web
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
    return; // nada que hacer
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

  // Para pruebas 2:30 AM, luego vuelves a [12:00,18:00]
  const times = [{ hour: 2, minute: 30 }] as const;

  for (const t of times) {
    // casteamos a any para que TS acepte el trigger
    const trigger = {
      hour: t.hour,
      minute: t.minute,
      repeats: true,
    } as any;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '¡Hora de Vitalika!',
        body: 'Pasa por la app y sigue activo tu progreso 💪',
        sound: true,
      },
      trigger,
    });
  }
}
