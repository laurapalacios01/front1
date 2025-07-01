import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { Play, Lock, Target, CheckCircle2, Medal } from 'lucide-react-native';
import { Leaf, Flower, MessageCircle } from 'lucide-react-native';

const CIRCLE_SIZE = 90;

interface ActivityButtonProps {
  activity: any;
  isActive: boolean;
  colorSet: { main: string; border: string };
  onPress: () => void;
  iconName?: string;
}

export function ActivityButton({ activity, isActive, colorSet, onPress }: ActivityButtonProps) {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` }
    ],
  }));

  const renderIcon = () => {
    if (activity.visibility === true && activity.completed === true) {
      const icons = [Leaf, MessageCircle, Flower];
      const Icon = icons[activity.index % icons.length];
      return <Icon size={40} color={activity.visibility === !true ? '#b7b7b7' : '#ffffff'} />;
    }

    if (activity.visibility === true && activity.completed === false) {
      return <Play size={40} color={activity.visibility === !true ? '#b7b7b7' : '#ffffff'} />;
    }
    
    if (activity.completed === false || !activity.icon) {
      return <Lock size={40} color="#b7b7b7" />;
    }

    const IconComponent = activity.icon;
    return <IconComponent size={40} color={activity.completed === false ? '#b7b7b7' : '#ffffff'} />;
  };

  return (
    <>
      {isActive && (
        <View style={styles.activeIndicator}>
          <View style={[
            styles.activeRing,
            { borderColor: colorSet.main }
          ]} />
        </View>
      )}
      
      <Pressable
        onPressIn={() => {
          if (activity.visibility === false) return; 
          scale.value = withSpring(0.9, { 
            mass: 0.5,
            damping: 12,
            stiffness: 100 
          });
          rotation.value = withSequence(
            withTiming(-5, { duration: 50 }),
            withTiming(5, { duration: 100 }),
            withTiming(0, { duration: 50 })
          );
        }}
        onPressOut={() => {
          if (activity.visibility === false) return; 
          scale.value = withSpring(1, {
            mass: 0.5,
            damping: 12,
            stiffness: 100
          });
        }}
        onPress={onPress}
      >
        <Animated.View
          style={[
            styles.activityButton,
            activity.category === 'final' && styles.finalActivity,
            {
              backgroundColor: colorSet.main,
              borderColor: colorSet.border,
            },
            animatedStyle,
          ]}
        >
          {renderIcon()}
        </Animated.View>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  activeIndicator: {
    position: 'absolute',
    width: CIRCLE_SIZE + 16,
    height: CIRCLE_SIZE + 16,
    borderRadius: (CIRCLE_SIZE + 16) / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeRing: {
    width: CIRCLE_SIZE + 16,
    height: CIRCLE_SIZE + 16,
    borderRadius: (CIRCLE_SIZE + 16) / 2,
    borderWidth: 3,
    borderColor: '#66ca95',
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  activityButton: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  finalActivity: {
    borderRadius: CIRCLE_SIZE / 4,
  },
});