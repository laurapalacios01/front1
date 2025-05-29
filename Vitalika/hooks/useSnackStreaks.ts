import { useEffect, useState } from 'react';
import { streakService } from '@/src/services/streakService';

export function useSnackStreak() {
  const [snackStreak, setStreak] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const data = await streakService.getActiveSnackStreak();
      const streak = data?.current_streak ?? 0;
      setStreak(streak);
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
