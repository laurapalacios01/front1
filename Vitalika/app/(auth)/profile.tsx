import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ArrowLeft } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Modal } from 'react-native';


export default function EditProfile() {
    const router = useRouter();
    const [dob, setDob] = useState(new Date('1950-01-01'));
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');


    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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
                    defaultValue="María Pérez"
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
                
                <Text style={styles.sectionTitle}>Cuenta</Text>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Correo"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    defaultValue="maria@ejemplo.com"
                    autoCapitalize="none"
                />
                </View>

            </View>

            <View style={styles.section}>

                <View style={styles.inputContainer}>
                <Text style={styles.label}>País y ciudad</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Chile, Santiago"
                    placeholderTextColor="#999"
                    defaultValue="Chile, Santiago"
                />
                </View>
            </View>

            <Pressable onPress={() => setShowPasswordModal(true)}>
                <Text style={styles.linkText}>Cambiar contraseña</Text>
            </Pressable>

            <Pressable style={styles.button} onPress={() => alert('Perfil actualizado')}>
                <Text style={styles.buttonText}>Guardar cambios</Text>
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
                    onPress={() => {
                        alert('Contraseña actualizada');
                        setShowPasswordModal(false);
                    }}
                    >
                    <Text style={styles.buttonText}>Guardar</Text>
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
    modalTitle: {
        fontSize: 20,
        fontFamily: 'Poppins-SemiBold',
        color: '#d46294',
        marginBottom: 8,
    },
    linkText: {
        fontSize: 14,
        fontFamily: 'Poppins-SemiBold',
        color: '#4771b7',
        textAlign: 'center',
        marginTop: 16,
        textDecorationLine: 'underline',
    },
});
