import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ActivityProgress {
  completedActivities: number[];
  currentActivityId: number;
}

const PROGRESS_KEY = '@activity_progress';

export function useActivityProgress() {
  const [progress, setProgress] = useState<ActivityProgress>({
    completedActivities: [],
    currentActivityId: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const savedProgress = await AsyncStorage.getItem(PROGRESS_KEY);
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async (newProgress: ActivityProgress) => {
    try {
      await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(newProgress));
      setProgress(newProgress);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const resetProgress = async () => {
    try {
      await AsyncStorage.removeItem(PROGRESS_KEY);
      setProgress({
        completedActivities: [],
        currentActivityId: 1,
      });
    } catch (error) {
      console.error('Error resetting progress:', error);
    }
  };

  const completeActivity = async (activityId: number, nextActivityId: number) => {
    const newProgress = {
      completedActivities: [...progress.completedActivities, activityId],
      currentActivityId: nextActivityId,
    };
    await saveProgress(newProgress);
  };

  return {
    progress,
    loading,
    completeActivity,
    resetProgress,
  };
}
