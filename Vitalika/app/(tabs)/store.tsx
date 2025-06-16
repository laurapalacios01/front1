import { View, Text, StyleSheet, ScrollView, Pressable, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CircleDollarSign, Gift, ShoppingBag, Video, Users, Gamepad2, Heart } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useVits } from '@/hooks/useVits';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storeService, Product } from '../../src/services/storeService'; 
import { RedeemConfirmModal } from '@/components/store/RedeemModal';
import { API_URL } from '../../config';



const categories = [
  {
    id: 'recipes',
    title: 'Recetas Saludables',
    description: 'Accede a recetas fáciles y nutritivas',
    icon: Gift,
    color: '#66ca95',
    items: [
      {
        id: 1,
        title: 'Recetas Vegetarianas',
        description: '10 recetas vegetarianas fáciles',
        price: 100,
        image: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
      },
      {
        id: 2,
        title: 'Postres Saludables',
        description: 'Dulces sin azúcar refinada',
        price: 80,
        image: 'https://images.pexels.com/photos/1099680/pexels-photo-1099680.jpeg',
      },
    ],
  },
];

export default function StoreScreen() {
  const { vits, fetchTokenAndVits } = useVits();
  const [rewards, setRewards] = useState<Product[]>([]);
  const [loadingRewards, setLoadingRewards] = useState(true);
  const [token, setToken] = useState<string>(''); 
  const [selectedReward, setSelectedReward] = useState<{ id: string, name: string, cost: number, type: string, description: string, image_url: string } | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);


  useEffect(() => {
    const getToken = async () => {
        const savedToken = await AsyncStorage.getItem('token'); 
        setToken(savedToken || '');  
    };

    getToken();
  }, []);

  console.log('storeService:', storeService);

  
  useEffect(() => {
    const loadRewards = async () => {
      try {
        const datas = await storeService.getProducts();
        setRewards(datas);
        console.log('Rewards desde el backend:', datas);
      } catch (error) {
        console.error('Error al cargar rewards:', error);
      } finally {
        setLoadingRewards(false);
      }
    };
  
    loadRewards();
  }, []);

  const handleOpenRedeem = (reward: { id: string, name: string, cost: number, type: string, description: string, image_url: string }) => {
    setSelectedReward(reward);
    setShowConfirmModal(true);
  };
  
  const handleConfirmRedeem = async () => {
    try {
      if (!selectedReward || !token) return;

      console.log('Canjeando recompensa:', selectedReward);
      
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
          cost_in_vits: selectedReward.cost,
          image_url: selectedReward.image_url || 'https://example.com/recompensa.jpg',
        }),
      });
      await fetchTokenAndVits();
  
      if (!res.ok) {
        throw new Error(`Error actualizando vits: ${res.status}`);
      }

      console.log('Recompensa canjeada exitosamente:', selectedReward.name);
  
      setShowConfirmModal(false);
    } catch (error) {
      console.error('Error al canjear recompensa:', error);
    }
  };
  
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ flexGrow: 1}}
    >
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.vitsContainer}>
          <CircleDollarSign size={24} color="#d46294" />
          <Text style={styles.vitsText}>{vits}</Text>
        </View>
        <Text style={styles.title}>Tienda de Vits</Text>
        <Text style={styles.subtitle}>Canjea tus vits por increíbles recompensas</Text>
      </View>

      {!loadingRewards && rewards.length > 0 && (
        <Animated.View
          entering = {FadeInDown.delay(0)}
          style={styles.categoryContainer}
        >
          <View style={[styles.categoryHeader, { backgroundColor: '#476fb7' }]}>
            <CircleDollarSign size={24} color="#ffffff" />
            <View style={styles.categoryTitles}>
              <Text style={styles.categoryTitle}>Recompensas destacadas</Text>
              <Text style={styles.categoryDescription}>Disfruta tus recompensas!</Text>
            </View>
          </View>


        <View style={styles.itemsContainer}>
          
          {rewards.map((reward, index) => (
            <Animated.View
              key={reward.id}
              entering={FadeInDown.delay(index * 100)}
              style={styles.itemCard}
            >
              <Image
                source={{ uri: reward.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg' }}
                style={styles.itemImage}
              />
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>{reward.name}</Text>
                <Text style={styles.itemDescription}>{reward.description}</Text>
                <View style={styles.itemFooter}>
                  <View style={styles.priceTag}>
                    <CircleDollarSign size={16} color="#d46294" />
                    <Text style={styles.priceText}>{reward.cost_in_vits}</Text>
                  </View>
                  <Pressable
                    style={[
                      styles.buyButton,
                      vits < reward.cost_in_vits && styles.buyButtonDisabled,
                    ]}
                    disabled={vits < reward.cost_in_vits}
                    onPress={() => handleOpenRedeem({ 
                      id: reward.id, 
                      name: reward.name, 
                      cost: reward.cost_in_vits,
                      type: reward.type,
                      description: reward.description,
                      image_url: reward.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
                    })}
                  >
                    <Text style={[
                      styles.buyButtonText,
                      vits < reward.cost_in_vits && styles.buyButtonTextDisabled,
                    ]}>
                      Canjear
                    </Text>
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
          cost={selectedReward.cost}
        />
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
  vitsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#d46294',
    gap: 8,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  vitsText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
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
  },
  categoryContainer: {
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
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
  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  itemImage: {
    width: '100%',
    height: 200,
  },
  itemContent: {
    padding: 16,
  },
  itemTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 16,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
  },
  buyButton: {
    backgroundColor: '#66ca95',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  buyButtonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  buyButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  buyButtonTextDisabled: {
    color: '#999999',
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 12,
  },  
});
