import { View, Text, Pressable, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import logo from '../../assets/images/logo.png';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {
  requestPermissions,
  scheduleDailyReminders,
} from '../../utils/notifications';
import * as Notifications from 'expo-notifications';

export default function AuthHome() {
  const router = useRouter();
  const rotation = useSharedValue(0);

  // 1. Hook para verificar si el usuario ya está logueado
  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        router.replace('/(tabs)');
      }
    };
    checkAuth();
  }, []);

  // 2. Hook para manejar la lógica de notificaciones CON DEPURACIÓN
  useEffect(() => {
    (async () => {
      console.log("========================================");
      console.log("🚀 INICIANDO FLUJO DE NOTIFICACIONES 🚀");

      try {
        const granted = await requestPermissions();
        if (!granted) {
          console.warn("⚠️  Permiso de notificaciones DENEGADO por el usuario.");
          console.log("========================================");
          return;
        }
        console.log("✅ Permiso de notificaciones CONCEDIDO.");

        const already = await AsyncStorage.getItem('reminders_scheduled');
        if (already) {
          console.log("👍 Los recordatorios ya estaban agendados. No se hará nada.");
          const existingNotifications = await Notifications.getAllScheduledNotificationsAsync();
          console.log(`🔎 Verificación: Existen ${existingNotifications.length} notificaciones en el sistema.`);
          console.log("========================================");
          return;
        }

        console.log("⏰ Agendando recordatorios por primera vez...");
        await scheduleDailyReminders();
        console.log("✅ Función scheduleDailyReminders() ejecutada. Verificando ahora...");

        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        
        console.log("--- RESULTADO DE LA VERIFICACIÓN ---");
        if (scheduled.length > 0) {
          console.log(`🎉 ¡ÉXITO! Se encontraron ${scheduled.length} notificaciones agendadas:`);
          console.log(JSON.stringify(scheduled, null, 2));
        } else {
          console.error("❌ ¡FALLO! El array de notificaciones agendadas está VACÍO.");
          console.error("Esto significa que scheduleDailyReminders() no agendó nada.");
        }
        console.log("------------------------------------");

        await AsyncStorage.setItem('reminders_scheduled', 'true');
        console.log("✅ Flag 'reminders_scheduled' guardado en AsyncStorage.");

      } catch (error) {
        console.error("🔥 ¡ERROR CATASTRÓFICO DURANTE EL PROCESO! 🔥", error);
      }
      
      console.log("========================================");
    })();
  }, []);

  // 3. Hook para la animación del logo
  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 4000,
        easing: Easing.linear,
      }),
      -1, // -1 = infinito
    );
  }, []);

  const animatedLogoStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateY: `${rotation.value}deg` },
    ],
  }));


  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        entering={FadeInDown.delay(200)}
        style={[styles.logoContainer, animatedLogoStyle]}
      >
        <Image source={logo} style={styles.logo} />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(400)} style={styles.contentContainer}>
        <Text style={styles.title}>Bienvenido a Vitalika</Text>
        <Text style={styles.subtitle}>Activa tu vitalidad</Text>

        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, styles.login]}
            onPress={() => router.push('/login')}
          >
            <Text style={[styles.buttonText, styles.loginText]}>Iniciar sesión</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.register]}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.buttonText}>Registrarse</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  logo: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 4,
    borderColor: '#4771b7',
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 48,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Regular',
    color: '#d46294',
    textAlign: 'center',
    marginBottom: 32,
  },
  buttonContainer: {
    gap: 16,
  },
  button: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  login: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#d46294',
  },
  register: {
    backgroundColor: '#66ca95',
  },
  buttonText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: '#ffffff',
  },
  loginText: {
    color: '#d46294',
  },
});