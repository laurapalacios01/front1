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
 * FUNCIÓN CORREGIDA BASADA EN LA DOCUMENTACIÓN
 * Programa recordatorios diarios usando un trigger de tipo DATE.
 * Esto programa CADA notificación de forma individual y explícita.
 * La "repetición" se consigue reprogramando cada vez que la app se abre.
 * ===================================================================
 */
export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });

  const horarios = [
    { hour: 22, minute: 45 },
    { hour: 23, minute: 0 },
    { hour: 6, minute: 30 },
    { hour: 11, minute: 45 },
    { hour: 16, minute: 0 },
  ] as const;

  for (const { hour, minute } of horarios) {
    try {
      // 1. Calcular la fecha de la próxima notificación
      const now = new Date();
      const notificationDate = new Date();
      notificationDate.setHours(hour, minute, 0, 0);

      // Si la hora ya pasó hoy, programarla para mañana
      if (notificationDate < now) {
        notificationDate.setDate(notificationDate.getDate() + 1);
      }
      
      console.log(
        `🕒 [scheduleDailyReminders] Programando notificación para: ${notificationDate.toLocaleString()}`
      );

      // 2. Programar la notificación usando la sintaxis exacta de la documentación
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '¡Hora de Vitalika!',
          body: 'Pasa por la app y sigue activo tu progreso 💪',
          sound: 'default',
           // @ts-ignore: Android-only
          android: { channelId: 'default' },
        },
        trigger: {
          // LA PROPIEDAD 'type' ES LA CLAVE QUE FALTABA
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: notificationDate,
        },
      });

    } catch (e: any) {
      console.error(
        `❌ Error al programar ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
        e.message
      );
    }
  }
}
