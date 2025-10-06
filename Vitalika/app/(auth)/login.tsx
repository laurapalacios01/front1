import { View, Text, Pressable, StyleSheet, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { API_URL } from '../../config';
import DebugConfig from '../../components/DebugConfig';



export default function Login() {

  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {

    if (loading) return;

    if (!email || !password) {
      alert('Por favor ingresa tu correo y contraseña.');
      return;
    }
  
    if (!email.includes('@')) {
      alert('El correo ingresado no es válido.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login/access-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          username: email,
          password: password,
        }).toString(),
      });

      const data = await response.json();
      //console.log('Login response:', data);

      if (response.ok && data.access_token) {
        await AsyncStorage.setItem('token', data.access_token);
        router.replace('/(tabs)');
      } else {
        alert('Correo o contraseña incorrectos');
        setLoading(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Error al conectar con el servidor');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>

        <LinearGradient
            colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
            style={StyleSheet.absoluteFill}
        />

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <ArrowLeft size={24} color="#4771b7" />
      </Pressable>

      <Animated.View entering={FadeInDown.delay(200)} style={styles.content}>
        <DebugConfig />
        <Text style={styles.title}>¡Bienvenido de nuevo!</Text>
        <Text style={styles.subtitle}>Inicia sesión para continuar</Text>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              placeholder="tu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              style={styles.input}
              placeholder="Tu contraseña"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <Pressable style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
          </Pressable>

          <Pressable style={[styles.button, loading && styles.disabledButton]} onPress={handleLogin} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Ingresando...' : 'Iniciar sesión'}</Text>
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
  backButton: {
    position: 'absolute',
    top: 48,
    left: 24,
    zIndex: 10,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 120,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 32,
  },
  form: {
    gap: 32,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#4771b7',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    borderWidth: 1,
    borderColor: '#e0e0e0',
},
  forgotPassword: {
    alignSelf: 'flex-end',
  },
  forgotPasswordText: {
    color: '#d46294',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#66ca95',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonText: {
    color: '#ffffff',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  }, 
});
