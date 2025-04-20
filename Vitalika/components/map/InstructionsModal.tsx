import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { X } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';

export function InstructionsModal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    checkFirstTime();
  }, []);

  const checkFirstTime = async () => {
    try {
      const hasSeenInstructions = await AsyncStorage.getItem('hasSeenInstructions');
      if (!hasSeenInstructions) {
        setVisible(true);
      }
    } catch (error) {
      console.error('Error checking first time status:', error);
    }
  };

  const handleClose = async () => {
    try {
      await AsyncStorage.setItem('hasSeenInstructions', 'true');
      setVisible(false);
    } catch (error) {
      console.error('Error saving first time status:', error);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Pressable style={styles.closeButton} onPress={handleClose}>
            <X size={24} color="#666666" />
          </Pressable>
          
          <Text style={styles.title}>¡Bienvenido a tu Viaje!</Text>
          
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionTitle}>Cómo Jugar:</Text>
            <Text style={styles.instruction}>1. Comienza desde arriba y avanza hacia abajo</Text>
            <Text style={styles.instruction}>2. Completa actividades para desbloquear nuevos niveles</Text>
            <Text style={styles.instruction}>3. Mantén tu racha diaria para ganar más vits</Text>
            <Text style={styles.instruction}>4. Desbloquea las etapas para in completando tu viaje</Text>
          </View>

          <Pressable style={styles.button} onPress={handleClose}>
            <Text style={styles.buttonText}>¡Entendido!</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    elevation: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    textAlign: 'center',
    marginBottom: 24,
  },
  instructionContainer: {
    marginBottom: 24,
  },
  instructionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
    marginBottom: 16,
  },
  instruction: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 12,
    lineHeight: 24,
  },
  button: {
    backgroundColor: '#66ca95',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
  },
});