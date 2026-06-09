import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { EventProvider } from './src/context/EventContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <EventProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </EventProvider>
    </AuthProvider>
  );
}
