import React, { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import SplashScreen              from './screens/SplashScreen';
import RoleScreen                from './screens/RoleScreen';
import AuthScreen                from './screens/AuthScreen';
import UserDashboardScreen       from './screens/UserDashboardScreen';
import MyBookingsScreen          from './screens/MyBookingsScreen';
import UserProfileScreen         from './screens/UserProfileScreen';
import BookingStatusScreen       from './screens/BookingStatusScreen';
import BookingConfirmationScreen from './screens/BookingConfirmationScreen';
import AgentTraceScreen          from './screens/AgentTraceScreen';
import DisputeDemoScreen         from './screens/DisputeDemoScreen';
import FeedbackScreen            from './screens/FeedbackScreen';
import FlowScreen                from './screens/FlowScreen';
import ProviderHomeScreen        from './screens/ProviderHomeScreen';
import ProviderScheduleScreen    from './screens/ProviderScheduleScreen';
import ProviderProfileScreen     from './screens/ProviderProfileScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

function TabIcon({ emoji, color }) {
  return <Text style={{ fontSize: 20, color }}>{emoji}</Text>;
}

function UserTabs({ user, onLogout }) {
  const firstName = user?.name?.split(' ')[0] || 'User';
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor:   '#1B5E20',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingBottom: 12,
          paddingTop: 6,
          height: 72,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle:      { backgroundColor: '#1B5E20' },
        headerTintColor:  '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tab.Screen
        name="Book"
        options={{
          title:       'Book Service',
          headerTitle: `Salaam, ${firstName}!`,
          tabBarIcon:  ({ color }) => <TabIcon emoji="🔍" color={color} />,
        }}
      >
        {(props) => <UserDashboardScreen {...props} user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name="Bookings"
        options={{
          title:      'My Bookings',
          tabBarIcon: ({ color }) => <TabIcon emoji="📋" color={color} />,
        }}
      >
        {(props) => <MyBookingsScreen {...props} user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name="Profile"
        options={{
          title:      'Profile',
          tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} />,
        }}
      >
        {(props) => <UserProfileScreen {...props} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function ProviderTabs({ user, onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor:   '#263238',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingBottom: 12,
          paddingTop: 6,
          height: 72,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle:      { backgroundColor: '#263238' },
        headerTintColor:  '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        options={{
          title:      'Dashboard',
          tabBarIcon: ({ color }) => <TabIcon emoji="📊" color={color} />,
        }}
      >
        {(props) => <ProviderHomeScreen {...props} user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name="Schedule"
        options={{
          title:      'Schedule',
          tabBarIcon: ({ color }) => <TabIcon emoji="📅" color={color} />,
        }}
      >
        {(props) => <ProviderScheduleScreen {...props} user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name="Profile"
        options={{
          title:      'Profile',
          tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} />,
        }}
      >
        {(props) => <ProviderProfileScreen {...props} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [phase, setPhase] = useState('splash');
  const [role,  setRole]  = useState(null);
  const [user,  setUser]  = useState(null);

  const handleLogout = () => {
    setUser(null);
    setRole(null);
    setPhase('role');
  };

  if (phase === 'splash') {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SplashScreen onDone={() => setPhase('role')} />
      </GestureHandlerRootView>
    );
  }

  if (phase === 'role') {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <RoleScreen
          onSelectUser={()     => { setRole('user');     setPhase('auth'); }}
          onSelectProvider={()  => { setRole('provider'); setPhase('auth'); }}
        />
      </GestureHandlerRootView>
    );
  }

  if (phase === 'auth') {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthScreen
          role={role}
          onBack={() => setPhase('role')}
          onAuthSuccess={(userData) => { setUser(userData); setPhase('app'); }}
        />
      </GestureHandlerRootView>
    );
  }

  if (role === 'provider') {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <ProviderTabs user={user} onLogout={handleLogout} />
        </NavigationContainer>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="UserTabs">
            {(props) => <UserTabs {...props} user={user} onLogout={handleLogout} />}
          </Stack.Screen>
          <Stack.Screen
            name="BookingStatus"
            component={BookingStatusScreen}
            options={{
              headerShown:      true,
              title:            'Booking Status',
              headerStyle:      { backgroundColor: '#1B5E20' },
              headerTintColor:  '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <Stack.Screen
            name="BookingConfirmation"
            component={BookingConfirmationScreen}
            options={{
              headerShown:      true,
              title:            'Booking Confirmed',
              headerStyle:      { backgroundColor: '#1B5E20' },
              headerTintColor:  '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <Stack.Screen
            name="AgentTrace"
            component={AgentTraceScreen}
            options={{
              headerShown:      true,
              title:            'Agent Trace',
              headerStyle:      { backgroundColor: '#1B5E20' },
              headerTintColor:  '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <Stack.Screen
            name="Flow"
            component={FlowScreen}
            options={{
              headerShown:      true,
              title:            'Message Journey',
              headerStyle:      { backgroundColor: '#1565C0' },
              headerTintColor:  '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <Stack.Screen
            name="Feedback"
            component={FeedbackScreen}
            options={{
              headerShown:      true,
              title:            'Rate Service',
              headerStyle:      { backgroundColor: '#F57F17' },
              headerTintColor:  '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <Stack.Screen
            name="DisputeDemo"
            component={DisputeDemoScreen}
            options={{
              headerShown:      true,
              title:            'Dispute',
              headerStyle:      { backgroundColor: '#BF360C' },
              headerTintColor:  '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
