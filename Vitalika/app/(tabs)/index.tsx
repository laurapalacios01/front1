import {
  View,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Lock } from 'lucide-react-native';
import { stages, calculatePositions } from '@/data/stages';
import { ActivityButton } from '@/components/map/ActivityButton';
import { ActivityTooltip } from '@/components/map/ActivityTooltip';
import { StatsBar } from '@/components/map/StatsBar';
import { InstructionsModal } from '@/components/map/InstructionsModal';
import { getCategoryColor, getDifficultyColor } from '@/utils/colors';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = 90;
const STAGE_HEIGHT = 800;

const positions = calculatePositions();

export default function MapScreen() {
  const [selectedActivity, setSelectedActivity] = useState<number | null>(null);
  const [vits, setVits] = useState(150);
  const [streak, setStreak] = useState(7);

  const renderPaths = (activities: typeof stages[0]['activities']) => {
    return activities.slice(0, -1).map((activity, index) => {
      const nextActivity = activities[index + 1];
      const color = activity.status === 'active' ? '#66ca95' : '#e5e5e5';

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
          strokeDasharray={activity.status === 'locked' ? '5,5' : '0'}
          fill="none"
        />
      );
    });
  };

  return (
    <TouchableWithoutFeedback onPress={() => setSelectedActivity(null)}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
          style={StyleSheet.absoluteFill}
        />
        
        <StatsBar vits={vits} streak={streak} />
        <InstructionsModal />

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
                const colorSet = getCategoryColor(activity.category, activity.status);
                const isActive = activity.status === 'active';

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
                    <ActivityButton
                      activity={activity}
                      isActive={isActive}
                      colorSet={colorSet}
                      onPress={() => {
                        if (stage.status !== 'locked') {
                          setSelectedActivity(
                            selectedActivity === activity.id ? null : activity.id
                          );
                        }
                      }}
                    />

                    {selectedActivity === activity.id && (
                      <ActivityTooltip
                        activity={activity}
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
});
