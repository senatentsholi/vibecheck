import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import CustomButton from '../../components/CustomButton';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { validateRegister } from '../../utils/validators';

export default function RegisterScreen({ navigate }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    const errors = validateRegister(form);
    if (Object.keys(errors).length) {
      Alert.alert('Check your details', Object.values(errors)[0]);
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
    } catch (error) {
      Alert.alert('Registration failed', error?.response?.data?.message || 'Please make sure the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Pressable onPress={() => navigate({ name: 'login' })}>
          <Text style={styles.back}>Back</Text>
        </Pressable>
        <Text style={styles.title}>Create account</Text>
      </View>
      <View style={styles.card}>
        <TextInput value={form.name} onChangeText={(value) => update('name', value)} placeholder="Full name" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput value={form.email} onChangeText={(value) => update('email', value)} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput value={form.password} onChangeText={(value) => update('password', value)} secureTextEntry placeholder="Password" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput value={form.confirmPassword} onChangeText={(value) => update('confirmPassword', value)} secureTextEntry placeholder="Confirm password" placeholderTextColor={colors.muted} style={styles.input} />
        <View style={styles.roles}>
          {['user', 'organizer'].map((role) => (
            <Pressable key={role} onPress={() => update('role', role)} style={[styles.role, form.role === role && styles.roleActive]}>
              <Text style={[styles.roleText, form.role === role && styles.roleTextActive]}>{role === 'user' ? 'Guest' : 'Organizer'}</Text>
            </Pressable>
          ))}
        </View>
        <CustomButton title={submitting ? 'Creating...' : 'Create account'} onPress={submit} disabled={submitting} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minHeight: 720,
    padding: 22,
    justifyContent: 'center',
    gap: 20,
    backgroundColor: colors.background,
  },
  header: {
    gap: 10,
  },
  back: {
    color: colors.muted,
    fontWeight: '900',
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  card: {
    gap: 14,
    borderRadius: 24,
    padding: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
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
  roles: {
    flexDirection: 'row',
    gap: 10,
  },
  role: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
  },
  roleActive: {
    backgroundColor: colors.primary,
    borderColor: colors.secondary,
  },
  roleText: {
    color: colors.muted,
    fontWeight: '900',
  },
  roleTextActive: {
    color: colors.text,
  },
});
