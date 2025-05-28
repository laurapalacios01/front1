import { View, Text, Pressable, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import logo from '../../assets/images/logo.png';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AuthHome() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        router.replace('/(tabs)');
      }
    };
    checkAuth();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View entering={FadeInDown.delay(200)} style={styles.logoContainer}>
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