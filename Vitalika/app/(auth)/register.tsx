import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { ArrowLeft } from 'lucide-react-native';

export default function Register() {
  const router = useRouter();
  const [dob, setDob] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [livingWith, setLivingWith] = useState('');
  const [activity, setActivity] = useState('');
  const [activityFreq, setActivityFreq] = useState('');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <ArrowLeft size={24} color="#4771b7" />
      </Pressable>

      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.subtitle}>Únete a la comunidad Vitalika</Text>

      <View style={styles.form}>
        {/** Nombre */}
        <TextInput style={styles.input} placeholder="Nombre completo" />

        {/** Fecha de nacimiento */}
        <Pressable onPress={() => setShowDatePicker(true)} style={styles.input}>
          <Text>{dob.toLocaleDateString()}</Text>
        </Pressable>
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

        {/** País y ciudad */}
        <TextInput style={styles.input} placeholder="País y ciudad" />

        {/** Correo */}
        <TextInput style={styles.input} placeholder="Correo electrónico" keyboardType="email-address" autoCapitalize="none" />

        {/** Celular */}
        <TextInput style={styles.input} placeholder="Celular" keyboardType="phone-pad" />

        {/** Con quién vive (picker simple) */}
        <View style={styles.pickerContainer}>
          <Picker selectedValue={livingWith} onValueChange={setLivingWith}>
            <Picker.Item label="¿Con quién vives?" value="" />
            <Picker.Item label="Solo/a" value="solo" />
            <Picker.Item label="Familia" value="familia" />
            <Picker.Item label="Pareja" value="pareja" />
            <Picker.Item label="Roommates" value="roommates" />
          </Picker>
        </View>

        {/** Enfermedades */}
        <TextInput style={styles.input} placeholder="Enfermedades (separadas por coma)" multiline />

        {/** Medicamentos */}
        <TextInput style={styles.input} placeholder="Medicamentos que tomas" multiline />

        {/** Dolencias, molestias o lesiones */}
        <TextInput style={styles.input} placeholder="Dolencias o molestias" multiline />

        {/** Actividad física que practica */}
        <TextInput style={styles.input} placeholder="¿Qué actividad física practicas?" />

        {/** Frecuencia actividad física */}
        <View style={styles.pickerContainer}>
          <Picker selectedValue={activityFreq} onValueChange={setActivityFreq}>
            <Picker.Item label="Frecuencia de actividad física" value="" />
            <Picker.Item label="Diario" value="diario" />
            <Picker.Item label="3-4 veces por semana" value="3-4" />
            <Picker.Item label="1-2 veces por semana" value="1-2" />
            <Picker.Item label="Ocasionalmente" value="ocasional" />
            <Picker.Item label="Nunca" value="nunca" />
          </Picker>
        </View>

        <Pressable style={styles.button} onPress={() => router.push('/preferences')}>
          <Text style={styles.buttonText}>Crear cuenta</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 80,
    backgroundColor: '#fff',
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#d46294',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  pickerContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: '#66ca95',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
