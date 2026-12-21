import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient
      colors={[theme.colors.background, theme.colors.primaryLight, theme.colors.secondaryLight]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="leaf" size={20} color={theme.colors.white} />
            </View>
            <Text style={styles.brandName}>BurnoutRadar</Text>
          </View>

          <View style={styles.hero}>
            <Image
              source={require('../../assets/welcome-illustration.png')}
              style={styles.illustration}
              resizeMode="contain"
              accessibilityLabel="Calm work-life balance illustration"
            />
            <Text style={styles.title}>Check in with yourself.</Text>
            <Text style={styles.tagline}>
              Understand your stress. Protect your well-being with gentle weekly check-ins.
            </Text>
          </View>

          <View style={styles.actions}>
            <AppButton
              title="Login"
              onPress={() => navigation.navigate('Login')}
            />
            <AppButton
              title="Register"
              variant="outline"
              onPress={() => navigation.navigate('Register')}
            />
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: 0.4,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: 240,
    height: 190,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
  },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  tagline: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.mutedText,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.md,
    lineHeight: 24,
  },
  actions: {
    gap: theme.spacing.sm + 4,
    paddingBottom: theme.spacing.md,
  },
});
