import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import Slider from '@react-native-community/slider';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface MoodSurveyModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (mood: number, energy: number) => void;
}

export function MoodSurveyModal({ visible, onClose, onSubmit }: MoodSurveyModalProps) {
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);

  const handleSubmit = () => {
    //console.log({ mood, energy });
    onSubmit(mood, energy);
    onClose(); 
  };

  const getEnergyWidth = (energy: number) => {
    const scale = [0.05, 0.25, 0.5, 0.75, 1];
    return 75 * scale[energy - 1];
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>¿Cómo te sientes hoy?</Text>

          <Text style={styles.label}>Estado de ánimo</Text>
          <View style={styles.centeredContainer}>
            <Svg height="120" width="120">
              <Circle cx="60" cy="60" r="55" stroke="#aaa" strokeWidth="4" fill="#fff" />
              <Circle cx="45" cy="50" r="6" fill="#333" />
              <Circle cx="75" cy="50" r="6" fill="#333" />
              <Path
                d={`M40,75 Q60,${75 + (mood - 3) * 10} 80,75`}
                stroke="#333"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </Svg>
            <Slider
              style={styles.slider}
              minimumValue={1}
              maximumValue={5}
              step={1}
              value={mood}
              onValueChange={setMood}
              minimumTrackTintColor="#d46294"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#d46294"
            />
          </View>

          {/* Energía */}
          <Text style={styles.label}>Nivel de energía</Text>
          <View style={styles.centeredContainer}>
            <Svg height="60" width="90">
              <Rect x="0" y="10" width="75" height="40" stroke="#666" strokeWidth="2" fill="none" rx="6" />
              <Rect x="75" y="22" width="10" height="16" fill="#666" rx="3" />
              <Rect
                x="0"
                y="10"
                width={getEnergyWidth(energy)}
                height="40"
                fill="#66ca95"
              />
            </Svg>
            <Slider
              style={styles.slider}
              minimumValue={1}
              maximumValue={5}
              step={1}
              value={energy}
              onValueChange={setEnergy}
              minimumTrackTintColor="#66ca95"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#66ca95"
            />
          </View>

          <View style={styles.buttonContainer}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>

            <Pressable style={[styles.button, styles.submitButton]} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Enviar</Text>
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
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    textAlign: 'center',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
    marginBottom: 12,
    marginLeft: 8,
  },
  centeredContainer: {
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  slider: {
    width: '90%',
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
});
