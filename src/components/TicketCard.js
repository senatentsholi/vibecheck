import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import colors from '../constants/colors';
import { formatDate, formatTime, money } from '../utils/helpers';
import { getTicketStatusMeta } from '../utils/uiMeta';

export default function TicketCard({ ticket, event, onDownload, compact = false }) {
  const status = getTicketStatusMeta(ticket.status);
  const eventDate = ticket.eventDate || event?.date;
  const readableDate = eventDate ? formatDate(eventDate) : 'Date pending';
  const readableTime = eventDate ? formatTime(eventDate) : 'Time pending';

  return (
    <View style={[styles.card, compact && styles.compact]}>
      <View style={styles.header}>
        <View style={styles.ticketLabel}>
          <MaterialCommunityIcons name="ticket-confirmation" size={16} color={colors.text} />
          <Text style={styles.ticketText}>{ticket.tierName || 'Digital ticket'}</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: `${status.color}22` }]}>
          <MaterialCommunityIcons name={status.icon} size={14} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      <Text style={styles.eventTitle}>{event?.title || ticket.eventTitle || 'Event ticket'}</Text>
      <Text style={styles.meta}>{readableDate} - {readableTime}</Text>
      <Text style={styles.meta}>{ticket.eventVenue || event?.venue || 'Venue details unavailable'}</Text>
      <Text style={styles.price}>{money(ticket.price)} paid</Text>

      <View style={styles.row}>
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Guest</Text>
          <Text style={styles.blockValue}>{ticket.userName || 'Guest'}</Text>
        </View>
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Ticket ID</Text>
          <Text style={styles.blockValue}>{ticket.code}</Text>
        </View>
      </View>

      <View style={styles.qrWrap}>
        <View style={styles.qr}>
          <MaterialCommunityIcons name="qrcode-scan" size={34} color={colors.background} />
        </View>
        <View style={styles.qrMeta}>
          <Text style={styles.qrLabel}>Scan or reference this ticket ID at the door.</Text>
          <Text style={styles.qrCode}>{ticket.code}</Text>
        </View>
      </View>

      {onDownload ? (
        <Pressable onPress={onDownload} style={({ pressed }) => [styles.download, pressed && styles.pressed]}>
          <MaterialCommunityIcons name="download" size={18} color={colors.text} />
          <Text style={styles.downloadText}>Download Ticket</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, backgroundColor: colors.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 16, gap: 12 },
  compact: { padding: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  ticketLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ticketText: { color: colors.text, fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { fontSize: 11, fontWeight: '900' },
  eventTitle: { color: colors.text, fontSize: 20, fontWeight: '900' },
  meta: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  price: { color: colors.secondary, fontSize: 13, fontWeight: '900' },
  row: { flexDirection: 'row', gap: 12 },
  block: { flex: 1, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, padding: 12, gap: 4 },
  blockLabel: { color: colors.muted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  blockValue: { color: colors.text, fontSize: 13, fontWeight: '800' },
  qrWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, padding: 12 },
  qr: { width: 68, height: 68, borderRadius: 18, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  qrMeta: { flex: 1, gap: 4 },
  qrLabel: { color: colors.muted, fontSize: 12, lineHeight: 18, fontWeight: '600' },
  qrCode: { color: colors.text, fontSize: 14, fontWeight: '900', letterSpacing: 1.1 },
  download: { minHeight: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, flexDirection: 'row', gap: 8 },
  downloadText: { color: colors.text, fontSize: 14, fontWeight: '900' },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
