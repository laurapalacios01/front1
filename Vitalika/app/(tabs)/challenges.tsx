import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Flame, Trophy, Calendar, Star} from 'lucide-react-native';

const challenges = [
  {
    id: 1,
    title: '7 Días de Meditación',
    description: 'Medita durante 10 minutos cada día por una semana',
    duration: 7,
    reward: 500,
    progress: 3,
    type: 'streak',
  },
  {
    id: 2,
    title: '30 Días de Gratitud',
    description: 'Escribe 3 cosas por las que estás agradecido cada día',
    duration: 30,
    reward: 2000,
    progress: 12,
    type: 'streak',
  },
  {
    id: 3,
    title: 'Maestro del Bosque',
    description: 'Completa 5 actividades de conexión con la naturaleza',
    duration: 5,
    reward: 300,
    progress: 2,
    type: 'achievement',
  },
];

export default function ChallengesScreen() {

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['rgba(71, 113, 183, 0.1)', 'rgba(212, 98, 148, 0.1)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Desafíos Activos</Text>
        <Text style={styles.subtitle}>
          Completa desafíos diarios para ganar más Vits
        </Text>
      </View>

      <View style={styles.challengesList}>
        {challenges.map((challenge, index) => (
          <Animated.View
            key={challenge.id}
            entering={FadeInDown.delay(index * 200)}
            style={styles.challengeCard}
          >
            <View style={styles.challengeHeader}>
              {challenge.type === 'streak' ? (
                <Flame size={24} color="#d46294" />
              ) : (
                <Trophy size={24} color="#4771b7" />
              )}
              <Text style={styles.challengeType}>
                {challenge.type === 'streak' ? 'Racha' : 'Logro'}
              </Text>
            </View>

            <Text style={styles.challengeTitle}>{challenge.title}</Text>
            <Text style={styles.challengeDescription}>
              {challenge.description}
            </Text>

            <View style={styles.challengeMetadata}>
              <View style={styles.metadataItem}>
                <Calendar size={16} color="#666666" />
                <Text style={styles.metadataText}>
                  {challenge.progress}/{challenge.duration} días
                </Text>
              </View>
              <View style={styles.metadataItem}>
                <Star size={16} color="#ffd700" />
                <Text style={styles.rewardText}>
                  {challenge.reward} Vits
                </Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width: `${(challenge.progress / challenge.duration) * 100}%`,
                    backgroundColor:
                      challenge.type === 'streak' ? '#d46294' : '#4771b7',
                  },
                ]}
              />
            </View>

            <Pressable
              style={[
                styles.actionButton,
                {
                  backgroundColor:
                    challenge.type === 'streak' ? '#d46294' : '#4771b7',
                },
              ]}
            >
              <Text style={styles.actionButtonText}>Ver Detalles</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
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
    paddingTop: 90,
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
  challengesList: {
    padding: 24,
    gap: 24,
  },
  challengeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  challengeType: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  challengeTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 8,
  },
  challengeDescription: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  challengeMetadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metadataText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  rewardText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffd700',
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  actionButton: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
});
