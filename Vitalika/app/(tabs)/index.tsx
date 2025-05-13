import {
  View,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
  Text,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect } from 'react';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Lock, CircleCheck as CheckCircle2, RefreshCw } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { stages, calculatePositions } from '@/data/stages';
import { ActivityButton } from '@/components/map/ActivityButton';
import { ActivityTooltip } from '@/components/map/ActivityTooltip';
import { StatsBar } from '@/components/map/StatsBar';
import { InstructionsModal } from '@/components/map/InstructionsModal';
import { getCategoryColor, getDifficultyColor } from '@/utils/colors';
import { useActivityProgress } from '@/hooks/useActivityProgress';
import { useVits } from '@/hooks/useVits';
import { VitsReward } from '@/components/VitsReward';
import { useRouter } from 'expo-router';



const { width } = Dimensions.get('window');
const CIRCLE_SIZE = 90;
const STAGE_HEIGHT = 800;

const positions = calculatePositions();

export default function MapScreen() {
  const [selectedActivity, setSelectedActivity] = useState<number | null>(null);
  const { vits, isAnimating } = useVits();
  const [streak, setStreak] = useState(7);
  const { progress, loading, resetProgress } = useActivityProgress();
  const [showInstructions, setShowInstructions] = useState(false);
  const [showFirstTimeInstructions, setShowFirstTimeInstructions] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkFirstTime();
  }, []);

  const checkFirstTime = async () => {
    try {
      const hasSeenInstructions = await AsyncStorage.getItem('hasSeenInstructions');
      if (!hasSeenInstructions) {
        setShowFirstTimeInstructions(true);
      }
    } catch (error) {
      console.error('Error checking first time status:', error);
    }
  };

  const handleFirstTimeClose = async () => {
    try {
      await AsyncStorage.setItem('hasSeenInstructions', 'true');
      setShowFirstTimeInstructions(false);
    } catch (error) {
      console.error('Error saving instructions status:', error);
    }
  };

  const getActivityStatus = (activity: any) => {
    if (progress.completedActivities.includes(activity.id)) {
      return 'completed';
    }
    if (activity.id === progress.currentActivityId) {
      return 'active';
    }
    return 'locked';
  };

  const renderPaths = (activities: typeof stages[0]['activities']) => {
    return activities.slice(0, -1).map((activity, index) => {
      const nextActivity = activities[index + 1];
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
          strokeWidth="3"
          strokeDasharray={activityStatus === 'locked' ? '5,5' : '0'}
          fill="none"
        />
      );
    });
  };

  if (loading) {
    return null;
  }

  return (
    <TouchableWithoutFeedback onPress={() => setSelectedActivity(null)}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
          style={StyleSheet.absoluteFill}
        />
        
        <StatsBar 
          vits={vits} 
          streak={streak} 
          onHelpPress={() => setShowInstructions(false)} 
          onLogoutPress={async () => {
            try {
              await AsyncStorage.removeItem('token'); 
              router.replace('/(auth)');
            } catch (error) {
              console.error('Error al cerrar sesión:', error);
              alert('No se pudo cerrar sesión. Inténtalo nuevamente.');
            }
          }}
        />


        <Pressable 
          style={styles.resetButton}
          onPress={resetProgress}
        >
          <RefreshCw size={20} color="#ffffff" />
          <Text style={styles.resetButtonText}>Reiniciar Progreso</Text>
        </Pressable>

        {isAnimating && (
          <VitsReward amount={50} onComplete={() => {}} />
        )}

        {stages.map((stage) => (
          <View key={stage.id} style={styles.stageContainer}>
            <View style={[
              styles.stageHeader,
              { backgroundColor: stage.color }
            ]}>
              <Text style={styles.stageTitle}>Etapa {stage.id}: {stage.name}</Text>
              {stage.status === 'locked' && (
                <Lock size={24} color="#ffffff" />
              )}
            </View>

            <View style={styles.mapContainer}>
              <Svg style={StyleSheet.absoluteFill} height={STAGE_HEIGHT + 400}>
                {renderPaths(stage.activities)}
              </Svg>

              {stage.activities.map((activity) => {
                const activityStatus = getActivityStatus(activity);
                const colorSet = getCategoryColor(activity.category, activityStatus);
                const isActive = activityStatus === 'active';
                const isCompleted = activityStatus === 'completed';

                return (
                  <Animated.View
                    key={activity.id}
                    entering={FadeInDown.delay(activity.id * 200)}
                    style={[
                      styles.activityContainer,
                      {
                        position: 'absolute',
                        left: activity.position.x,
                        top: activity.position.y,
                        zIndex: selectedActivity === activity.id ? 2 : 1,
                      },
                    ]}
                  >
                    {isCompleted && (
                      <View style={styles.completedBadge}>
                        <CheckCircle2 size={24} color="#66ca95" fill="#66ca95" />
                      </View>
                    )}
                    <ActivityButton
                      activity={{
                        ...activity,
                        status: activityStatus,
                      }}
                      isActive={isActive}
                      colorSet={colorSet}
                      onPress={() => {
                        if (stage.status !== 'locked' && activityStatus !== 'locked') {
                          setSelectedActivity(
                            selectedActivity === activity.id ? null : activity.id
                          );
                        }
                      }}
                    />

                    {selectedActivity === activity.id && (
                      <ActivityTooltip
                        activity={{
                          ...activity,
                          status: activityStatus,
                        }}
                        getDifficultyColor={getDifficultyColor}
                      />
                    )}
                  </Animated.View>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  resetButton: {
    position: 'absolute',
    top: 120,
    right: 24,
    backgroundColor: '#ff4444',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    gap: 8,
    zIndex: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  resetButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  stageContainer: {
    marginBottom: 32,
    marginTop: 120,
  },
  stageHeader: {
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
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
  },
  mapContainer: {
    minHeight: STAGE_HEIGHT + 300,
    paddingBottom: 200,
    position: 'relative',
  },
  activityContainer: {
    alignItems: 'center',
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
});
