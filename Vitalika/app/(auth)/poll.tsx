import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Slider from '@react-native-community/slider';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function MoodSurvey({ onComplete }: { onComplete: () => void }) {
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);

  const mouthPath = (level: number) => {
    const delta = (level - 3) * 10; // más expresiva
    return `M30,60 Q50,${60 - delta} 70,60`;
  };

  const getEnergyWidth = (energy: number) => {
    const scale = [0.05, 0.25, 0.5, 0.75, 1];
    return 75 * scale[energy - 1];
  };
  

  const handleSubmit = () => {
    console.log({ mood, energy });
    onComplete();
  };

  return (
    <Animated.View entering={FadeInDown.delay(200)} style={styles.container}>
      <Text style={styles.title}>¿Cómo te sientes hoy?</Text>

      {/* Estado de ánimo */}
      <Text style={styles.label}>Estado de ánimo</Text>
      <View style={styles.centeredContainer}>
        <Svg height="120" width="120">
          <Circle cx="60" cy="60" r="55" stroke="#aaa" strokeWidth="4" fill="#fff" />
          <Circle cx="45" cy="50" r="6" fill="#333" />
          <Circle cx="75" cy="50" r="6" fill="#333" />
          {/*<Path d={mouthPath(mood)} stroke="#333" strokeWidth="4" fill="none" />*/}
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

      {/* Nivel de energía */}
      <Text style={styles.label}>Nivel de energía</Text>
      <View style={styles.centeredContainer}>
      <Svg height="60" width="90">
        {/* Marco de batería (todo el ancho menos la punta) */}
        <Rect x="0" y="10" width="75" height="40" stroke="#666" strokeWidth="2" fill="none" rx="6" />

        {/* Punta lateral derecha */}
        <Rect x="75" y="22" width="10" height="16" fill="#666" rx="3" />

        {/* Relleno (de izquierda a derecha) */}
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

      <Pressable style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Continuar</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    padding: 24,
    paddingTop: 80,
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7', // azul corporativo
    textAlign: 'center',
    marginBottom: 32,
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
    marginBottom: 32,
  },
  slider: {
    width: '90%',
  },
  button: {
    backgroundColor: '#66ca95',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
    elevation: 2,
  },
  buttonText: {
    color: '#ffffff',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
  },
});

