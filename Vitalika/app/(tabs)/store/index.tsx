import { View, Text, StyleSheet, ScrollView, Pressable, Image, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CircleDollarSign, Music } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storeService, Product } from '../../../src/services/storeService';
import { RedeemConfirmModal } from '@/components/store/RedeemModal';
import { API_URL } from '../../../config';
import { useVits } from '@/src/context/VitsContext';
import { Video, Audio } from 'expo-av';

interface RewardWithSignedUrl extends Product {
  signedUrl?: string;
  fileType?: 'image' | 'video' | 'audio' | null;
}

const getFileTypeCategoryFromFilename = (filename: string): 'image' | 'video' | 'audio' => {
  const lower = filename.toLowerCase();
  if (/(\.jpg|\.jpeg|\.png|\.gif|\.webp|\.bmp|\.tiff)$/.test(lower)) return 'image';
  if (/(\.mp4|\.mov|\.avi|\.wmv)$/.test(lower)) return 'video';
  if (/(\.mp3|\.wav|\.ogg)$/.test(lower)) return 'audio';
  return 'image';
};

const fetchSignedUrl = async (filename: string, rewardId: string, token: string, setRewards: Function) => {
  try {
    const res = await fetch(`${API_URL}/utils/generate-s3-download-url?folder=rewards-assets&filename=${encodeURIComponent(filename)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Error URL firmada');
    const { url } = await res.json();
    setRewards((prev: RewardWithSignedUrl[]) =>
      prev.map(r => r.id === rewardId ? { ...r, signedUrl: url, fileType: getFileTypeCategoryFromFilename(filename) } : r)
    );
  } catch (err) {
    console.error('Error generando URL:', err);
  }
};

export default function StoreScreen() {
  const { vits, refreshVits } = useVits();
  const [rewards, setRewards] = useState<RewardWithSignedUrl[]>([]);
  const [loadingRewards, setLoadingRewards] = useState(true);
  const [token, setToken] = useState<string>('');
  const [selectedReward, setSelectedReward] = useState<RewardWithSignedUrl | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    const loadRewards = async () => {
      try {
        const tokenStored = await AsyncStorage.getItem('token');
        if (!tokenStored) return;
        setToken(tokenStored);

        const fetched = await storeService.getProducts(tokenStored);
        const formatted = fetched.map(r => ({
          ...r,
          signedUrl: undefined,
          fileType: r.icon ? getFileTypeCategoryFromFilename(r.icon) : null,
        }));
        setRewards(formatted);

        formatted.forEach(r => {
          if (r.icon) fetchSignedUrl(r.icon, r.id, tokenStored, setRewards);
        });
      } catch (error) {
        console.error('Error al cargar rewards:', error);
      } finally {
        setLoadingRewards(false);
      }
    };

    loadRewards();
  }, []);

  const handleOpenRedeem = (reward: RewardWithSignedUrl) => {
    setSelectedReward(reward);
    setShowConfirmModal(true);
  };

  const handleConfirmRedeem = async () => {
    if (!selectedReward || !token) return;

    try {
      const res = await fetch(`${API_URL}/user_rewards/redeem/${selectedReward.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: selectedReward.name,
          type: selectedReward.type,
          description: selectedReward.description,
          cost_in_vits: selectedReward.cost_in_vits,
          icon: selectedReward.icon,
        }),
      });
      await refreshVits();
      if (!res.ok) throw new Error(`Error actualizando vits: ${res.status}`);
      setShowConfirmModal(false);
    } catch (error) {
      console.error('Error al canjear recompensa:', error);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1 }}>
      <LinearGradient colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <View style={styles.vitsContainer}>
          <CircleDollarSign size={24} color="#d46294" />
          <Text style={styles.vitsText}>{vits}</Text>
        </View>
        <Text style={styles.title}>Tienda de Vits</Text>
        <Text style={styles.subtitle}>Canjea tus vits por increíbles recompensas</Text>
      </View>

      {!loadingRewards && rewards.length > 0 && (
        <Animated.View entering={FadeInDown.delay(0)} style={styles.categoryContainer}>
          <View style={[styles.categoryHeader, { backgroundColor: '#476fb7' }]}>
            <CircleDollarSign size={24} color="#ffffff" />
            <View style={styles.categoryTitles}>
              <Text style={styles.categoryTitle}>Recompensas destacadas</Text>
              <Text style={styles.categoryDescription}>Disfruta tus recompensas!</Text>
            </View>
          </View>

          <View style={styles.itemsContainer}>
            {rewards.map((reward, index) => (
              <Animated.View key={reward.id} entering={FadeInDown.delay(index * 100)} style={styles.itemCard}>
                {reward.signedUrl ? (
                  reward.fileType === 'image' ? (
                    <Image source={{ uri: reward.signedUrl }} style={styles.itemImage} />
                  ) : reward.fileType === 'video' ? (
                    <Video source={{ uri: reward.signedUrl }} style={styles.itemImage} resizeMode="cover" useNativeControls shouldPlay={false} isLooping={false} />
                  ) : reward.fileType === 'audio' ? (
                    <View style={[styles.itemImage, { justifyContent: 'center', alignItems: 'center' }]}>
                      <Music size={36} color="#8B5CF6" />
                      <Text style={{ color: '#555', marginTop: 8 }}>Reproducir audio</Text>
                      <AudioPlayer url={reward.signedUrl} />
                    </View>
                  ) : null
                ) : (
                  <View style={[styles.itemImage, { justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator size="small" color="#8B5CF6" />
                  </View>
                )}

                <View style={styles.itemContent}>
                  <Text style={styles.itemTitle}>{reward.name}</Text>
                  <Text style={styles.itemDescription}>{reward.description}</Text>
                  <View style={styles.itemFooter}>
                    <View style={styles.priceTag}>
                      <CircleDollarSign size={16} color="#d46294" />
                      <Text style={styles.priceText}>{reward.cost_in_vits}</Text>
                    </View>
                    <Pressable
                      style={[styles.buyButton, vits < reward.cost_in_vits && styles.buyButtonDisabled]}
                      disabled={vits < reward.cost_in_vits}
                      onPress={() => handleOpenRedeem(reward)}
                    >
                      <Text style={[styles.buyButtonText, vits < reward.cost_in_vits && styles.buyButtonTextDisabled]}>Canjear</Text>
                    </Pressable>
                  </View>
                </View>
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      )}

      {selectedReward && (
        <RedeemConfirmModal
          visible={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmRedeem}
          rewardTitle={selectedReward.name}
          cost={selectedReward.cost_in_vits}
        />
      )}
    </ScrollView>
  );
}

const AudioPlayer = ({ url }: { url: string }) => {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const loadSound = async () => {
      const { sound: newSound } = await Audio.Sound.createAsync({ uri: url }, { shouldPlay: false });
      setSound(newSound);
      newSound.setOnPlaybackStatusUpdate(status => {
        if ('isPlaying' in status) setIsPlaying(status.isPlaying);
      });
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
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 24, alignItems: 'center' },
  vitsContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 2, borderColor: '#d46294', gap: 8, marginBottom: 24 },
  vitsText: { fontSize: 18, fontWeight: 'bold', color: '#d46294' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#4771b7', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
  categoryContainer: { marginBottom: 24, paddingHorizontal: 24 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, gap: 12 },
  categoryTitles: { flex: 1 },
  categoryTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  categoryDescription: { fontSize: 14, color: '#fff', opacity: 0.8 },
  itemsContainer: { marginTop: 16, gap: 16 },
  itemCard: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden' },
  itemImage: { width: '100%', height: 200 },
  itemContent: { padding: 16 },
  itemTitle: { fontSize: 18, fontWeight: 'bold', color: '#4771b7', marginBottom: 4 },
  itemDescription: { fontSize: 14, color: '#666', marginBottom: 16 },
  itemFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceText: { fontSize: 18, fontWeight: 'bold', color: '#d46294' },
  buyButton: { backgroundColor: '#66ca95', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  buyButtonDisabled: { backgroundColor: '#e0e0e0' },
  buyButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  buyButtonTextDisabled: { color: '#999' },
});