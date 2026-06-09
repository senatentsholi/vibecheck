import { ActivityIndicator, StyleSheet, View } from 'react-native';
import colors from '../constants/colors';

export default function LoadingSpinner() {
  return (
    <View style={styles.wrap}>
      <ActivityIndicator color={colors.secondary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
