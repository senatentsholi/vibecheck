import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import colors from '../constants/colors';

const tabs = [
  { key: 'home', label: 'Home', icon: 'home-variant-outline' },
  { key: 'discover', label: 'Discover', icon: 'compass-outline' },
  { key: 'tickets', label: 'Tickets', icon: 'ticket-confirmation-outline' },
  { key: 'messages', label: 'Messages', icon: 'message-text-outline' },
  { key: 'alerts', label: 'Alerts', icon: 'bell-outline' },
  { key: 'profile', label: 'Profile', icon: 'account-outline' },
];

export default function MainTabs({ routeName, unread, navigate }) {
  return (
    <View style={styles.tabs}>
      {tabs.map((tab) => {
        const active = routeName === tab.key;
        const showBadge = tab.key === 'alerts' && unread > 0;
        return (
          <Pressable key={tab.key} onPress={() => navigate({ name: tab.key })} style={styles.tab}>
            <View>
              <MaterialCommunityIcons name={tab.icon} size={22} color={active ? colors.secondary : colors.muted} />
              {showBadge ? <Text style={styles.badge}>{unread}</Text> : null}
            </View>
            <Text style={[styles.tabLabel, active && styles.activeLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const mainTabKeys = tabs.map((tab) => tab.key);

const styles = StyleSheet.create({
  tabs: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 68,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(38, 32, 48, 0.96)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    boxShadow: '0 -10px 22px rgba(0,0,0,0.28)',
  },
  tab: {
    alignItems: 'center',
    gap: 4,
    minWidth: 48,
  },
  tabLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
  },
  activeLabel: {
    color: colors.text,
  },
  badge: {
    position: 'absolute',
    right: -12,
    top: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    color: colors.text,
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 18,
  },
});
