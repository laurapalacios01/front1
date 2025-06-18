import { Tabs } from 'expo-router';
import { ShoppingBag, Gift } from 'lucide-react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

const TopTabs = createMaterialTopTabNavigator();

export default function TabLayout() {
  return (
    <TopTabs.Navigator
    screenOptions={{
        tabBarLabelStyle: { fontSize: 14, fontWeight: '600' },
        tabBarActiveTintColor: '#4771b7',
        tabBarInactiveTintColor: '#999',
        tabBarIndicatorStyle: { backgroundColor: '#4771b7' },
        tabBarStyle: {
          backgroundColor: '#fff',
          elevation: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#e0e0e0',
        },
      }}
    >
      <TopTabs.Screen
        name="index"
        component={require('./index').default}
        options={{ title: 'Tienda' }}
      />
      <TopTabs.Screen
        name="rewards"
        component={require('./rewards').default}
        options={{ title: 'Mis Recompensas' }}
      />
    </TopTabs.Navigator>
  );
}
