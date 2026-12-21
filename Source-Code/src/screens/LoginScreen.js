import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validation';
import theme from '../theme/theme';

export default function LoginScreen({ navigation }) {
  const { login, rememberedEmail } = useAuth();
  const [email, setEmail] = useState(rememberedEmail || '');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (rememberedEmail && !email) {
      setEmail(rememberedEmail);
    }
  }, [rememberedEmail]);

  const { errors, isValid } = validateLoginForm({ email, password });

  async function handleLogin() {
    setTouched({ email: true, password: true });
    if (!isValid) return;

    setSubmitting(true);
    const result = await login({ email, password });
    setSubmitting(false);

    if (!result.ok) {
      Alert.alert('Login Failed', result.error);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to continue your weekly well-being check-in.
          </Text>

          <AppTextInput
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (!touched.email) setTouched((t) => ({ ...t, email: true }));
            }}
            placeholder="you@example.com"
            keyboardType="email-address"
            error={touched.email ? errors.email : ''}
          />

          <AppTextInput
            label="Password"
            icon="lock-closed-outline"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (!touched.password) setTouched((t) => ({ ...t, password: true }));
            }}
            placeholder="Enter your password"
            secureTextEntry
            error={touched.password ? errors.password : ''}
          />

          <AppButton
            title="Login"
            onPress={handleLogin}
            disabled={!isValid}
            loading={submitting}
            style={styles.button}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('Register')}
            style={styles.linkContainer}
          >
            <Text style={styles.linkText}>
              New here? <Text style={styles.linkHighlight}>Register</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
  },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.mutedText,
    marginBottom: theme.spacing.xl,
  },
  button: {
    marginTop: theme.spacing.sm,
  },
  linkContainer: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
  },
  linkText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
  },
  linkHighlight: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
