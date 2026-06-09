import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import CustomButton from '../../components/CustomButton';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { chatService } from '../../services/chatService';
import { formatDate, formatTime } from '../../utils/helpers';

export default function EventChatScreen({ eventId, participantId, participantName, navigate }) {
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  const refresh = async () => {
    const room = await chatService.getRoom(eventId, participantId);
    setEvent(room.event);
    setMessages(room.messages);
  };

  useEffect(() => {
    refresh().catch(() => {});
    const timer = setInterval(() => {
      refresh().catch(() => {});
    }, 3000);
    return () => clearInterval(timer);
  }, [eventId, participantId]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd?.({ animated: true });
  }, [messages]);

  const send = async () => {
    const message = text.trim();
    if (!message) return;
    setText('');
    try {
      await chatService.sendMessage(eventId, message, participantId ? { recipientId: participantId, recipientName: participantName } : undefined);
      await refresh();
    } catch (error) {
      Alert.alert('Message failed', 'Please try again.');
    }
  };

  const backRoute = participantId ? { name: 'messages' } : { name: 'eventDetails', eventId };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Pressable onPress={() => navigate(backRoute)} style={styles.back}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{participantName || event?.title || 'Event chat'}</Text>
          <Text style={styles.sub}>{event ? `${event.title} - ${formatDate(event.date)} at ${formatTime(event.date)}` : 'Organizer conversation'}</Text>
        </View>
      </View>

      <ScrollView ref={scrollRef} style={styles.thread} contentContainerStyle={styles.threadContent} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
        {messages.map((message) => {
          const mine = message.senderId === user.id;
          return (
            <View key={message.id} style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
              <Text style={styles.sender}>{mine ? 'You' : message.senderName || 'Organizer'}</Text>
              <Text style={styles.body}>{message.text}</Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.composer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Ask about tickets, reservations, or event details..."
          placeholderTextColor={colors.muted}
          style={styles.input}
          multiline
        />
        <CustomButton title="Send" onPress={send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 22, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  thread: { flex: 1 },
  threadContent: { gap: 10, paddingVertical: 6 },
  bubble: { maxWidth: '85%', borderRadius: 18, padding: 12, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  sender: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '800' },
  body: { color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  composer: { gap: 10 },
  input: { minHeight: 88, borderRadius: 18, backgroundColor: colors.input, borderWidth: 1, borderColor: colors.border, color: colors.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontWeight: '700', textAlignVertical: 'top' },
});
