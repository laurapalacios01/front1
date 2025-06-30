import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useState, useEffect } from 'react';
import { Flame, CircleDollarSign, Droplets, Coffee } from 'lucide-react-native';
import { useVits } from '@/hooks/useVits';
import { useSnackStreak } from '@/hooks/useSnackStreaks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { streakService, StreakProgress } from '../../src/services/streakService';

export default function ChallengesScreen() {
  const [challenges, setChallenges] = useState([
    {
      id: 1,
      title: 'Water Streak',
      description: 'Bebe 4 vasos de agua al día durante 5 días',
      duration: 5,
      reward: 500,
      progress: 2,
      type: 'streak',
      icon: Droplets,
      color: '#4771b7',
    },
  ]);
  
  const { vits, fetchTokenAndVits } = useVits();

  const [streak, setStreak] = useState<StreakProgress[]>([]);
  const [loadingStreak, setLoadingStreak] = useState(false);

  const [token, setToken] = useState<string>(''); 
  const { snackStreak } = useSnackStreak() || 0;

  const [alreadyCompletedToday, setAlreadyCompletedToday] = useState(false);
  const [submitting, setSubmitting] = useState(false);


  const fetchStreak = async () => {
    try {
      setLoadingStreak(true); 

      const progress = await streakService.ensureProgress();
      setStreak([progress]);

      setLoadingStreak(false);

      const currentStreak = progress.current_streak;
      let alreadyCompleted = false;
      
      if (currentStreak > 0) {
        const lastDate = new Date(progress.last_streak_date);
        const today = new Date();
      
        const sameDay =
          lastDate.getFullYear() === today.getFullYear() &&
          lastDate.getMonth() === today.getMonth() &&
          lastDate.getDate() === today.getDate();
      
        alreadyCompleted = sameDay;
      }
      
      setAlreadyCompletedToday(alreadyCompleted);

      //buscar el streak vigente
      const detail = await streakService.getStreakById(progress.streak_id);

      console.log('Streak vigente:', detail);

      setChallenges([
        {
          id: detail.id,
          title: detail.name,
          description: detail.description,
          duration: detail.duration_min,
          reward: detail.vits,
          progress: progress.current_streak,
          type: 'streak',
          icon: Droplets,
          color: '#66ca95',
        },
      ]);
    } catch (error) {
      console.error('Error al asegurar progreso del streak:', error);
    }
  };

  useEffect(() => {
    fetchStreak();
  }, []);
  
  const handleCompleteStreak = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const updated = await streakService.markStreakAsCompleted();
      
      const lastDate = updated.last_streak_date;
      const today = new Date().toISOString().split('T')[0];
      const updatedDay = new Date(lastDate).toISOString().split('T')[0];
      setAlreadyCompletedToday(true);

      const progress = await streakService.ensureProgress();
      setStreak([progress]);

      await fetchStreak();
      await fetchTokenAndVits();
  
    } catch (error) {
      console.error('Error al marcar el streak como completado:', error);
    }
  };
  

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ flexGrow: 1}}
    >
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.vitsContainer}>
        <View style={styles.vitsCounter}>
          <CircleDollarSign size={24} color="#d46294" />
          <Text style={styles.vitsText}>{vits}</Text>
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Retos Activos</Text>
        <Text style={styles.subtitle}>
          Completa retos diarios para ganar más vits
        </Text>
      </View>

      <View style={styles.streakContainer}>
        <View style={styles.streakHeader}>
          <Flame size={24} color="#ff9500" />
          <Text style={styles.streakTitle}>¡Mantén tu racha!</Text>
        </View>
        <View style={styles.streakInfo}>
          <Text style={styles.streakDays}>
          { snackStreak ? snackStreak.toString() : '0' }
          </Text>
          <Text style={styles.streakLabel}>
            {snackStreak === 1 ? 'día' : 'días'}
          </Text>
        </View>
        <View style={styles.streakProgress}>
        {snackStreak !== null && (
          <View style={styles.streakDots}>
            {[...Array(7)].map((_, index) => (
              <View
                key={index}
                style={[
                  styles.streakDot,
                  index < snackStreak && styles.streakDotCompleted,
                  index === snackStreak && styles.streakDotCurrent,
                ]}
              />
            ))}
          </View>
        )}
          <Text style={styles.streakMessage}>
            Llevas {snackStreak} {snackStreak === 1 ? 'día' : 'días'} completando actividades!
          </Text>
        </View>
      </View>

      <View style={styles.challengesList}>
        {challenges.map((challenge, index) => (
          <Animated.View
            key={challenge.id}
            entering={FadeInDown.delay(index * 200)}
            style={styles.challengeCard}
          >
            <View style={styles.challengeHeader}>
              <challenge.icon size={24} color={challenge.color} />
              <Text style={[styles.challengeType, { color: challenge.color }]}>
                Racha
              </Text>
            </View>

            <Text style={styles.challengeTitle}>{challenge.title}</Text>
            <Text style={styles.challengeDescription}>
              {challenge.description}
            </Text>

            <View style={styles.challengeMetadata}>
              <View style={styles.metadataItem}>
                <Flame size={16} color="#ff9500" />
                <Text style={styles.metadataText}>
                  {challenge.progress}/{challenge.duration} días
                </Text>
              </View>
              <View style={styles.metadataItem}>
                <CircleDollarSign size={16} color="#d46294" />
                <Text style={styles.rewardText}>
                  {challenge.reward} vits
                </Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width: `${(challenge.progress / challenge.duration) * 100}%`,
                    backgroundColor: challenge.color,
                  },
                ]}
              />
            </View>

            <Pressable
              style={[
                styles.actionButton,
                alreadyCompletedToday
                ? styles.disabledButton
                : { backgroundColor: challenge.color },
                (alreadyCompletedToday || submitting || loadingStreak) && { opacity: 0.5 },
              ]}
              disabled={alreadyCompletedToday || submitting}
              onPress={() => {
                handleCompleteStreak();
              }}
            >
              <Text
                style={[
                  styles.actionButtonText,
                  alreadyCompletedToday && styles.textDisabled,
                ]}
              >
                {loadingStreak
                  ? 'Cargando...'
                  : alreadyCompletedToday
                  ? '¡Ya completado hoy!'
                  : 'Completé el reto!'}
              </Text>

            </Pressable>
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  vitsContainer: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
  },
  vitsCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#d46294',
    gap: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  vitsText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
  },
  header: {
    padding: 24,
    paddingTop: 120,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  streakContainer: {
    margin: 24,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  streakTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#ff9500',
  },
  streakInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  streakDays: {
    fontSize: 48,
    fontFamily: 'Poppins-Bold',
    color: '#ff9500',
  },
  streakLabel: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  streakProgress: {
    alignItems: 'center',
  },
  streakDots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  streakDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
  },
  streakDotCompleted: {
    backgroundColor: '#ff9500',
  },
  streakDotCurrent: {
    borderWidth: 2,
    borderColor: '#ff9500',
    backgroundColor: '#ffffff',
  },
  streakMessage: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  challengesList: {
    padding: 24,
    gap: 24,
  },
  challengeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  challengeType: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  challengeTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 8,
  },
  challengeDescription: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  challengeMetadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metadataText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  rewardText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#d46294',
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  actionButton: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  disabledButton: {
    backgroundColor: '#e0e0e0',
  },
  textDisabled: {
    color: '#999999',
  },
});
