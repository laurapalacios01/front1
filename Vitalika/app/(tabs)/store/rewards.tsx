import { View, Text, StyleSheet, ScrollView, Image, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gift, Calendar, Clock, Trophy, Star } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../../config';

const isValidImage = (filename: string | null | undefined) => {
  if (!filename) return false;
  const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  return validExtensions.some(ext => filename.toLowerCase().endsWith(ext));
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
}

export default function MyRewardsScreen() {
  const [userRewards, setUserRewards] = useState<UserReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    const getToken = async () => {
      const savedToken = await AsyncStorage.getItem('token');
      setToken(savedToken || '');
    };

    getToken();
  }, []);

  const loadUserRewards = async () => {
    try {
      if (!token) return;
      //console.log('Cargando recompensas del usuario con token:', token);
      const response = await fetch(`${API_URL}/user_rewards/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setUserRewards(data);
      //console.log('User rewards:', data); 
      // Hacer fetch de cada recompensa con su reward_id
        const detailedRewards = await Promise.all(
        data.map(async (r: any) => {
          const rewardResp = await fetch(`${API_URL}/rewards/${r.reward_id}`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
  
          if (!rewardResp.ok) {
            console.warn(`No se pudo obtener detalle de la recompensa ${r.reward_id}`);
            return null;
          }
  
          const rewardDetails = await rewardResp.json();
  
          return {
            ...rewardDetails,     
            id: r.id,            
            redeemed_at: r.redeemed_at,
            status: r.status || 'active',
          };
        })
      );
  
      // Filtramos nulls en caso de errores
      const filteredRewards = detailedRewards.filter(r => r !== null);
      setUserRewards(filteredRewards);
  
    } catch (error) {
      console.error('Error al cargar recompensas del usuario:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadUserRewards();
    }
  }, [token]);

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
                <Image
                source={{
                  uri: reward.icon && isValidImage(reward.icon)
                    ? `${API_URL}/utils/get-image?filename=${reward.icon}&folder=Rewards-assets`
                    : 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
                }}
                style={styles.rewardImage}
              />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    padding: 24,
    paddingTop: 80,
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