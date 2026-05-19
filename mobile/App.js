import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './screens/HomeScreen';
import AgentTraceScreen from './screens/AgentTraceScreen';
import BookingConfirmationScreen from './screens/BookingConfirmationScreen';
import DisputeDemoScreen from './screens/DisputeDemoScreen';
import FeedbackScreen from './screens/FeedbackScreen';
import FlowScreen from './screens/FlowScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#1B5E20' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold', fontSize: 18 },
          contentStyle: { backgroundColor: '#FAFAFA' },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'RozgaarAI' }}
        />
        <Stack.Screen
          name="AgentTrace"
          component={AgentTraceScreen}
          options={{ title: 'Agent Trace' }}
        />
        <Stack.Screen
          name="BookingConfirmation"
          component={BookingConfirmationScreen}
          options={{ title: 'Booking Confirmed' }}
        />
        <Stack.Screen
          name="DisputeDemo"
          component={DisputeDemoScreen}
          options={{ title: 'Dispute Demo' }}
        />
        <Stack.Screen
          name="Feedback"
          component={FeedbackScreen}
          options={{ title: 'Rate Service' }}
        />
        <Stack.Screen
          name="Flow"
          component={FlowScreen}
          options={{ title: 'Message Journey' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
