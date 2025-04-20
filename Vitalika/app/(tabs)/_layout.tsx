import { Tabs } from 'expo-router';
import { Award, Calendar, User} from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        height: 85,
        paddingBottom: 10,
        paddingTop: 10,
      },
      tabBarActiveTintColor: '#4771b7',
      tabBarInactiveTintColor: '#666666',
      tabBarLabelStyle: {
        fontFamily: 'Poppins-SemiBold',
        fontSize: 12,
      },
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Actividades',
          tabBarIcon: ({ color, size }) => <Award size={size} color={color} />
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          title: 'Retos',
          tabBarIcon: ({ color, size }) => <Calendar size={size} color={color} />
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />
        }}
      />
    </Tabs>
  );
}