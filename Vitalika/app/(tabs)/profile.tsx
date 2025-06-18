import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { LinearGradient } from 'expo-linear-gradient';
import { Alert } from 'react-native';
import { API_URL } from '../../config';
import { Picker } from '@react-native-picker/picker';


export default function EditProfile() {

    const router = useRouter();
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [country, setCountry] = useState('');
    const [city, setCity] = useState('');
    const [comuna, setComuna] = useState('');
    const [phone, setPhone] = useState('');
    const [disease, setDisease] = useState('');
    const [medications, setMedications] = useState('');
    const [physicalPain, setPhysicalPain] = useState('');
    const [physicalActivity, setPhysicalActivity] = useState('');
    const [activityFreq, setActivityFreq] = useState('');
    const [token, setToken] = useState<string>(''); 
    const [gender, setGender] = useState<'Femenino' | 'Masculino' | 'Otro' | ''>(''); 

    const [showDeleteModal, setShowDeleteModal] = useState(false);


    useEffect(() => {
        const getToken = async () => {
            const savedToken = await AsyncStorage.getItem('token'); 
            setToken(savedToken || '');  
            console.log('Token:', savedToken);
        };

        getToken();
    }, []);

    useEffect(() => {
        const fetchUserData = async () => {
            if (!token) return; // Si no hay token, no hacemos la solicitud

            try {
                const response = await fetch(`${API_URL}/users/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const data = await response.json();
                console.log('Usuario:', data);

                if (response.ok) {
                    setName(data.name || '');
                    setEmail(data.email || '');
                    setGender(data.gender || '');
                    setCity(data.city || '');
                    setCountry(data.country || '');
                    setComuna(data.comuna || '');
                    setPhone(data.phone || '');
                    setDisease(data.disease || '');
                    setMedications(data.medications || '');
                    setPhysicalPain(data.physical_pain || '');
                    setPhysicalActivity(data.physical_activity || '');
                    setActivityFreq(data.activity_freq || '');
                } else {
                    alert('Error al obtener los datos del usuario');
                }
            } catch (error) {
                console.error('Error al obtener perfil:', error);
                alert('No se pudo conectar al servidor');
            }
        };

        fetchUserData();
    }, [token]); // Dependemos del token para hacer la solicitud

    const handleSaveProfile = async () => {
            if (!email.includes('@')) {
            Alert.alert('Email inválido', 'El correo debe contener "@"');
            return;
            }
             // 1️⃣ Nombre no vacío
            if (!name.trim()) {
                Alert.alert('Campo obligatorio', 'Por favor ingresa tu nombre completo');
                return;
            }
            // 2️⃣ País no vacío
            if (!country.trim()) {
                Alert.alert('Campo obligatorio', 'Por favor ingresa tu país');
                return;
            }
            // 3️⃣ Celular no vacío
            if (!phone.trim()) {
                Alert.alert('Campo obligatorio', 'Por favor ingresa tu número de celular');
                return;
            }
        try {
            const response = await fetch(`${API_URL}/users/me`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name,
                    email,
                    gender,
                    country,
                    city,
                    comuna,
                    phone,
                    disease,
                    medications,
                    physical_pain: physicalPain,
                    physical_activity: physicalActivity,
                    activity_freq: activityFreq,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Perfil actualizado correctamente');
            } else {
                alert(data.detail || 'Error al actualizar perfil');
            }
        } catch (error) {
            console.error(error);
            alert('No se pudo conectar al servidor');
        }
    };

    const handleChangePassword = async () => {
        if (!oldPassword || !newPassword || !confirmNewPassword) {
            alert('Por favor completa todos los campos');
            return;
        }
        if (newPassword.length < 8 || newPassword.length > 40) {
            alert('La nueva contraseña debe tener entre 8 y 40 caracteres');
            return;
        }

        if (newPassword !== confirmNewPassword) {
            alert('Las nuevas contraseñas no coinciden');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/users/me/password`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    current_password: oldPassword,
                    new_password: newPassword,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Contraseña actualizada correctamente');
                setShowPasswordModal(false);
                setOldPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
            } else {
                alert(data.detail || 'Error al cambiar la contraseña');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('No se pudo conectar al servidor');
        }
    };

    const handleDeleteAccount = async () => {
        try {
        const response = await fetch(`${API_URL}/users/me`, {
            method: 'DELETE',
            headers: {
            Authorization: `Bearer ${token}`,
            },
        });
    
        if (response.ok) {
            await AsyncStorage.removeItem('token');
            alert('Tu cuenta ha sido eliminada.');
            router.replace('/(auth)'); 
        } else {
            const data = await response.json();
            alert(data.detail || 'Error al eliminar cuenta');
        }
        } catch (error) {
        console.error('Error:', error);
        alert('No se pudo conectar al servidor');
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
            <Text style={styles.title}>Editar perfil</Text>
            <Text style={styles.subtitle}>Actualiza tu información personal</Text>

            <View style={styles.form}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Datos personales</Text>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>Nombre completo</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Tu nombre"
                    placeholderTextColor="#999"
                    value={name}
                    onChangeText={setName}
                />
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
                
                <Text style={styles.sectionTitle}>Cuenta</Text>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Correo"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />
                </View>

            </View>

            <View style={styles.section}>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>País</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Chile"
                    placeholderTextColor="#999"
                    value={country}
                    onChangeText={setCountry}
                />
                </View>
            </View>

            <View style={styles.section}>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>Región</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Santiago"
                    placeholderTextColor="#999"
                    value={city}
                    onChangeText={setCity}
                />
                </View>
            </View>

            <View style={styles.section}>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>Comuna</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Las Condes"
                    placeholderTextColor="#999"
                    value={comuna}
                    onChangeText={setComuna}
                />
                </View>
            </View>

            <View style={styles.inputContainer}>
            <Text style={styles.label}>Celular</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej: +56912345678"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
            />
            </View>

            <View style={styles.inputContainer}>
            <Text style={styles.label}>Enfermedades</Text>
            <TextInput
                style={styles.input}
                placeholder="Lista tus enfermedades (separadas por coma)"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
                value={disease}
                onChangeText={setDisease}
            />
            </View>

            <View style={styles.inputContainer}>
            <Text style={styles.label}>Medicamentos</Text>
            <TextInput
                style={styles.input}
                placeholder="Lista tus medicamentos actuales"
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
                style={styles.input}
                placeholder="Ej: Dolor lumbar, migrañas..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
                value={physicalPain}
                onChangeText={setPhysicalPain}
            />
            </View>

            <View style={styles.inputContainer}>
            <Text style={styles.label}>Actividad física</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej: Yoga, trotar, gimnasio"
                placeholderTextColor="#999"
                value={physicalActivity}
                onChangeText={setPhysicalActivity}
            />
            </View>

            <View style={styles.inputContainer}>
            <Text style={styles.label}>Frecuencia de actividad</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej: 3 veces por semana"
                placeholderTextColor="#999"
                value={activityFreq}
                onChangeText={setActivityFreq}
            />
            </View>

            <Pressable onPress={() => setShowPasswordModal(true)}>
                <Text style={styles.linkText}>Cambiar contraseña</Text>
            </Pressable>

            <Pressable style={styles.button} onPress={handleSaveProfile}>
                <Text style={styles.buttonText}>Guardar cambios</Text>
            </Pressable>
            
            <Pressable
                style={[styles.button, styles.logoutButton]}
                onPress={async () => {
                    try {
                        await AsyncStorage.removeItem('token');
                        alert('Sesión cerrada exitosamente');
                        router.replace('/(auth)');
                    } catch (error) {
                        console.error('Error al cerrar sesión:', error);
                        alert('No se pudo cerrar sesión. Inténtalo nuevamente.');
                    }
                }}
            >
                <Text style={styles.buttonText}>Cerrar sesión</Text>
            </Pressable>


            <Pressable style={styles.deleteButton} onPress={() => setShowDeleteModal(true)}>
                <Text style={styles.buttonText}>Eliminar cuenta</Text>
            </Pressable>

            </View>
        </Animated.View>
        <Modal
            visible={showPasswordModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowPasswordModal(false)}
            >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Cambiar contraseña</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Contraseña actual"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={oldPassword}
                    onChangeText={setOldPassword}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Nueva contraseña"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Confirmar nueva contraseña"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={confirmNewPassword}
                    onChangeText={setConfirmNewPassword}
                />

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16, marginTop: 16 }}>
                    <Pressable
                    style={[styles.button, { backgroundColor: '#cccccc' }]}
                    onPress={() => setShowPasswordModal(false)}
                    >
                    <Text style={styles.buttonText}>Cancelar</Text>
                    </Pressable>
                    <Pressable
                        style={styles.button}
                        onPress={handleChangePassword}
                        >
                        <Text style={styles.buttonText}>Guardar</Text>
                    </Pressable>

                </View>
                </View>
            </View>
            </Modal>
            <Modal
                visible={showDeleteModal}
                animationType="fade"
                transparent
                onRequestClose={() => setShowDeleteModal(false)}
                >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                    <Text style={styles.modalTitle}>¿Estás seguro?</Text>
                    <Text style={styles.modalMessage}>
                        Esta acción eliminará tu cuenta de forma permanente. No podrás recuperarla.
                    </Text>

                    <View style={styles.modalButtons}>
                        <Pressable
                        style={[styles.modalButton, styles.modalCancel]}
                        onPress={() => setShowDeleteModal(false)}
                        >
                        <Text style={styles.modalButtonText}>Cancelar</Text>
                        </Pressable>

                        <Pressable
                        style={[styles.modalButton, styles.modalDelete]}
                        onPress={handleDeleteAccount}
                        >
                        <Text style={styles.modalButtonText}>Eliminar</Text>
                        </Pressable>
                    </View>
                    </View>
                </View>
                </Modal>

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
    button: {
        backgroundColor: '#66ca95',
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 0,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 16,
        width: '100%',
        maxWidth: 400,
        gap: 12,
    },
    modalBox: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },
    modalTitle: {
        fontSize: 20,
        fontFamily: 'Poppins-SemiBold',
        color: '#d46294',
        marginBottom: 8,
    },
    modalMessage: {
        fontSize: 15,
        fontFamily: 'Poppins-Regular',
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        marginHorizontal: 6,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    linkText: {
        fontSize: 14,
        fontFamily: 'Poppins-SemiBold',
        color: '#4771b7',
        textAlign: 'center',
        marginTop: 16,
        textDecorationLine: 'underline',
    },
    modalCancel: {
        backgroundColor: '#ccc',
    },
      
    modalDelete: {
        backgroundColor: '#f28b82',
    },
    modalButtonText: {
        color: '#fff',
        fontFamily: 'Poppins-SemiBold',
        fontSize: 15,
    },
    deleteButton: {
        backgroundColor: '#f28b82', 
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 0,
        marginBottom: 32,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },      
    logoutButton: {
        backgroundColor: '#f4b400',
        marginTop: 0,
        marginBottom: 0,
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
    
});
