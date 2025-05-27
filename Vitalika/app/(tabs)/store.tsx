import { View, Text, StyleSheet, ScrollView, Pressable, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CircleDollarSign, Gift, ShoppingBag, Video, Users, Gamepad2, Heart } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useVits } from '@/hooks/useVits';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storeService, Product } from '../../src/services/storeService'; 
import { RedeemConfirmModal } from '@/components/store/RedeemModal';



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
  {
    id: 'discounts',
    title: 'Descuentos',
    description: 'Ofertas en tiendas asociadas',
    icon: ShoppingBag,
    color: '#4771b7',
    items: [
      {
        id: 3,
        title: '20% en Suplementos',
        description: 'Válido en tiendas naturistas',
        price: 200,
        image: 'https://images.pexels.com/photos/3735149/pexels-photo-3735149.jpeg',
      },
      {
        id: 4,
        title: '30% en Spa',
        description: 'Masajes y tratamientos',
        price: 300,
        image: 'https://images.pexels.com/photos/3188/love-romantic-bath-candlelight.jpg',
      },
    ],
  },
  {
    id: 'classes',
    title: 'Clases Online',
    description: 'Charlas y talleres en vivo',
    icon: Video,
    color: '#d46294',
    items: [
      {
        id: 5,
        title: 'Meditación Guiada',
        description: 'Sesión de 1 hora con experto',
        price: 150,
        image: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg',
      },
      {
        id: 6,
        title: 'Yoga para Principiantes',
        description: 'Clase personalizada',
        price: 180,
        image: 'https://images.pexels.com/photos/374101/pexels-photo-374101.jpeg',
      },
    ],
  },
  {
    id: 'forums',
    title: 'Foros y Debates',
    description: 'Participa en la comunidad',
    icon: Users,
    color: '#ff9500',
    items: [
      {
        id: 7,
        title: 'Grupo Premium',
        description: 'Acceso a foros exclusivos',
        price: 120,
        image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
      },
    ],
  },
  {
    id: 'games',
    title: 'Juegos',
    description: 'Entretenimiento saludable',
    icon: Gamepad2,
    color: '#8e44ad',
    items: [
      {
        id: 8,
        title: 'Memory Plus',
        description: 'Juego de memoria y concentración',
        price: 90,
        image: 'https://images.pexels.com/photos/207891/pexels-photo-207891.jpeg',
      },
    ],
  },
  {
    id: 'donations',
    title: 'Donaciones',
    description: 'Ayuda a fundaciones',
    icon: Heart,
    color: '#e74c3c',
    items: [
      {
        id: 9,
        title: 'Donación Bienestar',
        description: 'Apoya programas para adultos mayores',
        price: 50,
        image: 'https://images.pexels.com/photos/339620/pexels-photo-339620.jpeg',
      },
    ],
  },
];

export default function StoreScreen() {
  const { vits, updateVits } = useVits();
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
      
      const res = await fetch(`https://vitalika.duckdns.org/api/v1/user_rewards/redeem/${selectedReward.id}`, {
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
    <ScrollView style={styles.container}>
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
        <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
          <Text style={styles.sectionTitle}>Recompensas destacadas</Text>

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
      )}


      {categories.map((category, categoryIndex) => (
        <Animated.View
          key={category.id}
          entering={FadeInDown.delay(categoryIndex * 100)}
          style={styles.categoryContainer}
        >
          <View style={[styles.categoryHeader, { backgroundColor: category.color }]}>
            <category.icon size={24} color="#ffffff" />
            <View style={styles.categoryTitles}>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <Text style={styles.categoryDescription}>{category.description}</Text>
            </View>
          </View>

          <View style={styles.itemsContainer}>
            {category.items.map((item, itemIndex) => (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay((categoryIndex + itemIndex) * 100)}
                style={styles.itemCard}
              >
                <Image source={{ uri: item.image }} style={styles.itemImage} />
                <View style={styles.itemContent}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                  <View style={styles.itemFooter}>
                    <View style={styles.priceTag}>
                      <CircleDollarSign size={16} color="#d46294" />
                      <Text style={styles.priceText}>{item.price}</Text>
                    </View>
                    <Pressable
                      style={[
                        styles.buyButton,
                        vits < item.price && styles.buyButtonDisabled,
                      ]}
                      disabled={vits < item.price}
                    >
                      <Text style={[
                        styles.buyButtonText,
                        vits < item.price && styles.buyButtonTextDisabled,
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
      ))}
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
