import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CircleCheck as CheckCircle2, RefreshCcw } from 'lucide-react-native';
import { FeedbackModal } from '../../components/activity/FeedbackModal';
import { ChangeActivityModal } from '../../components/activity/ChangeActivityModal';
import { MoodSurveyModal } from '../../components/activity/PollModal';
import { VitsReward } from '@/components/VitsReward';
import { useActivityProgress } from '@/hooks/useActivityProgress';
import { useVits } from '@/hooks/useVits';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const { id, progress_id, name, description, area, duration, icon, last_one } = useLocalSearchParams();

  const [activityCompleted, setActivityCompleted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showChangeActivity, setShowChangeActivity] = useState(false);
  const { addVits } = useVits();
  const [showReward, setShowReward] = useState(false);
  const [showMoodModalBeforeFeedback, setShowMoodModalBeforeFeedback] = useState(false);

  const { loadProgress } = useActivityProgress();

  const [energy, setEnergy] = useState<number | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<number | null>(null);

  
  const [currentActivity, setCurrentActivity] = useState<any>({
    id,
    progress_id,
    title: name,
    description,
    area,
    duration,
    icon,
    image: 'https://images.pexels.com/photos/3094230/pexels-photo-3094230.jpeg',
  });
  

  useEffect(() => {
    const timer = setTimeout(() => {
      setActivityCompleted(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleComplete = () => {
    setShowMoodModalBeforeFeedback(true);
  };

  const handlePreFeedbackMoodSubmit = () => {
    setShowMoodModalBeforeFeedback(false);
    setShowFeedback(true);
  };
  

  const handleFeedbackSubmit = async (feedback: number) => {
    const token = await AsyncStorage.getItem('token');
    console.log("token", token);

    setShowFeedback(false);
    setShowReward(true);
    //addVits(50);
  
    // Espera animación y vuelve al tab
    try {
      console.log("feedback", feedback, "energy", energy, "mood", mood);
      if (feedback !== null || energy !== null || mood !== null) {
        const resEval = await fetch(`https://vitalika.duckdns.org/api/v1/snack-progress/${progress_id}/evaluate`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            evaluation: feedback,
            user_energy: energy,
            user_mood: mood,
          }),
        });
    
        if (!resEval.ok) {
          console.error('Error al enviar evaluación:', resEval.status);
        }
        console.log('Evaluación enviada con éxito:', resEval);
      }
      


      // ACA revisar si hay que crear más actividades
      if (last_one === 'true') {

        console.log("Última actividad completada. Generando nuevas...");
      
        const resRecom = await fetch(`https://vitalika.duckdns.org/api/v1/snack-progress/recommendation/${progress_id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      
        if (resRecom.ok) {
          console.log("Nuevas actividades generadas con éxito.");
          await loadProgress()
        } else {
          console.error("Error al generar nuevas actividades:", resRecom.status);
        }
      }

      console.log("Completando actividad...", progress_id);
      const res = await fetch(`https://vitalika.duckdns.org/api/v1/snack-progress/${progress_id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log("Actividad completada:", res);

      if (!res.ok) {
        console.error('Error al completar actividad:', res.status);
        return;
      }
    } catch (error) {
      console.error('Error al completar actividad:', error);
    }

    setTimeout(() => {
      router.replace('/(tabs)');
    }, 2000);
  };

  const handleChangeActivity = () => {
    setShowChangeActivity(true);
  };

  const handleActivityChange = async () => {
    const token = await AsyncStorage.getItem('token');
    try {
      const res = await fetch(`https://vitalika.duckdns.org/api/v1/snack-progress/${progress_id}/replace`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      //console.log('Respuesta al cambiar actividad:', res);
  
      if (res.ok) {
        const progress = await res.json();
        //console.log('Nueva actividad:', progress);

        // hay que buscar la nueva actividad pq da lo asociado a progress nms!!
        const snackRes = await fetch(`https://vitalika.duckdns.org/api/v1/snacks/${progress.snack_id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (snackRes.ok) {
          const snack = await snackRes.json();

          setCurrentActivity({
            id: snack.id,
            progress_id: progress.id,
            title: progress.snack_name,
            description: snack.description,
            category: snack.area,
            duration: snack.duration,
            icon: 'https://images.pexels.com/photos/6357/coffee-desk-notes-workspace.jpg',
            completed: progress.completed,
            visibility: progress.visibility,
            //cambiar por imagen del snack
          });
        } else {
          console.error('Error al obtener la nueva actividad:', snackRes.status);
        }
        //setShowChangeActivity(false);
      } else {
        console.error('Error al cambiar actividad:', res.status);
      }
    } catch (err) {
      console.error('Error en cambio de actividad:', err);
    }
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
        onSubmit={(ratingId) => {
          setFeedback(ratingId);
          setShowFeedback(false);
          handleFeedbackSubmit(ratingId);
        }}
        onClose={() => setShowFeedback(false)}
      />

      <ChangeActivityModal
        visible={showChangeActivity}
        onClose={() => setShowChangeActivity(false)}
        onConfirm={handleActivityChange}
      />

      <MoodSurveyModal
        visible={showMoodModalBeforeFeedback}
        onSubmit={(mood, energy) => {
          setMood(mood);
          setEnergy(energy);
          setShowMoodModalBeforeFeedback(false);
          setShowFeedback(true);
        }}
        onClose={() => setShowMoodModalBeforeFeedback(false)}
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
