import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import BrandMark from '../../components/BrandMark';
import CustomButton from '../../components/CustomButton';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { validateLogin } from '../../utils/validators';

export default function LoginScreen({ navigate }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: 'demo@vibecheck.app', password: 'password' });
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    const errors = validateLogin(form);
    if (Object.keys(errors).length) {
      Alert.alert('Check your details', Object.values(errors)[0]);
      return;
    }
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (error) {
      Alert.alert('Login failed', error?.response?.data?.message || 'Start the backend or create a new account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <BrandMark subtitle="Find events, grab tickets, and keep the night organized." />
      <View style={styles.card}>
        <Text style={styles.title}>Welcome back</Text>
        <TextInput
          value={form.email}
          onChangeText={(value) => update('email', value)}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Email"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        <TextInput
          value={form.password}
          onChangeText={(value) => update('password', value)}
          secureTextEntry
          placeholder="Password"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        <CustomButton title={submitting ? 'Signing in...' : 'Sign in'} onPress={submit} disabled={submitting} />
        <Pressable onPress={() => navigate({ name: 'register' })} style={styles.switch}>
          <Text style={styles.switchText}>Create an account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minHeight: 720,
    justifyContent: 'center',
    padding: 22,
    gap: 24,
    backgroundColor: colors.background,
  },
  card: {
    gap: 14,
    borderRadius: 24,
    padding: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
  },
  input: {
    minHeight: 50,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  switch: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchText: {
    color: colors.secondary,
    fontSize: 14,
    fontWeight: '900',
  },
});
