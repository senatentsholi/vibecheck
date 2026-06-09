import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Alert, Image, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import CustomButton from '../../components/CustomButton';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import { pickImageAsset } from '../../utils/pickImageAsset';

export default function ProfileScreen({ navigate }) {
  const { user, updateUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [updatingPhoto, setUpdatingPhoto] = useState(false);
  const [updatingMode, setUpdatingMode] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateUser({ name: name.trim() || user.name });
      Alert.alert('Profile saved', 'Your profile has been updated.');
    } catch (error) {
      Alert.alert('Could not save profile', error?.response?.data?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const chooseAvatar = async () => {
    setUpdatingPhoto(true);
    try {
      const asset = await pickImageAsset();
      if (asset?.denied) {
        Alert.alert('Permission needed', 'Please allow photo access to update your profile picture.');
        return;
      }
      if (!asset) return;
      await updateUser({
        avatarBase64: asset.base64,
        avatarContentType: asset.mimeType,
      });
      Alert.alert('Profile photo saved', 'Your profile picture has been updated.');
    } catch (error) {
      Alert.alert('Could not update photo', error?.response?.data?.message || 'Please try again.');
    } finally {
      setUpdatingPhoto(false);
    }
  };

  const deleteAvatar = async () => {
    setUpdatingPhoto(true);
    try {
      await updateUser({ avatarUrl: '' });
      Alert.alert('Profile photo deleted', 'Your profile picture has been removed.');
    } catch (error) {
      Alert.alert('Could not delete photo', error?.response?.data?.message || 'Please try again.');
    } finally {
      setUpdatingPhoto(false);
    }
  };

  const toggleProfessionalMode = async (enabled) => {
    setUpdatingMode(true);
    try {
      await updateUser({ professionalMode: enabled });
      Alert.alert(enabled ? 'Professional mode on' : 'Normal mode on', enabled ? 'You can now create and manage events.' : 'Organizer tools are hidden.');
    } catch (error) {
      Alert.alert('Could not update mode', error?.response?.data?.message || 'Please try again.');
    } finally {
      setUpdatingMode(false);
    }
  };

  const signOut = async () => {
    await logout();
    navigate({ name: 'login' });
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
          ) : (
            <MaterialCommunityIcons name="account" size={36} color={colors.text} />
          )}
        </View>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{user?.name || 'VibeCheck user'}</Text>
          <Text style={styles.meta}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.muted} style={styles.input} />
        <View style={styles.photoActions}>
          <Pressable onPress={chooseAvatar} disabled={updatingPhoto} style={styles.photoButton}>
            <Text style={styles.photoButtonText}>{updatingPhoto ? 'Updating...' : user?.avatarUrl ? 'Change photo' : 'Add photo'}</Text>
          </Pressable>
          {user?.avatarUrl ? (
            <Pressable onPress={deleteAvatar} disabled={updatingPhoto} style={[styles.photoButton, styles.deletePhotoButton]}>
              <Text style={[styles.photoButtonText, styles.deletePhotoText]}>Delete photo</Text>
            </Pressable>
          ) : null}
        </View>
        <CustomButton title={saving ? 'Saving...' : 'Save profile'} onPress={save} disabled={saving} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Tools</Text>
        <View style={styles.modeRow}>
          <View style={styles.modeCopy}>
            <Text style={styles.rowText}>Professional mode</Text>
            <Text style={styles.modeMeta}>{user?.professionalMode ? 'Create and manage your events' : 'Normal event discovery account'}</Text>
          </View>
          <Switch
            value={Boolean(user?.professionalMode)}
            onValueChange={toggleProfessionalMode}
            disabled={updatingMode}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.text}
          />
        </View>
        {user?.professionalMode ? (
          <Pressable onPress={() => navigate({ name: 'organizer' })} style={styles.row}>
            <MaterialCommunityIcons name="view-dashboard-outline" size={22} color={colors.secondary} />
            <Text style={styles.rowText}>Organizer dashboard</Text>
          </Pressable>
        ) : (
          <View style={styles.row}>
            <MaterialCommunityIcons name="ticket-outline" size={22} color={colors.secondary} />
            <Text style={styles.rowText}>Guest account</Text>
          </View>
        )}
        <Pressable onPress={signOut} style={styles.row}>
          <MaterialCommunityIcons name="logout" size={22} color={colors.danger} />
          <Text style={[styles.rowText, styles.logout]}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: -20,
    marginTop: -20,
    paddingHorizontal: 20,
    paddingTop: 34,
    paddingBottom: 32,
    backgroundColor: colors.primary,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
  },
  meta: {
    color: colors.text,
    opacity: 0.76,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    gap: 12,
    borderRadius: 22,
    padding: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  input: {
    minHeight: 48,
    borderRadius: 15,
    paddingHorizontal: 14,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
  },
  photoButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoButtonText: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '900',
  },
  deletePhotoButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  deletePhotoText: {
    color: '#FCA5A5',
  },
  modeRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  modeCopy: {
    flex: 1,
  },
  modeMeta: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  logout: {
    color: colors.danger,
  },
});
