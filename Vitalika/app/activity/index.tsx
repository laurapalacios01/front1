import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CircleCheck as CheckCircle2, RefreshCcw, Play, Pause } from 'lucide-react-native';
import { FeedbackModal } from '../../components/activity/FeedbackModal';
import { ChangeActivityModal } from '../../components/activity/ChangeActivityModal';
import { MoodSurveyModal } from '../../components/activity/PollModal';
import { VitsReward } from '@/components/VitsReward';
import { useActivityProgress } from '@/hooks/useActivityProgress';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { streakService } from '../../src/services/streakService';
import { API_URL } from '../../config';
import { useVits } from '@/src/context/VitsContext';
import { Video } from 'expo-av';

const getFileTypeCategoryFromFilename = (filename: string): 'image' | 'video' | 'audio' | 'unsupported' => {
  const lowerFilename = filename.toLowerCase();

  if (lowerFilename.endsWith('.jpg') || lowerFilename.endsWith('.jpeg') ||
      lowerFilename.endsWith('.png') || lowerFilename.endsWith('.gif') ||
      lowerFilename.endsWith('.webp') || lowerFilename.endsWith('.bmp') ||
      lowerFilename.endsWith('.tiff')) {
    return 'image';
  }

  if (lowerFilename.endsWith('.mp4') || lowerFilename.endsWith('.mov') ||
      lowerFilename.endsWith('.avi') || lowerFilename.endsWith('.wmv') ||
      lowerFilename.endsWith('.flv') || lowerFilename.endsWith('.webm')) {
    return 'video';
  }

  if (lowerFilename.endsWith('.mp3') || lowerFilename.endsWith('.wav') ||
      lowerFilename.endsWith('.aac') || lowerFilename.endsWith('.ogg')) {
    return 'audio';
  }

  return 'unsupported';
};

export default function ActivityScreen() {
  const router = useRouter();
  const { id, progress_id, name, description, area, duration, icon, last_one, ask_mood } = useLocalSearchParams();

  const [activityCompleted, setActivityCompleted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showChangeActivity, setShowChangeActivity] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const [showMoodModalBeforeFeedback, setShowMoodModalBeforeFeedback] = useState(false);
  const { refreshVits } = useVits();
  const { loadProgress } = useActivityProgress();

  const [mood, setMood] = useState<number | null>(null);
  const shouldAskMood = ask_mood?.toString().toLowerCase() === 'true';
  const [feedback, setFeedback] = useState<number | null>(null);
  const iconParam = Array.isArray(icon) ? icon[0] : icon;

  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | 'audio' | 'unsupported' | null>(null);
  const [loadingMedia, setLoadingMedia] = useState(true);

  const audioPlayerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  const [currentActivity, setCurrentActivity] = useState<any>({
    id,
    progress_id,
    title: name,
    description,
    area,
    duration,
    icon: iconParam,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setActivityCompleted(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (currentActivity.icon) {
      const category = getFileTypeCategoryFromFilename(currentActivity.icon);
      setFileType(category);
      fetchSignedUrl(currentActivity.icon);
    } else {
      setLoadingMedia(false);
    }
  }, [currentActivity.icon]);

  const fetchSignedUrl = async (filename: string) => {
    setLoadingMedia(true);
    try {
      const response = await fetch(
        `${API_URL}/utils/generate-s3-download-url?folder=snacks-assets&filename=${encodeURIComponent(filename)}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch signed URL: ${response.status}`);
      }

      const data = await response.json();
      setSignedUrl(data.url);
    } catch (error) {
      console.error('Error fetching signed URL:', error);
      Alert.alert('Error', 'No se pudo cargar el archivo multimedia.');
      setSignedUrl(null);
    } finally {
      setLoadingMedia(false);
    }
  };

  const handleComplete = () => {
    if (shouldAskMood) {
      setShowMoodModalBeforeFeedback(true);
    } else {
      setShowFeedback(true);
    }
  };

  const handleFeedbackSubmit = async (feedback: number) => {
    const token = await AsyncStorage.getItem('token');
    setShowFeedback(false);
    setShowReward(true);

    try {
      if (feedback !== null || mood !== null) {
        const resEval = await fetch(`${API_URL}/snack-progress/${progress_id}/evaluate`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            evaluation: feedback,
            user_mood: mood,
          }),
        });

        if (!resEval.ok) {
          console.error('Error al enviar evaluación:', resEval.status);
        }
      }

      if (last_one === 'true') {
        const resRecom = await fetch(`${API_URL}/snack-progress/recommendation/${progress_id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (resRecom.ok) {
          await loadProgress();
        } else {
          console.error("Error al generar nuevas actividades:", resRecom.status);
        }
      }

      const res = await fetch(`${API_URL}/snack-progress/${progress_id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      try {
        await streakService.createGetSnackStreak(id as string);
        await streakService.updateSnackStreak(id as string);
      } catch (streakError) {
        console.error("Error al actualizar snack streak:", streakError);
      }

      if (!res.ok) {
        console.error('Error al completar actividad:', res.status);
        return;
      }

      await refreshVits();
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
      const res = await fetch(`${API_URL}/snack-progress/${progress_id}/replace`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const progress = await res.json();
        const snackRes = await fetch(`${API_URL}/snacks/${progress.snack_id}`, {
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
            area: snack.area,
            duration: snack.duration,
            icon: snack.icon,
            completed: progress.completed,
            visibility: progress.visibility,
          });
          loadProgress();
          setSignedUrl(null);
        } else {
          console.error('Error al obtener la nueva actividad:', snackRes.status);
        }
        setShowChangeActivity(false);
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

  const handleAudioPlaybackStatusUpdate = (status) => {
    setIsPlaying(status.isPlaying);
    setIsAudioLoading(status.isBuffering);
  };

  const toggleAudioPlayPause = async () => {
    if (audioPlayerRef.current) {
      if (isPlaying) {
        await audioPlayerRef.current.pauseAsync();
      } else {
        await audioPlayerRef.current.playAsync();
      }
    }
  };

  const renderMedia = () => {
    if (loadingMedia) {
      return (
        <View style={styles.mediaLoadingContainer}>
          <ActivityIndicator size="large" color="#4771b7" />
          <Text style={styles.loadingText}>Cargando archivo...</Text>
        </View>
      );
    }

    if (!signedUrl) {
      return (
        <View style={styles.mediaPlaceholderContainer}>
          <Text style={styles.mediaPlaceholderText}>No hay archivo disponible o no se pudo cargar.</Text>
        </View>
      );
    }

    switch (fileType) {
      case 'image':
        return (
          <Image
            source={{ uri: signedUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={(e) => {
              console.error('Error loading image:', e.nativeEvent.error);
              Alert.alert('Error', 'No se pudo cargar la imagen.');
              setSignedUrl(null);
              setLoadingMedia(false);
            }}
          />
        );
      case 'video':
        return (
          <Video
            source={{ uri: signedUrl }}
            style={styles.videoPlayer}
            useNativeControls
            resizeMode="contain"
            isLooping
            shouldPlay
            onError={(e) => {
              console.error('Error loading video:', e.nativeEvent.error);
              Alert.alert('Error', 'No se pudo cargar el video.');
              setSignedUrl(null);
              setLoadingMedia(false);
            }}
          />
        );
      case 'audio':
        return (
          <View style={styles.customAudioPlayerContainer}>
            <Video
              ref={audioPlayerRef}
              source={{ uri: signedUrl }}
              style={{ width: 1, height: 1, position: 'absolute' }}
              useNativeControls={false}
              shouldPlay={false}
              onPlaybackStatusUpdate={handleAudioPlaybackStatusUpdate}
              onError={(e) => {
                console.error('Error loading audio:', e.nativeEvent.error);
                Alert.alert('Error', 'No se pudo cargar el audio.');
                setSignedUrl(null);
                setLoadingMedia(false);
                setIsAudioLoading(false);
                setIsPlaying(false);
              }}
            />

            {/* Eliminado el componente Text que mostraba el nombre del archivo */}

            <Pressable
              style={styles.playPauseButton}
              onPress={toggleAudioPlayPause}
              disabled={isAudioLoading}
            >
              {isAudioLoading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                isPlaying ? (
                  <Pause size={32} color="#ffffff" />
                ) : (
                  <Play size={32} color="#ffffff" />
                )
              )}
            </Pressable>

            </View>
        );
      default:
        return (
          <View style={styles.mediaPlaceholderContainer}>
            <Text style={styles.mediaPlaceholderText}>Tipo de archivo no compatible.</Text>
          </View>
        );
    }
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
        {renderMedia()}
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
        onSubmit={(mood) => {
          setMood(mood);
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  customAudioPlayerContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#4771b7',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  playPauseButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#66ca95',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  progressBarBackground: {
    width: '80%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    marginBottom: 10,
  },
  audioTimes: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#ffffff',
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
  mediaLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4771b7',
    fontFamily: 'Poppins-Regular',
  },
  mediaPlaceholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  mediaPlaceholderText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
    paddingHorizontal: 20,
  },
});