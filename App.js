import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { EventProvider } from './src/context/EventContext';
import RootNavigator from './src/navigation/RootNavigator';
import { registerForPushNotifications } from './src/services/notificationService';

export default function App() {
  useEffect(() => {
    registerForPushNotifications();
  }, []);

  return (
    <AuthProvider>
      <EventProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </EventProvider>
    </AuthProvider>
  );
}
