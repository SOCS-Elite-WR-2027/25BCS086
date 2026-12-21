import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const USERS_KEY = '@burnoutradar_users';
const CURRENT_USER_KEY = 'burnoutradar_current_user';
const REMEMBERED_EMAIL_KEY = '@burnoutradar_remembered_email';

const AuthContext = createContext(null);

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

async function saveSession(sessionUser) {
  const payload = JSON.stringify(sessionUser);
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(`@${CURRENT_USER_KEY}`, payload);
  } else {
    await SecureStore.setItemAsync(CURRENT_USER_KEY, payload);
  }
}

async function loadSession() {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(`@${CURRENT_USER_KEY}`);
  }
  return SecureStore.getItemAsync(CURRENT_USER_KEY);
}

async function clearSession() {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(`@${CURRENT_USER_KEY}`);
  } else {
    await SecureStore.deleteItemAsync(CURRENT_USER_KEY);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [rememberedEmail, setRememberedEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      try {
        const [rawSession, savedEmail] = await Promise.all([
          loadSession(),
          AsyncStorage.getItem(REMEMBERED_EMAIL_KEY),
        ]);
        if (mounted) {
          if (savedEmail) setRememberedEmail(savedEmail);
          if (rawSession) setUser(JSON.parse(rawSession));
        }
      } catch (err) {
        console.warn('Failed to restore session:', err);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }
    restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  async function register({ name, email, password }) {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const rawUsers = await AsyncStorage.getItem(USERS_KEY);
      const users = rawUsers ? JSON.parse(rawUsers) : [];

      const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return { ok: false, error: 'Email already registered.' };
      }

      const salt = `salt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const passwordHash = await hashPassword(password, salt);

      const newUser = {
        id: `user_${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        salt,
        passwordHash,
      };

      const updatedUsers = [...users, newUser];
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      await AsyncStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
      setRememberedEmail(normalizedEmail);

      const sessionUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      };
      await saveSession(sessionUser);
      setUser(sessionUser);
      return { ok: true };
    } catch (err) {
      console.warn('Registration error:', err);
      return { ok: false, error: 'Unable to register. Please try again.' };
    }
  }

  async function login({ email, password }) {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const rawUsers = await AsyncStorage.getItem(USERS_KEY);
      const users = rawUsers ? JSON.parse(rawUsers) : [];

      const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!found) {
        return { ok: false, error: 'No account found with this email.' };
      }

      let isMatch = false;
      if (found.passwordHash && found.salt) {
        const candidateHash = await hashPassword(password, found.salt);
        isMatch = candidateHash === found.passwordHash;
      } else if (found.password) {
        // Backwards compatibility for any legacy local record
        isMatch = found.password === password;
      }

      if (!isMatch) {
        return { ok: false, error: 'Wrong password.' };
      }

      await AsyncStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
      setRememberedEmail(normalizedEmail);

      const sessionUser = {
        id: found.id,
        name: found.name,
        email: found.email,
      };
      await saveSession(sessionUser);
      setUser(sessionUser);
      return { ok: true };
    } catch (err) {
      console.warn('Login error:', err);
      return { ok: false, error: 'Unable to log in. Please try again.' };
    }
  }

  async function logout() {
    try {
      await clearSession();
      setUser(null);
    } catch (err) {
      console.warn('Logout error:', err);
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, rememberedEmail, isLoading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
