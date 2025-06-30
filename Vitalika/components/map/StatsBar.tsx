import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { CircleDollarSign, Flame } from 'lucide-react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useVits } from '@/src/context/VitsContext';

interface StatsBarProps {
  vits: number;
  streak: number;
  onLogoutPress?: () => void;
}

export function StatsBar({ streak, onLogoutPress }: StatsBarProps) {
  const { vits } = useVits();
  const handleShare = () => {
    const baseMessage =
      streak > 1
        ? `¡Hola! Estoy usando Vitalika y llevo ${streak} días seguidos haciendo actividades de bienestar 💪🧘. ¡Te invito a probarla!`
        : `¡Hola! Te invito a probar Vitalika, una app para personas de 50+ que quieren vivir mejor 🌱.`;
    const message = encodeURIComponent(`${baseMessage} Descárgala acá: "Link funcional en etapa posterior a MVP"`);
    const url = `whatsapp://send?text=${message}`;

    Linking.openURL(url).catch(() => {
      alert('Asegúrate de tener WhatsApp instalado para compartir');
    });
  };

  return (
    <View style={styles.topBar}>
      <View style={styles.statsContainer}>
        <View style={styles.vitsCounter}>
          <CircleDollarSign size={24} color="#d46294" />
          <Text style={styles.vitsText}>{vits}</Text>
        </View>

        <View style={styles.streakCounter}>
          <Flame size={24} color="#ff9500" />
          <Text style={styles.streakText}>{streak}</Text>
        </View>

        <Pressable style={styles.shareButton} onPress={handleShare}>
          <FontAwesome name="whatsapp" size={24} color="#25D366" />
        </Pressable>

        {onLogoutPress && (
          <Pressable style={styles.logoutButton} onPress={onLogoutPress}>
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
  },
  vitsCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#d46294',
    gap: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  streakCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#ff9500',
    gap: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  shareButton: {
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#25D366',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  vitsText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
  },
  streakText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#ff9500',
  },
  logoutButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 16,
    zIndex: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  logoutText: {
    color: '#ffffff',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
});
