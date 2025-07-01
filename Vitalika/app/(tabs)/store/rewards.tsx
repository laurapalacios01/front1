import { View, Text, StyleSheet, ScrollView, Image, RefreshControl, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gift, Calendar, Clock, Trophy, Star, Music } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useEffect, useState, useCallback } from 'react';
import { API_URL } from '../../../config';
import { storeService } from '@/src/services/storeService';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Import AsyncStorage
import { Video, Audio } from 'expo-av'; // Import Video and Audio from expo-av

const getFileTypeCategoryFromFilename = (filename: string): 'image' | 'video' | 'audio' => {
  const lower = filename.toLowerCase();
  if (/(\.jpg|\.jpeg|\.png|\.gif|\.webp|\.bmp|\.tiff)$/.test(lower)) return 'image';
  if (/(\.mp4|\.mov|\.avi|\.wmv)$/.test(lower)) return 'video';
  if (/(\.mp3|\.wav|\.ogg)$/.test(lower)) return 'audio';
  return 'image';
};

interface UserReward {
  id: string;
  name: string;
  description: string;
  type: string;
  cost_in_vits: number;
  icon: string;
  redeemed_at: string;
  status: 'active' | 'used' | 'expired';
  signedUrl?: string; // Add signedUrl
  fileType?: 'image' | 'video' | 'audio' | null; // Add fileType
}

const fetchSignedUrl = async (filename: string, rewardId: string, token: string, setUserRewards: Function) => {
  try {
    const res = await fetch(`${API_URL}/utils/generate-s3-download-url?folder=rewards-assets&filename=${encodeURIComponent(filename)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Error URL firmada');
    const { url } = await res.json();
    setUserRewards((prev: UserReward[]) =>
      prev.map(r => r.id === rewardId ? { ...r, signedUrl: url, fileType: getFileTypeCategoryFromFilename(filename) } : r)
    );
  } catch (err) {
    console.error('Error generando URL:', err);
  }
};

export default function MyRewardsScreen() {
  const [userRewards, setUserRewards] = useState<UserReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    const loadToken = async () => {
      const tokenStored = await AsyncStorage.getItem('token');
      if (tokenStored) {
        setToken(tokenStored);
      }
    };
    loadToken();
  }, []);

  const loadUserRewards = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const data = await storeService.getUserRewards();
      const formatted = data.map((reward: UserReward) => ({
        ...reward,
        signedUrl: undefined, // Initialize signedUrl as undefined
        fileType: reward.icon ? getFileTypeCategoryFromFilename(reward.icon) : null,
      }));
      setUserRewards(formatted);

      // Fetch signed URLs for each reward icon
      formatted.forEach(reward => {
        if (reward.icon) {
          fetchSignedUrl(reward.icon, reward.id, token, setUserRewards);
        }
      });

    } catch (error) {
      console.error('Error al cargar recompensas del usuario:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadUserRewards();
    }
  }, [token, loadUserRewards]);

  useFocusEffect(
    useCallback(() => {
      loadUserRewards();
    }, [loadUserRewards])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadUserRewards();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#66ca95';
      case 'used':
        return '#999999';
      case 'expired':
        return '#ff6b6b';
      default:
        return '#66ca95';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activa';
      case 'used':
        return 'Utilizada';
      case 'expired':
        return 'Expirada';
      default:
        return 'Activa';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Trophy size={32} color="#d46294" />
        </View>
        <Text style={styles.title}>Mis Recompensas</Text>
        <Text style={styles.subtitle}>
          {userRewards.length > 0
            ? `Has canjeado ${userRewards.length} recompensa${userRewards.length > 1 ? 's' : ''}`
            : 'Aún no has canjeado ninguna recompensa'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#4771b7" />
          <Text style={styles.emptyText}>Cargando recompensas...</Text>
        </View>
      ) : userRewards.length === 0 ? (
        <Animated.View
          entering={FadeInDown.delay(200)}
          style={styles.emptyContainer}
        >
          <Gift size={64} color="#cccccc" />
          <Text style={styles.emptyTitle}>¡Sin recompensas aún!</Text>
          <Text style={styles.emptyText}>
            Ve a la tienda y canjea tus primeras recompensas con tus vits
          </Text>
        </Animated.View>
      ) : (
        <Animated.View
          entering={FadeInDown.delay(0)}
          style={styles.rewardsContainer}
        >
          <View style={styles.categoryHeader}>
            <Star size={24} color="#ffffff" />
            <View style={styles.categoryTitles}>
              <Text style={styles.categoryTitle}>Tus Recompensas</Text>
              <Text style={styles.categoryDescription}>
                Disfruta lo que has ganado
              </Text>
            </View>
          </View>

          <View style={styles.itemsContainer}>
            {userRewards.map((reward, index) => (
              <Animated.View
                key={reward.id}
                entering={FadeInDown.delay(index * 100)}
                style={styles.rewardCard}
              >
                {reward.signedUrl ? (
                  reward.fileType === 'image' ? (
                    <Image source={{ uri: reward.signedUrl }} style={styles.rewardImage} />
                  ) : reward.fileType === 'video' ? (
                    <Video source={{ uri: reward.signedUrl }} style={styles.rewardImage} resizeMode="cover" useNativeControls shouldPlay={false} isLooping={false} />
                  ) : reward.fileType === 'audio' ? (
                    <View style={[styles.rewardImage, { justifyContent: 'center', alignItems: 'center' }]}>
                      <Music size={36} color="#8B5CF6" />
                      <Text style={{ color: '#555', marginTop: 8 }}>Reproducir audio</Text>
                      <AudioPlayer url={reward.signedUrl} />
                    </View>
                  ) : (
                    <View style={[styles.rewardImage, { justifyContent: 'center', alignItems: 'center' }]}>
                      <Text>Tipo de archivo no soportado</Text>
                    </View>
                  )
                ) : (
                  <View style={[styles.rewardImage, { justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator size="small" color="#8B5CF6" />
                  </View>
                )}
                <View style={styles.rewardContent}>
                  <View style={styles.rewardHeader}>
                    <Text style={styles.rewardTitle}>{reward.name}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(reward.status) }]}>
                      <Text style={styles.statusText}>{getStatusText(reward.status)}</Text>
                    </View>
                  </View>
                  <Text style={styles.rewardDescription}>{reward.description}</Text>

                  <View style={styles.rewardInfo}>
                    <View style={styles.infoItem}>
                      <Calendar size={16} color="#666666" />
                      <Text style={styles.infoText}>
                        Canjeada: {formatDate(reward.redeemed_at)}
                      </Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Gift size={16} color="#d46294" />
                      <Text style={styles.infoText}>
                        Costó: {reward.cost_in_vits} vits
                      </Text>
                    </View>
                  </View>
                </View>
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      )}
    </ScrollView>
  );
}

const AudioPlayer = ({ url }: { url: string }) => {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const loadSound = async () => {
      try {
        const { sound: newSound } = await Audio.Sound.createAsync({ uri: url }, { shouldPlay: false });
        setSound(newSound);
        newSound.setOnPlaybackStatusUpdate(status => {
          if ('isPlaying' in status) setIsPlaying(status.isPlaying);
        });
      } catch (error) {
        console.error('Error loading audio:', error);
      }
    };
    loadSound();
    return () => {
      sound?.unloadAsync();
    };
  }, [url]);

  const togglePlayPause = async () => {
    if (sound) {
      isPlaying ? await sound.pauseAsync() : await sound.playAsync();
    }
  };

  return (
    <Pressable onPress={togglePlayPause} style={{ marginTop: 10, backgroundColor: '#8B5CF6', padding: 10, borderRadius: 8 }}>
      <Text style={{ color: '#fff', fontWeight: 'bold' }}>{isPlaying ? '❚❚ Pausar' : '▶ Reproducir'}</Text>
    </Pressable>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#ffffff',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#d46294',
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
  },
  rewardsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#66ca95',
    gap: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  categoryTitles: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
  },
  categoryDescription: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#ffffff',
    opacity: 0.8,
  },
  itemsContainer: {
    marginTop: 16,
    gap: 16,
  },
  rewardCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  rewardImage: {
    width: '100%',
    height: 200,
  },
  rewardContent: {
    padding: 16,
  },
  rewardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  rewardTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  rewardDescription: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  rewardInfo: {
    gap: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
});