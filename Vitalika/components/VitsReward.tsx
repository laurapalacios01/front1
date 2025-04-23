import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  withSequence, 
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { CircleDollarSign } from 'lucide-react-native';
import { useEffect } from 'react';

interface VitsRewardProps {
  amount: number;
  onComplete: () => void;
}

export function VitsReward({ amount, onComplete }: VitsRewardProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { 
        translateY: withSequence(
          withSpring(-50),
          withTiming(0, { duration: 1000 }, () => {
            runOnJS(onComplete)();
          })
        )
      },
      {
        scale: withSequence(
          withSpring(1.2),
          withTiming(1, { duration: 1000 })
        )
      }
    ],
    opacity: withSequence(
      withSpring(1),
      withTiming(0, { duration: 1000 })
    ),
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <CircleDollarSign size={24} color="#d46294" />
      <Text style={styles.text}>+{amount}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    opacity: 0,
  },
  text: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
  },
});