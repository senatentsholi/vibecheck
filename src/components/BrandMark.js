import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, Text, View } from 'react-native';
import colors from '../constants/colors';

export default function BrandMark({ subtitle }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.logo}>
        <MaterialCommunityIcons name="calendar-star" size={30} color={colors.text} />
      </View>
      <Text style={styles.name}>VibeCheck</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    boxShadow: `0 10px 24px ${colors.primary}66`,
  },
  name: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});
