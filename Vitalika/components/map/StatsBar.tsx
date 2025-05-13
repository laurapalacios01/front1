import { View, Text, StyleSheet, Pressable } from 'react-native';
import { CircleDollarSign, Flame, CircleHelp as HelpCircle } from 'lucide-react-native';

interface StatsBarProps {
  vits: number;
  streak: number;
  onHelpPress: () => void;
  onLogoutPress?: () => void;
}

export function StatsBar({ vits, streak, onHelpPress, onLogoutPress }: StatsBarProps) {
  return (
    <View style={styles.topBar}>
      {/* Botón alineado a la derecha arriba */}
      {onLogoutPress && (
        <Pressable style={styles.logoutButton} onPress={onLogoutPress}>
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </Pressable>
      )}

      {/* Grupo centrado */}
      <View style={styles.statsContainer}>
        <View style={styles.vitsCounter}>
          <CircleDollarSign size={24} color="#d46294" />
          <Text style={styles.vitsText}>{vits}</Text>
        </View>

        <View style={styles.streakCounter}>
          <Flame size={24} color="#ff9500" />
          <Text style={styles.streakText}>{streak}</Text>
        </View>

        <Pressable style={styles.helpButton} onPress={onHelpPress}>
          <HelpCircle size={24} color="#4771b7" />
        </Pressable>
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
  helpButton: {
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#4771b7',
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
    position: 'absolute',
    top: 0,
    right: 0,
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
