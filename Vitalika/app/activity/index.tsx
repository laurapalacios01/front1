import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CircleCheck as CheckCircle2, RefreshCcw } from 'lucide-react-native';
import { FeedbackModal } from '../../components/activity/FeedbackModal';
import { ChangeActivityModal } from '../../components/activity/ChangeActivityModal';
import { VitsReward } from '@/components/VitsReward';
import { useActivityProgress } from '@/hooks/useActivityProgress';
import { useVits } from '@/hooks/useVits';
import { stages } from '@/data/stages';

const alternativeActivities = {
  nature: [
    {
      id: 'nature-1',
      title: 'Caminata en el Parque',
      description: 'Da un paseo tranquilo por el parque más cercano, observando la naturaleza y respirando aire fresco.',
      image: 'https://images.pexels.com/photos/1174687/pexels-photo-1174687.jpeg',
    },
    {
      id: 'nature-2',
      title: 'Jardinería Consciente',
      description: 'Dedica tiempo a cuidar plantas, conectando con la tierra y la naturaleza desde casa.',
      image: 'https://images.pexels.com/photos/4503751/pexels-photo-4503751.jpeg',
    },
  ],
  self: [
    {
      id: 'self-1',
      title: 'Diario Reflexivo',
      description: 'Escribe tus pensamientos y sentimientos en un diario, practicando la auto-observación.',
      image: 'https://images.pexels.com/photos/6357/coffee-desk-notes-workspace.jpg',
    },
    {
      id: 'self-2',
      title: 'Respiración Consciente',
      description: 'Practica ejercicios de respiración simples para conectar con tu cuerpo y mente.',
      image: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg',
    },
  ],
  others: [
    {
      id: 'others-1',
      title: 'Carta de Gratitud',
      description: 'Escribe una carta expresando gratitud hacia alguien importante en tu vida.',
      image: 'https://images.pexels.com/photos/1059383/pexels-photo-1059383.jpeg',
    },
    {
      id: 'others-2',
      title: 'Llamada Significativa',
      description: 'Conecta con un ser querido a través de una conversación profunda y significativa.',
      image: 'https://images.pexels.com/photos/7709086/pexels-photo-7709086.jpeg',
    },
  ],
};

export default function ActivityScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [activityCompleted, setActivityCompleted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showChangeActivity, setShowChangeActivity] = useState(false);
  const [currentActivity, setCurrentActivity] = useState<any>(null);
  const { completeActivity } = useActivityProgress();
  const { addVits } = useVits();
  const [showReward, setShowReward] = useState(false);

  const activityId = Number(id);
  const originalActivity = stages[0].activities.find(a => a.id === activityId);
  const nextActivity = stages[0].activities.find(a => a.id === activityId + 1);

  useEffect(() => {
    if (originalActivity) {
      setCurrentActivity({
        ...originalActivity,
        image: 'https://images.pexels.com/photos/3094230/pexels-photo-3094230.jpeg',
      });
    }
  }, [originalActivity]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setActivityCompleted(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleComplete = () => {
    setShowFeedback(true);
  };

  const handleFeedbackSubmit = async () => {
    setShowFeedback(false);
    setShowReward(true);
    addVits(50);
    
    // Wait for the reward animation to complete before navigating
    setTimeout(async () => {
      if (nextActivity) {
        await completeActivity(activityId, nextActivity.id);
      }
      router.replace('/(tabs)');
    }, 2000); // Match this with the animation duration in VitsReward
  };

  const handleChangeActivity = () => {
    setShowChangeActivity(true);
  };

  const handleActivityChange = (reason: string) => {
    if (originalActivity) {
      const alternatives = alternativeActivities[originalActivity.category as keyof typeof alternativeActivities];
      if (alternatives) {
        const randomIndex = Math.floor(Math.random() * alternatives.length);
        const newActivity = alternatives[randomIndex];
        setCurrentActivity({
          ...originalActivity,
          title: newActivity.title,
          description: newActivity.description,
          image: newActivity.image,
        });
      }
    }
    setShowChangeActivity(false);
  };

  const handleRewardComplete = () => {
    setShowReward(false);
  };

  if (!currentActivity) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{currentActivity.title}</Text>
      </View>

      <View style={styles.imageContainer}>
        <Image
          source={{ uri: currentActivity.image }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.description}>
          {currentActivity.description}
        </Text>

        <View style={styles.buttonContainer}>
          <Pressable
            style={[
              styles.button,
              styles.completeButton,
              !activityCompleted && styles.buttonDisabled,
            ]}
            onPress={handleComplete}
            disabled={!activityCompleted}
          >
            <CheckCircle2 size={24} color={activityCompleted ? '#ffffff' : '#999999'} />
            <Text style={[
              styles.completeButtonText,
              !activityCompleted && styles.buttonTextDisabled,
            ]}>
              Completar
            </Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.changeButton]}
            onPress={handleChangeActivity}
          >
            <RefreshCcw size={24} color="#ff4444" />
            <Text style={styles.changeButtonText}>Cambiar Actividad</Text>
          </Pressable>
        </View>
      </View>

      {showReward && (
        <VitsReward amount={50} onComplete={handleRewardComplete} />
      )}

      <FeedbackModal
        visible={showFeedback}
        onSubmit={handleFeedbackSubmit}
        onClose={() => setShowFeedback(false)}
      />

      <ChangeActivityModal
        visible={showChangeActivity}
        onClose={() => setShowChangeActivity(false)}
        onConfirm={handleActivityChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  changeButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#ff4444',
  },
  completeButton: {
    backgroundColor: '#66ca95',
  },
  buttonDisabled: {
    backgroundColor: '#e0e0e0',
    borderWidth: 0,
  },
  changeButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ff4444',
  },
  completeButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  buttonTextDisabled: {
    color: '#999999',
  },
});
