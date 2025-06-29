// utils/notifications.ts
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// 0️⃣ Handler para que la notificación muestre alerta, sonido, banner…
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
 * 1️⃣ Pide permiso al usuario.
 */
export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (!Device.isDevice) {
    alert('Las notificaciones solo funcionan en dispositivo real');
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
 * ===================================================================
 * Programa recordatorios usando triggers semanales (WeeklyTriggerInput).
 * - Todos los días a las 11:30 AM y 6:00 PM.
 * - Notificaciones de prueba el sábado a 10:30 PM, 11:00 PM y 11:45 PM.
 * ===================================================================
 */
export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS !== 'android') return;

  // 1️⃣ Crear / actualizar canal en Android
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });

  // 2️⃣ Definir horarios diarios
  const dailySlots = [
    { hour: 11, minute: 30 },
    { hour: 18, minute: 0 },
  ] as const;
  const daysOfWeek = [1, 2, 3, 4, 5, 6, 7]; // 1=domingo ... 7=sábado

  // 3️⃣ Programar notificaciones semanales (efecto diario)
  for (const { hour, minute } of dailySlots) {
    for (const weekday of daysOfWeek) {
      try {
        console.log(
          `🕒 [scheduleDailyReminders] Programando semanal: día ${weekday} a ${hour
            .toString()
            .padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        );
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '¡Hora de Vitalika!',
            body: 'Pasa por la app y sigue activo tu progreso 💪',
            sound: 'default',
            // @ts-ignore: Android-only
            android: { channelId: 'default' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday,
            hour,
            minute,
          },
        });
      } catch (e: any) {
        console.error(
          `❌ Error al programar semanal ${weekday} ${hour
            .toString()
            .padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
          e.message
        );
      }
    }
  }

  // 4️⃣ Notificaciones de prueba para el sábado
  const testSlots = [
    { hour: 22, minute: 30 },
    { hour: 23, minute: 0 },
    { hour: 23, minute: 45 },
  ] as const;
  const saturday = 7;

  for (const { hour, minute } of testSlots) {
    try {
      console.log(
        `🕒 [scheduleDailyReminders] Programando PRUEBA sábado a ${hour
          .toString()
          .padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      );
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 Prueba Vitalika',
          body: 'Esta es una notificación de prueba para el sábado',
          sound: 'default',
          // @ts-ignore: Android-only
          android: { channelId: 'default' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: saturday,
          hour,
          minute,
        },
      });
    } catch (e: any) {
      console.error(
        `❌ Error al programar prueba sábado ${hour
          .toString()
          .padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
        e.message
      );
    }
  }
}

