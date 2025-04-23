import { View, Text, StyleSheet, Modal, Pressable, ScrollView, Platform } from 'react-native';
import { TriangleAlert as AlertTriangle } from 'lucide-react-native';
import { useState } from 'react';

interface ChangeActivityModalProps {
  visible: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

const reasons = [
  {
    id: 'difficulty',
    text: 'Es muy difícil para mí',
  },
  {
    id: 'physical',
    text: 'Mi capacidad física no me lo permite',
  },
  {
    id: 'boring',
    text: 'No me resulta interesante',
  },
  {
    id: 'time',
    text: 'No tengo suficiente tiempo ahora',
  },
  {
    id: 'energy',
    text: 'No tengo la energía necesaria',
  },
];

export function ChangeActivityModal({ visible, onConfirm, onClose }: ChangeActivityModalProps) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.iconContainer}>
              <AlertTriangle size={48} color="#ff9500" />
            </View>

            <Text style={styles.title}>¿Por qué quieres cambiar?</Text>
            <Text style={styles.subtitle}>
              Selecciona el motivo por el que deseas cambiar de actividad
            </Text>

            <View style={styles.reasonsContainer}>
              {reasons.map((reason) => (
                <Pressable
                  key={reason.id}
                  style={[
                    styles.reasonButton,
                    selectedReason === reason.id && styles.reasonButtonSelected,
                  ]}
                  onPress={() => setSelectedReason(reason.id)}
                >
                  <Text style={[
                    styles.reasonText,
                    selectedReason === reason.id && styles.reasonTextSelected,
                  ]}>
                    {reason.text}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.buttonContainer}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setSelectedReason(null);
                  onClose();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.button,
                  styles.confirmButton,
                  !selectedReason && styles.buttonDisabled,
                ]}
                onPress={() => {
                  if (selectedReason) {
                    onConfirm(selectedReason);
                    setSelectedReason(null);
                  }
                }}
                disabled={!selectedReason}
              >
                <Text style={[
                  styles.confirmButtonText,
                  !selectedReason && styles.buttonTextDisabled,
                ]}>
                  Cambiar
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
  },
  scrollContent: {
    padding: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
  },
  reasonsContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  reasonButton: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  reasonButtonSelected: {
    backgroundColor: '#ff9500',
    borderColor: '#e58500',
  },
  reasonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
    textAlign: 'center',
  },
  reasonTextSelected: {
    color: '#ffffff',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  confirmButton: {
    backgroundColor: '#ff9500',
  },
  buttonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  confirmButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  buttonTextDisabled: {
    color: '#999999',
  },
});
