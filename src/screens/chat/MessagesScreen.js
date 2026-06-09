import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../../components/EmptyState';
import colors from '../../constants/colors';
import { chatService } from '../../services/chatService';
import { formatDate } from '../../utils/helpers';

export default function MessagesScreen({ navigate }) {
  const [conversations, setConversations] = useState([]);

  const refresh = useCallback(async () => {
    const nextConversations = await chatService.listConversations();
    setConversations(nextConversations);
  }, []);

  useEffect(() => {
    refresh().catch(() => {});
    const timer = setInterval(() => refresh().catch(() => {}), 4000);
    return () => clearInterval(timer);
  }, [refresh]);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <Pressable onPress={() => refresh().catch(() => {})} style={styles.refresh}>
          <MaterialCommunityIcons name="refresh" size={18} color={colors.text} />
        </Pressable>
      </View>
      {conversations.length ? (
        <View style={styles.list}>
          {conversations.map((conversation) => (
            <Pressable
              key={conversation.id}
              onPress={() => navigate({ name: 'chat', eventId: conversation.event.id, participantId: conversation.participantId, participantName: conversation.participantName })}
              style={({ pressed }) => [styles.item, conversation.unread && styles.unread, pressed && styles.pressed]}
            >
              <View style={styles.iconWrap}>
                <MaterialCommunityIcons name="message-text-outline" size={21} color={colors.secondary} />
              </View>
              <View style={styles.copy}>
                <View style={styles.row}>
                  <Text numberOfLines={1} style={styles.name}>{conversation.participantName}</Text>
                  <Text style={styles.date}>{conversation.lastMessage?.createdAt ? formatDate(conversation.lastMessage.createdAt) : ''}</Text>
                </View>
                <Text numberOfLines={1} style={styles.event}>{conversation.event.title}</Text>
                <Text numberOfLines={1} style={styles.preview}>{conversation.lastMessage?.text || 'Start the conversation'}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <EmptyState icon="message-outline" title="No messages yet" body="Messages with organizers will appear here when a conversation starts." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  refresh: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 12 },
  item: { flexDirection: 'row', gap: 12, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 14 },
  unread: { borderColor: colors.secondary },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  iconWrap: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(34, 211, 238, 0.12)', alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 4, minWidth: 0 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  name: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '900' },
  date: { color: colors.muted, fontSize: 11, fontWeight: '800' },
  event: { color: colors.secondary, fontSize: 12, fontWeight: '800' },
  preview: { color: colors.muted, fontSize: 13, fontWeight: '600' },
});
