import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text } from 'react-native';
import colors from '../constants/colors';
import { getCategoryIcon } from '../utils/uiMeta';

export default function CategoryChip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.active]}>
      <MaterialCommunityIcons
        name={getCategoryIcon(label)}
        size={15}
        color={active ? colors.text : colors.muted}
      />
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(30, 41, 59, 0.78)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 8,
  },
  active: {
    backgroundColor: colors.primary,
    borderColor: colors.secondary,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  activeLabel: {
    color: colors.text,
  },
});
