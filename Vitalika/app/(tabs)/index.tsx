import {
  View,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
  Text,
  Pressable,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect, useRef } from 'react';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Lock, CircleCheck as CheckCircle2, RefreshCw } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculatePositions } from '@/data/stages';
import { ActivityButton } from '@/components/map/ActivityButton';
import { ActivityTooltip } from '@/components/map/ActivityTooltip';
import { StatsBar } from '@/components/map/StatsBar';
import { getCategoryColor, getDifficultyColor } from '@/utils/colors';
import { useActivityProgress } from '@/hooks/useActivityProgress';
import { useVits } from '@/hooks/useVits';
import { VitsReward } from '@/components/VitsReward';
import { useRouter } from 'expo-router';
import { useSnackStreak } from '@/hooks/useSnackStreaks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
//const CIRCLE_SIZE = 90;
//const STAGE_HEIGHT = 800;

const CIRCLE_SIZE = Math.min(width * 0.22, 90);
const STAGE_HEIGHT = height * 1.2;
const HEADER_HEIGHT = Platform.OS === 'web' ? 120 : 140;

const positions = calculatePositions();

export default function MapScreen() {
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const { vits, isAnimating } = useVits();
  const { snackStreak } = useSnackStreak();
  const { progress, loading, resetProgress } = useActivityProgress();
  const scrollRef = useRef<ScrollView>(null);
  const [headerHeight, setHeaderHeight] = useState(0);



  const getActivityStatus = (activity: any) => {
    if (activity.completed) return 'completed';
    if (activity.visibility) return 'active';
    return 'locked';
  };
  
  useEffect(() => {
    if (!loading && progress.activities.length > 0 && scrollRef.current) {
      const activeActivity = progress.activities.find(
        (a) => getActivityStatus(a) === 'active'
      );
      if (activeActivity) {
        const offsetY = (activeActivity.position?.y || 0) - HEADER_HEIGHT - 40; // pequeño margen visual
        scrollRef.current.scrollTo({
          y: offsetY > 0 ? offsetY : 0,
          animated: true,
        });
      }
    }
  }, [loading, progress, HEADER_HEIGHT]);  
  

  const renderPaths = (activities: any[]) => {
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
          strokeWidth={width * 0.008}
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
      <View style={{ flex: 1}}>

        <LinearGradient
          colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
          style={StyleSheet.absoluteFill}
        />
  
        <StatsBar 
          vits={vits} 
          streak={snackStreak || 0} 
        />
        <View style={styles.stageContainer}>
        </View>
  
        <ScrollView
          ref={scrollRef}
          style={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {isAnimating && (
            <VitsReward amount={50} onComplete={() => {}} />
          )}
  
          <View style={styles.stageContainer}>
            <View style={styles.mapContainer}>
              <Svg style={StyleSheet.absoluteFill} height={STAGE_HEIGHT}>
                {renderPaths(progress.activities)}
              </Svg>
  
              {progress.activities.map((activity) => {
                const activityStatus = getActivityStatus(activity);
                const colorSet = getCategoryColor(activity.category, activityStatus);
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
                      activity={{ ...activity }}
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
          </View>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
}  

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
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
  
});
