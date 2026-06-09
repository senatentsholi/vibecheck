import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useMemo, useState } from 'react';
import colors from '../constants/colors';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import LoadingSpinner from '../components/LoadingSpinner';
import HomeScreen from '../screens/home/HomeScreen';
import DiscoverScreen from '../screens/discover/DiscoverScreen';
import TicketsScreen from '../screens/tickets/TicketsScreen';
import AlertsScreen from '../screens/alerts/AlertsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import EventDetailsScreen from '../screens/home/EventDetailsScreen';
import OrganizerDashboard from '../screens/organizer/OrganizerDashboard';
import CreateEventScreen from '../screens/organizer/CreateEventScreen';
import EditEventScreen from '../screens/organizer/EditEventScreen';
import EventChatScreen from '../screens/chat/EventChatScreen';
import MessagesScreen from '../screens/chat/MessagesScreen';
import AuthNavigator from './AuthNavigator';
import MainTabs, { mainTabKeys } from './MainTabs';

export default function RootNavigator() {
  const { user, loading } = useAuth();
  const { notifications } = useEvents();
  const [route, setRoute] = useState({ name: 'home' });

  const unread = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

  if (loading) return <LoadingSpinner />;

  if (!user) {
    return <AuthNavigator route={route} navigate={setRoute} />;
  }

  const openEvent = (event) => setRoute({ name: 'eventDetails', eventId: event.id });
  const openChat = (event) => setRoute({ name: 'chat', eventId: event.id });
  const content = {
    home: <HomeScreen navigate={setRoute} openEvent={openEvent} />,
    discover: <DiscoverScreen openEvent={openEvent} navigate={setRoute} />,
    tickets: <TicketsScreen openEvent={openEvent} />,
    messages: <MessagesScreen navigate={setRoute} />,
    alerts: <AlertsScreen />,
    profile: <ProfileScreen navigate={setRoute} />,
    eventDetails: <EventDetailsScreen eventId={route.eventId} navigate={setRoute} openChat={openChat} />,
    organizer: <OrganizerDashboard navigate={setRoute} openEvent={openEvent} />,
    createEvent: <CreateEventScreen navigate={setRoute} />,
    editEvent: <EditEventScreen eventId={route.eventId} navigate={setRoute} />,
    chat: <EventChatScreen eventId={route.eventId} participantId={route.participantId} participantName={route.participantName} navigate={setRoute} />,
  }[route.name] || <HomeScreen navigate={setRoute} openEvent={openEvent} />;

  const showTabs = mainTabKeys.includes(route.name);

  return (
    <SafeAreaView style={styles.shell}>
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, showTabs && styles.withTabs]} showsVerticalScrollIndicator={false}>
        {content}
      </ScrollView>
      {showTabs ? <MainTabs routeName={route.name} unread={unread} navigate={setRoute} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 28,
  },
  withTabs: {
    paddingBottom: 104,
  },
});
