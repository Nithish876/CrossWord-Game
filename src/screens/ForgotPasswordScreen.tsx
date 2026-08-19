import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { CustomButton } from '../components/common/CustomButton';
import { FONTS } from '../theme/theme';

export const ForgotPasswordScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { sendPasswordReset } = useAuth();
  const { theme } = useSettings();

  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const handleReset = async () => {
    setStatusMsg(null);
    const res = await sendPasswordReset(email);
    if (res.success) {
      setStatusMsg({
        text: res.message || 'Password reset link has been dispatched to your email!',
        isError: false,
      });
    } else {
      setStatusMsg({ text: res.message || 'Failed to dispatch reset link.', isError: true });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={theme.primaryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBadge}
            >
              <Ionicons name="key-outline" size={32} color="#0B0F19" />
            </LinearGradient>
            <Text style={[styles.title, { color: theme.text }]}>Reset Password</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Enter your registered email address and we'll send a recovery link
            </Text>
          </View>

          {/* Status Alert */}
          {statusMsg ? (
            <View
              style={[
                styles.statusBanner,
                {
                  borderColor: statusMsg.isError ? theme.error : theme.success,
                  backgroundColor: statusMsg.isError
                    ? 'rgba(239, 68, 68, 0.15)'
                    : 'rgba(0, 245, 155, 0.15)',
                },
              ]}
            >
              <Ionicons
                name={statusMsg.isError ? 'alert-circle' : 'checkmark-circle'}
                size={18}
                color={statusMsg.isError ? theme.error : theme.success}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: statusMsg.isError ? theme.error : theme.success },
                ]}
              >
                {statusMsg.text}
              </Text>
            </View>
          ) : null}

          {/* Form Card */}
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Email Address</Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: theme.surfaceSubtle, borderColor: theme.border },
                ]}
              >
                <Ionicons name="mail-outline" size={20} color={theme.textMuted} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="name@example.com"
                  placeholderTextColor={theme.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <CustomButton
              title="Send Reset Instructions"
              onPress={handleReset}
              variant="primary"
              size="large"
              style={{ marginTop: 6 }}
            />
          </View>

          {/* Back to Login */}
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={16} color={theme.primary} />
            <Text style={[styles.backBtnText, { color: theme.primary }]}>Back to Sign In</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
    gap: 20,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    width: '100%',
  },
  statusText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    flex: 1,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    gap: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
  },
  backBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
});
