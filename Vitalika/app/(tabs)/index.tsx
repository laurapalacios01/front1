import {
  View,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
  Text,
  Pressable,
  Platform,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect, useRef } from 'react';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Lock, CircleCheck as CheckCircle2, RefreshCw } from 'lucide-react-native';
import { ActivityButton } from '@/components/map/ActivityButton';
import { ActivityTooltip } from '@/components/map/ActivityTooltip';
import { StatsBar } from '@/components/map/StatsBar';
import { getCategoryColor, getDifficultyColor } from '@/utils/colors';
import { useActivityProgress } from '@/hooks/useActivityProgress';
import { useSnackStreak } from '@/hooks/useSnackStreaks';
import { API_URL } from '@/config';
import { MoodSurveyModal } from '../../components/activity/PollModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useVits } from '@/src/context/VitsContext';

const { width, height } = Dimensions.get('window');

const CIRCLE_SIZE = Math.min(width * 0.22, 90);
const STAGE_HEIGHT = height * 1.2;
const HEADER_HEIGHT = Platform.OS === 'web' ? 120 : 140;

export default function MapScreen() {
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const { vits, refreshVits } = useVits();
  const { snackStreak } = useSnackStreak();
  const { progress, loading } = useActivityProgress();
  const scrollRef = useRef<ScrollView>(null);
  const [showMoodSurvey, setShowMoodSurvey] = useState(false);


  const getActivityStatus = (activity: any) => {
    if (activity.completed) return 'completed';
    if (activity.visibility) return 'active';
    return 'locked';
  };

  useEffect(() => {
    const checkDailyMood = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`${API_URL}/daily-mood/status`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data.submitted === false) {
          setShowMoodSurvey(true);
        }
      } catch (error) {
        console.error('Error checking daily mood:', error);
      }
    };
  
    checkDailyMood();
  }, []);
  
  
  useEffect(() => {
    if (!loading && progress.activities.length > 0 && scrollRef.current) {
      const activeActivity = progress.activities.find(
        (a) => getActivityStatus(a) === 'active'
      );
      if (activeActivity) {
        const offsetY = (activeActivity.position?.y || 0) - HEADER_HEIGHT - 40; 
        scrollRef.current.scrollTo({
          y: offsetY > 0 ? offsetY : 0,
          animated: true,
        });
      }
    }
  }, [loading, progress, HEADER_HEIGHT]);  

  const maxActivityY = Math.max(...progress.activities.map(a => a.position?.y || 0));
  const mapHeight = maxActivityY + 400;

  const renderPaths = (activities: any[]) => {
    return activities.slice(0, -1).map((activity, index) => {
      const nextActivity = activities[index + 1];

      if (!activity.position || !nextActivity?.position) return null;

      const activityStatus = getActivityStatus(activity);
      const color = activityStatus === 'locked' ? '#e5e5e5' : '#66ca95';

      const startX = activity.position.x + CIRCLE_SIZE / 2;
      const startY = activity.position.y + CIRCLE_SIZE / 2;
      const endX = nextActivity.position.x + CIRCLE_SIZE / 2;
      const endY = nextActivity.position.y + CIRCLE_SIZE / 2;

      const midY = (startY + endY) / 2;
      const controlX = (startX + endX) / 2;
      const controlY = midY;

      return (
        <Path
          key={`path-${index}`}
          d={`M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`}
          stroke={color}
          strokeWidth={width * 0.008}
          strokeDasharray={activityStatus === 'locked' ? '5,5' : '0'}
          fill="none"
        />
      );
    });
  };

  return (

    <TouchableWithoutFeedback onPress={() => setSelectedActivity(null)}>
      <View style={styles.container}>
        <LinearGradient
          colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
          style={StyleSheet.absoluteFill}
        />
  
        <StatsBar 
          vits={vits} 
          streak={snackStreak || 0} 
        />

        {showMoodSurvey && (
          <MoodSurveyModal
            visible={showMoodSurvey}
            onSubmit={async (mood) => {
              try {
                const token = await AsyncStorage.getItem('token');
                const response = await fetch(`${API_URL}/daily-mood/`, {
                  method: 'POST',
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    user_mood: mood,
                  }),
                });
                const result = await response.json();
                setShowMoodSurvey(false);
              } catch (error) {
                console.error('❌ Error enviando daily mood:', error);
              }
            }}
            onClose={() => setShowMoodSurvey(false)}
          />
        )}

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4771b7" />
            <Text style={styles.loadingText}>Cargando actividades...</Text>
          </View>
        ) : (
  
        <ScrollView
          ref={scrollRef}
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, {minHeight: mapHeight}]}
        >
  
          <View style={styles.mapContainer}>
            <Svg style={StyleSheet.absoluteFill} height={mapHeight}>
              {renderPaths(progress.activities)}
            </Svg>

            {progress.activities.map((activity, index) => {
              const activityStatus = getActivityStatus(activity);
              const colorSet = getCategoryColor(activity.category, activityStatus, index);
              const isActive = activityStatus === 'active';
              const isCompleted = activityStatus === 'completed';


              return (
                <Animated.View
                  key={activity.progress_id}
                  entering={FadeInDown}
                  style={[
                    styles.activityContainer,
                    {
                      position: 'absolute',
                      left: activity.position?.x || 100,
                      top: activity.position?.y || 100,
                      zIndex: selectedActivity === activity.progress_id ? 2 : 1,
                    },
                  ]}
                >
                  {isCompleted && (
                    <View style={styles.completedBadge}>
                      <CheckCircle2 size={24} color="#66ca95" fill="#66ca95" />
                    </View>
                  )}
                  <ActivityButton
                    activity={{ ...activity, index }}
                    isActive={isActive}
                    colorSet={colorSet}
                    onPress={() => {
                      setSelectedActivity(
                        selectedActivity === activity.progress_id ? null : activity.progress_id
                      );
                    }}
                  />
                  {selectedActivity === activity.progress_id && (
                    <ActivityTooltip
                      activity={{ ...activity }}
                      getDifficultyColor={getDifficultyColor}
                    />
                  )}
                  </Animated.View>
                );
              })}
            </View>
        </ScrollView>)}
      </View>
    </TouchableWithoutFeedback>
  );
}  

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  stageContainer: {
    marginBottom: 32,
    marginTop: 120,
  },
  stageHeader: {
    position: 'absolute',
    margin: 24,
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  stageTitle: {
    position: 'absolute',
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
  },
  completedBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 2,
    zIndex: 2,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: '#ffffff', 
    paddingTop: 50, 
    paddingHorizontal: 16,
    paddingBottom: 16,
    elevation: 10, // para Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  scrollContainer: {
    flex: 1,
    marginTop: HEADER_HEIGHT,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  mapContainer: {
    minHeight: STAGE_HEIGHT,
    position: 'relative',
    paddingHorizontal: 20,
  },
  activityContainer: {
    alignItems: 'center',
  },
  activityButton: {
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  activeButton: {
    elevation: 12,
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    fontFamily: 'Poppins-SemiBold',
  },
});
