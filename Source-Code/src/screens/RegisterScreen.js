import React, { useState } from 'react';
import {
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
import { validateRegisterForm } from '../utils/validation';
import theme from '../theme/theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const { errors, isValid } = validateRegisterForm({
    name,
    email,
    password,
    confirmPassword,
  });

  async function handleRegister() {
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    if (!isValid) return;

    setSubmitting(true);
    const result = await register({ name, email, password });
    setSubmitting(false);

    if (!result.ok) {
      Alert.alert('Registration Failed', result.error);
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Start tracking your weekly burnout signals in minutes.
          </Text>

          <AppTextInput
            label="Name"
            icon="person-outline"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (!touched.name) setTouched((t) => ({ ...t, name: true }));
            }}
            placeholder="Your full name"
            autoCapitalize="words"
            error={touched.name ? errors.name : ''}
          />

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
            placeholder="At least 6 characters"
            secureTextEntry
            error={touched.password ? errors.password : ''}
          />

          <AppTextInput
            label="Confirm Password"
            icon="shield-checkmark-outline"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (!touched.confirmPassword) {
                setTouched((t) => ({ ...t, confirmPassword: true }));
              }
            }}
            placeholder="Re-enter your password"
            secureTextEntry
            error={touched.confirmPassword ? errors.confirmPassword : ''}
          />

          <AppButton
            title="Register"
            onPress={handleRegister}
            disabled={!isValid}
            loading={submitting}
            style={styles.button}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={styles.linkContainer}
          >
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkHighlight}>Login</Text>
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
