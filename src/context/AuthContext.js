import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';

const AuthContext = createContext(null);

function normalizeUser(user) {
  if (!user) return null;
  return {
    interests: [],
    professionalMode: false,
    avatarUrl: '',
    role: 'user',
    ...user,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const [storedUser, token] = await Promise.all([
          AsyncStorage.getItem('vibecheck:user'),
          AsyncStorage.getItem('vibecheck:token'),
        ]);
        if (!storedUser || !token) return;
        setUser(normalizeUser(JSON.parse(storedUser)));
        const remoteUser = normalizeUser(await profileService.getMe());
        setUser(remoteUser);
        await AsyncStorage.setItem('vibecheck:user', JSON.stringify(remoteUser));
      } catch (error) {
        await AsyncStorage.multiRemove(['vibecheck:token', 'vibecheck:user']);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const session = await authService.login({ email, password });
        const nextUser = normalizeUser(session.user);
        setUser(nextUser);
        await AsyncStorage.setItem('vibecheck:user', JSON.stringify(nextUser));
      },
      register: async ({ name, email, role, password }) => {
        const session = await authService.register({ name, email, role, password });
        const nextUser = normalizeUser(session.user);
        setUser(nextUser);
        await AsyncStorage.setItem('vibecheck:user', JSON.stringify(nextUser));
      },
      updateUser: async (updates) => {
        const nextUser = normalizeUser(await profileService.updateMe(updates));
        setUser(nextUser);
        await AsyncStorage.setItem('vibecheck:user', JSON.stringify(nextUser));
        return nextUser;
      },
      logout: async () => {
        setUser(null);
        await authService.logout();
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
