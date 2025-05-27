import { useEffect, useState } from 'react';
import { streakService } from '@/src/services/streakService';

export function useSnackStreak() {
  const [snackStreak, setStreak] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const data = await streakService.getActiveSnackStreak();
      setStreak(data.current_streak);
    } catch (err) {
      console.error('Error loading streak:', err);
      setStreak(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return { snackStreak, loading, refresh };
}
