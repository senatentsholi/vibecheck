import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, Text, View } from 'react-native';
import colors from '../constants/colors';

export default function EmptyState({ icon = 'calendar-search', title, body }) {
  return (
    <View style={styles.wrap}>
      <MaterialCommunityIcons name={icon} size={34} color={colors.secondary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(30, 41, 59, 0.72)',
    borderRadius: 20,
    padding: 22,
  },
  title: {
    marginTop: 10,
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  body: {
    marginTop: 6,
    color: colors.muted,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
});
