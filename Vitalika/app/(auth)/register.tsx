import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, Platform, Alert } from 'react-native';
import { useState, useMemo } from 'react';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../config';
import { CHILE_REGIONES } from '../../data/chile';
import type { Country, CountryCode } from 'react-native-country-picker-modal';


export default function Register() {
  // Usa require dinámico: esto solo se ejecuta si NO estamos en web
  const CountryPicker: React.ComponentType<{
    withFilter?: boolean;
    withFlag?: boolean;
    withAlphaFilter?: boolean;
    filterProps?: { placeholder?: string; autoFocus?: boolean };
    withCountryNameButton?: boolean
    countryCode: CountryCode;
    onSelect: (c: Country) => void;
  }> = Platform.OS !== 'web'
    ? require('react-native-country-picker-modal').default
    : // fallback web: componente vacío
      () => null;


// Reemplazamos city por region:
  const [country, setCountry] = useState<Country | null>(
    Platform.OS !== 'web'
      ? ({ cca2: 'CL', name: 'Chile' } as any)
      : null
  );
  // Nombre puro, string, siempre “Chile” al inicio
  const [countryName, setCountryName] = useState<string>('Chile');
  const [region, setRegion]   = useState('');
  const router = useRouter();
  const [gender, setGender] = useState<'Femenino' | 'Masculino' | 'Otro' | ''>('');
  const PASSWORD_MIN_LENGTH = 8;
  const [dob, setDob] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [livingWith, setLivingWith] = useState('');
  const [activityFreq, setActivityFreq] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  //const [city, setCity] = useState('');
  const [comuna, setComuna] = useState('');
  const [phone, setPhone] = useState('');
  const [medications, setMedications] = useState('');
  const [physicalPain, setPhysicalPain] = useState('');
  const [physicalActivity, setPhysicalActivity] = useState('');
  const strengthPercent = useMemo(
  () =>
    Math.min(password.length, PASSWORD_MIN_LENGTH) /
    PASSWORD_MIN_LENGTH *
    100,
  [password]
);


  const enfermedadesDisponibles = [
    'Hipertensión arterial',
    'Diabetes',
    'Osteoartritis (dolor o rigidez frecuente en las articulaciones)',
    'Enfermedad isquémica del corazón (angina de pecho, infarto previo)',
    'Osteoporosis (debilidad en los huesos diagnosticada)',
    'Enfermedad Pulmonar Obstructiva Crónica (EPOC) o enfisema/bronquitis crónica',
    'Cataratas diagnosticadas',
    'Enfermedad renal crónica',
    'Cáncer (de cualquier tipo)',
    'Otro',
  ];

  const [enfermedadesSeleccionadas, setEnfermedadesSeleccionadas] = useState<string[]>([]);

  const toggleEnfermedad = (nombre: string) => {
    setEnfermedadesSeleccionadas((prev) =>
      prev.includes(nombre)
        ? prev.filter((e) => e !== nombre)
        : [...prev, nombre]
    );
  };

  const [cancer, setCancer] = useState('');
  const [otraEnfermedad, setOtraEnfermedad] = useState('');

  let enfermedadesFinales = [...enfermedadesSeleccionadas];

  if (enfermedadesFinales.includes('Cáncer (de cualquier tipo)') && cancer.trim() !== '') {
    enfermedadesFinales = enfermedadesFinales.filter((e) => e !== 'Cáncer (de cualquier tipo)');
    enfermedadesFinales.push(`Cáncer: ${cancer.trim()}`);
  }
  
  if (enfermedadesFinales.includes('Otro') && otraEnfermedad.trim() !== '') {
    enfermedadesFinales = enfermedadesFinales.filter((e) => e !== 'Otro');
    enfermedadesFinales.push(otraEnfermedad.trim());
  }

  const handleRegister = async () => {

    if (!name || !email || !password || !confirmPassword) {
      alert('Por favor completa todos los campos obligatorios.');
      return;
    }
    
    if (!email.includes('@')) {
      alert('Por favor ingresa un correo válido.');
      return;
    }
    
    if (password.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    if (!gender) {
      alert('Por favor selecciona tu género.');
      return;
    }

    try {
      const registerResponse = await fetch(`${API_URL}/users/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          birthdate: dob.toISOString().split('T')[0],
          gender,   
          email,
          phone,
          country: countryName,   
          city: country?.cca2 === 'CL' ? region : '',
          comuna: country?.cca2 === 'CL' ? comuna : '',
          lives_with: livingWith,
          app_usage_freq: activityFreq,
          password,
          medications,
          physical_activity: physicalActivity,
          activity_freq: activityFreq,
          disease: enfermedadesFinales.join(', '),
          physical_pain: physicalPain,
        }),
      });

      const registerData = await registerResponse.json();
      //console.log('Registro response:', registerData);

      if (!registerResponse.ok) {
        // extraemos el detail (puede ser string o un objeto)
        const detail = registerData.detail ?? JSON.stringify(registerData);

        // mostramos un diálogo nativo al usuario
        Alert.alert(
          'Error al registrarte',
          typeof detail === 'string'
            ? detail
            : JSON.stringify(detail, null, 2),
          [{ text: 'OK' }]
        );
        return;
      }
      

      // reg exitoso -> incicio sesión para obtener token

      const loginResponse = await fetch(`${API_URL}/login/access-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          username: email,
          password: password,
        }).toString(),
      });

      const loginData = await loginResponse.json();
      //console.log('Login response:', loginData);

      if (loginResponse.ok && loginData.access_token) {
        await AsyncStorage.setItem('token', loginData.access_token);
        //console.log('No hay progreso, creando nuevo snack...');
        
        //console.log('Token:', loginData.access_token);
      
        // crear progreso inicial
        const createRes = await fetch(`${API_URL}/snack-progress/newsnack`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${loginData.access_token}`,
          },
        });
    
        if (!createRes.ok) {
          const errText = await createRes.text();
          throw new Error(`Error creando progreso inicial: ${errText}`);
        }

        router.push('/preferences');
      } else {
        alert('Error al iniciar sesión automáticamente. Intenta hacerlo manualmente.');
      }

    } catch (err: any) {
      console.error('Network error:', err);
      Alert.alert('Error de conexión', err.message ?? 'No se pudo conectar al servidor.');
    }
  };


  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />    

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <ArrowLeft size={24} color="#4771b7" />
      </Pressable>

      <Animated.View entering={FadeInDown.delay(200)} style={styles.content}>
        <Text style={styles.title}>Crear cuenta</Text>
        <Text style={styles.subtitle}>Únete a la comunidad Vitalika</Text>

        <View style={styles.form}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información Personal</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Tu nombre"
                placeholderTextColor="#999"
                autoCapitalize="words"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Fecha de nacimiento</Text>
              <Pressable onPress={() => setShowDatePicker(true)}>
                <View style={styles.input}>
                  <Text style={styles.inputText}>{dob.toLocaleDateString()}</Text>
                </View>
              </Pressable>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={dob}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) setDob(selectedDate);
                }}
              />
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Género</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={gender}
                onValueChange={setGender}
                style={styles.picker}
              >
                <Picker.Item label="Selecciona género" value="" />
                <Picker.Item label="Femenino" value="Femenino" />
                <Picker.Item label="Masculino" value="Masculino" />
                <Picker.Item label="Otro" value="Otro" />
              </Picker>
            </View>
          </View>


          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cuenta</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Correo electrónico</Text>
              <TextInput
                style={styles.input}
                placeholder="tu@email.com"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={styles.passwordStrengthContainer}>
              <View
                style={[
                  styles.passwordStrengthBar,
                  {
                    width: `${strengthPercent}%`,
                    backgroundColor:
                      strengthPercent >= 100 ? '#66ca95' : '#d46294',
                  },
                ]}
              />
            </View>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Crea una contraseña segura"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <Pressable
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </Pressable>
                </View>
                {password.length < PASSWORD_MIN_LENGTH && (
                  <Text style={styles.passwordHint}>
                    {password.length}/{PASSWORD_MIN_LENGTH} caracteres
                  </Text>
                )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirma tu contraseña"
                  placeholderTextColor="#999"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <Pressable
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </Pressable>
                </View>
                {confirmPassword.length > 0 && password !== confirmPassword && (
                  <Text style={styles.errorText}>Las contraseñas no coinciden</Text>
                )}
              </View>
            </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información de Contacto</Text>
            <View style={styles.inputContainer}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>País</Text>
                {Platform.OS !== 'web' ? (
                  <CountryPicker
                    withFilter
                    withAlphaFilter                  
                      filterProps={{                     
                        placeholder: 'Buscar país…',
                        autoFocus: true,
                    }}
                    withFlag
                    withCountryNameButton     
                    countryCode={country?.cca2 ?? 'CL'}
                    onSelect={(c) => {
                      setCountry(c);
                      setCountryName(
                        typeof c.name === 'string'
                          ? c.name
                          : (c.name.common as string) 
                      );
                      setRegion('');
                      setComuna('');
                    }}
                  />
                ) : (
                  // **Fallback Web**: usuario puede teclear el país
                  <TextInput
                    style={styles.input}
                    placeholder="Ej: Chile"
                    value={countryName}
                    onChangeText={(text) => {
                      // creamos un Country muy básico sólo con nombre
                      setCountryName(text);
                      setCountry({ name: text, cca2: undefined } as any);
                    }}
                  />
                )}
              </View>

              {/* Sólo si el país es Chile (cca2 === 'CL') mostramos Región + Comuna */}
              {country?.cca2 === 'CL' && (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Región</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={region}
                        onValueChange={setRegion}
                        style={styles.picker}
                      >
                        <Picker.Item label="Selecciona región" value="" />
                        {CHILE_REGIONES.map((r) => (
                          <Picker.Item key={r.region} label={r.region} value={r.region} />
                        ))}
                      </Picker>
                    </View>
                  </View>

                  {region !== '' && (
                    <View style={styles.inputContainer}>
                      <Text style={styles.label}>Comuna</Text>
                      <View style={styles.pickerContainer}>
                        <Picker
                          selectedValue={comuna}
                          onValueChange={setComuna}
                          style={styles.picker}
                        >
                          <Picker.Item label="Selecciona comuna" value="" />
                          {CHILE_REGIONES
                            .find((r) => r.region === region)!
                            .comunas.map((c) => (
                              <Picker.Item key={c} label={c} value={c} />
                            ))}
                        </Picker>
                      </View>
                    </View>
                  )}
                </>
              )}

            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Celular</Text>
              <TextInput
                style={styles.input}
                placeholder="Tu número de celular"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información Adicional</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>¿Con quién vives?</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={livingWith}
                  onValueChange={setLivingWith}
                  style={styles.picker}
                >
                  <Picker.Item label="Selecciona una opción" value="" />
                  <Picker.Item label="Solo/a" value="solo" />
                  <Picker.Item label="Familia" value="familia" />
                  <Picker.Item label="Pareja" value="pareja" />
                  <Picker.Item label="Roommates" value="roommates" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputContainer}>
            <Text style={styles.label}>¿Tienes alguna enfermedad? Selecciona las que apliquen:</Text>

            {enfermedadesDisponibles.map((enf) => (
              <Pressable
                key={enf}
                style={styles.checkboxItem}
                onPress={() => toggleEnfermedad(enf)}
              >
                <View
                  style={[
                    styles.checkbox,
                    enfermedadesSeleccionadas.includes(enf) && styles.checkboxChecked,
                  ]}
                />
                <Text style={styles.checkboxLabel}>{enf}</Text>
              </Pressable>
            ))}

            {enfermedadesSeleccionadas.includes('Cáncer (de cualquier tipo)') && (
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="¿Qué tipo de cáncer?"
                placeholderTextColor="#999"
                value={cancer}
                onChangeText={setCancer}
              />
            )}

            {enfermedadesSeleccionadas.includes('Otro') && (
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Especifica otra enfermedad"
                placeholderTextColor="#999"
                value={otraEnfermedad}
                onChangeText={setOtraEnfermedad}
              />
            )}
          </View>



            <View style={styles.inputContainer}>
              <Text style={styles.label}>Medicamentos</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Lista los medicamentos que tomas"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
                value={medications}
                onChangeText={setMedications}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Dolencias o molestias</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe tus dolencias o molestias"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
                value={physicalPain}
                onChangeText={setPhysicalPain}
              />
            </View>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actividad Física</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>¿Qué actividad física practicas?</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Yoga, Running, Gimnasio"
                placeholderTextColor="#999"
                value={physicalActivity}
                onChangeText={setPhysicalActivity}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Frecuencia de actividad</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={activityFreq}
                  onValueChange={setActivityFreq}
                  style={styles.picker}
                >
                  <Picker.Item label="Selecciona una frecuencia" value="" />
                  <Picker.Item label="Diario" value="diario" />
                  <Picker.Item label="3-4 veces por semana" value="3-4" />
                  <Picker.Item label="1-2 veces por semana" value="1-2" />
                  <Picker.Item label="Ocasionalmente" value="ocasional" />
                  <Picker.Item label="Nunca" value="nunca" />
                </Picker>
              </View>
            </View>
          </View>

          <Text style={styles.terms}>
            Al registrarte, aceptas nuestros{' '}
            <Text style={styles.termsLink}>Términos y Condiciones</Text>
          </Text>

          <Pressable style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Continuar</Text>
          </Pressable>

        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    padding: 24,
    paddingTop: 80,
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 24,
    zIndex: 10,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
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
  section: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#4771b7',
    marginBottom: 8,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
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
  inputText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#333333',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
  },
  eyeIcon: {
    padding: 16,
  },
  pickerContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  terms: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
    marginTop: 16,
  },
  termsLink: {
    color: '#4771b7',
    fontFamily: 'Poppins-SemiBold',
  },
  button: {
    backgroundColor: '#66ca95',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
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
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 4,
    marginRight: 10,
  },
  
  checkboxChecked: {
    backgroundColor: '#66ca95',
    borderColor: '#66ca95',
  },
  
  checkboxLabel: {
    fontSize: 15,
    color: '#333',
    fontFamily: 'Poppins-Regular',
  },  
  passwordStrengthContainer: {
  height: 4,
  backgroundColor: '#e0e0e0',
  borderRadius: 2,
  overflow: 'hidden',
  marginBottom: 8,
},
passwordStrengthBar: {
  height: '100%',
},
passwordHint: {
  fontSize: 12,
  color: '#666',
  marginBottom: 12,
},
errorText: {
  fontSize: 12,
  color: '#d46294',
  marginTop: 4,
},
});