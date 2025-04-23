import { View, Text, StyleSheet, Modal, TouchableWithoutFeedback, Pressable, Platform } from 'react-native';
import { X } from 'lucide-react-native';

interface InstructionsModalProps {
  visible: boolean;
  onClose: () => void;
  isFirstTime?: boolean;
}

export function InstructionsModal({ visible, onClose, isFirstTime = false }: InstructionsModalProps) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalContentWrapper}>
              <View style={[
                styles.modalContent,
                Platform.OS === 'android' && styles.modalContentAndroid
              ]}>
                <Pressable
                  style={styles.closeButton}
                  onPress={onClose}
                  hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                >
                  <X size={24} color="#666666" />
                </Pressable>

                <Text style={styles.title}>¡Bienvenido a tu Viaje!</Text>

                <View style={styles.instructionContainer}>
                  <Text style={styles.instructionTitle}>Cómo Jugar:</Text>
                  <Text style={styles.instruction}>1. Comienza desde abajo y avanza hacia arriba</Text>
                  <Text style={styles.instruction}>2. Completa actividades para desbloquear nuevos niveles</Text>
                  <Text style={styles.instruction}>3. Mantén tu racha diaria para ganar más vits</Text>
                  <Text style={styles.instruction}>4. Desbloquea todas las etapas para completar tu viaje</Text>
                </View>

                <Pressable
                  style={styles.button}
                  onPress={onClose}
                  android_ripple={{ color: 'rgba(255, 255, 255, 0.2)' }}
                >
                  <Text style={styles.buttonText}>¡Entendido!</Text>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  modalContentWrapper: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    elevation: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  modalContentAndroid: {
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 8,
    zIndex: 2,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    textAlign: 'center',
    marginTop: 32,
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
