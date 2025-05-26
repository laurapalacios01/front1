import { View, Text, StyleSheet, Modal, Pressable } from 'react-native';
import { useState } from 'react';
import { Star } from 'lucide-react-native';

const feedbackOptions = [
  {
    id: 1,
    text: 'Fue fácil y me gustó',
    rating: 5,
  },
  {
    id: 2,
    text: 'Fue un poco difícil pero lo logré',
    rating: 3,
  },
  {
    id: 3,
    text: 'Lo hice, pero me pareció muy difícil',
    rating: 1,
  },
];

interface FeedbackModalProps {
  visible: boolean;
  onSubmit: (ratingId: number) => void;
  onClose: () => void;
}

export function FeedbackModal({ visible, onSubmit, onClose }: FeedbackModalProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>¿Cómo te pareció esta actividad?</Text>
          <Text style={styles.subtitle}>
            Tu opinión nos ayuda a mejorar las recomendaciones
          </Text>

          <View style={styles.optionsContainer}>
            {feedbackOptions.map((option) => (
              <Pressable
                key={option.id}
                style={[
                  styles.option,
                  selectedOption === option.id && styles.optionSelected,
                ]}
                onPress={() => setSelectedOption(option.id)}
              >
                <Text style={[
                  styles.optionText,
                  selectedOption === option.id && styles.optionTextSelected,
                ]}>
                  {option.text}
                </Text>
                <View style={styles.stars}>
                  {Array.from({ length: option.rating }).map((_, index) => (
                    <Star
                      key={index}
                      size={16}
                      color={selectedOption === option.id ? '#ffffff' : '#ffd700'}
                      fill={selectedOption === option.id ? '#ffffff' : '#ffd700'}
                    />
                  ))}
                </View>
              </Pressable>
            ))}
          </View>

          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>

            <Pressable
              style={[
                styles.button,
                styles.submitButton,
                !selectedOption && styles.buttonDisabled,
              ]}
              onPress={() => {
                if (selectedOption !== null) {
                  onSubmit(selectedOption); 
                }
              }}
              disabled={!selectedOption}
            >
              <Text style={[
                styles.submitButtonText,
                !selectedOption && styles.buttonTextDisabled,
              ]}>
                Enviar
              </Text>
            </Pressable>
          </View>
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
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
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
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    backgroundColor: '#66ca95',
    borderColor: '#56ba85',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
    marginRight: 16,
  },
  optionTextSelected: {
    color: '#ffffff',
  },
  stars: {
    flexDirection: 'row',
    gap: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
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
  submitButton: {
    backgroundColor: '#66ca95',
  },
  buttonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  submitButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  buttonTextDisabled: {
    color: '#999999',
  },
});