import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Clock, Dumbbell, Lock } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface ActivityTooltipProps {
  activity: any;
  getDifficultyColor: (difficulty: string) => string;
}

export function ActivityTooltip({ activity, getDifficultyColor }: ActivityTooltipProps) {
  const router = useRouter();

  return (
    <View style={styles.tooltipWrapper}>
      <View style={styles.tooltipArrow} />
      <View style={styles.tooltip}>
        <Text style={styles.tooltipTitle}>
          {activity.visibility === true
          ? activity.title
          : activity.visibility === false
            ? 'Actividad bloqueada'
            : 'Actividad completada'
          }
        </Text>
        <Text style={styles.tooltipDescription}>
          {activity.visibility === false 
            ? 'Completa las actividades anteriores para desbloquear esta actividad.'
            : activity.description
          }
        </Text>
        
        {activity.visibility === true && (
          <View style={styles.tooltipMetadata}>
            <View style={styles.metadataItem}>
              <Clock size={16} color="#666666" />
              <Text style={styles.metadataText}>
                {activity.duration} min
              </Text>
            </View>
            <View style={styles.metadataItem}>
              <Dumbbell size={16} color={getDifficultyColor(activity.difficulty)} />
              <Text style={[
                styles.metadataText,
                { color: getDifficultyColor(activity.difficulty) }
              ]}>
                {activity.difficulty}
              </Text>
            </View>
          </View>
        )}

        <Pressable
          style={[
            styles.startButton,
            {
              backgroundColor:
                activity.visibility === false
                  ? '#e5e5e5'
                  : activity.visibility === true
                  ? '#66ca95'
                  : '#66ca95',
            },
          ]}
          
          onPress={() => {
            console.log('activity visibilitu al on press:', activity.visibility);
            if (activity.visibility === true) {
              console.log('router.push → activity.progress_id:', activity.progress_id);
              router.push({
                pathname: '/activity',
                params: {
                  id : activity.id,
                  progress_id: activity.progress_id,
                  name: activity.name,
                  description: activity.description,
                  area: activity.area,
                  duration: activity.duration,
                  icon: activity.icon,
                  last_one: activity.last_one,
                },
              });
              
            }
          }}
          disabled={activity.visibility === false}
        >
          {activity.visibility === false ? (
            <View style={styles.lockedContainer}>
              <Lock size={20} color="#999999" />
              <Text style={styles.lockedText}>Bloqueado</Text>
            </View>
          ) : activity.completed === true ? (
            <Text style={styles.startButtonText}>Completado</Text>
          ) : (
            <Text style={styles.startButtonText}>Comenzar</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tooltipWrapper: {
    position: 'absolute',
    width: 280,
    alignItems: 'center',
    top: 110,
  },
  tooltip: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    width: '100%',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  tooltipArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#ffffff',
    marginBottom: -1,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  tooltipTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 8,
  },
  tooltipDescription: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 16,
    lineHeight: 24,
  },
  tooltipMetadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metadataText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#666666',
  },
  startButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  startButtonText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
  },
  lockedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lockedText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#999999',
  },
});
