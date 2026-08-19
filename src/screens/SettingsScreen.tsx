import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';
import { HeaderBar } from '../components/common/HeaderBar';
import { THEMES } from '../theme/theme';
import { FONTS } from '../theme/theme';
import { OnboardingModal } from '../components/common/OnboardingModal';
import { AppSettings } from '../types';

export const SettingsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const {
    settings,
    theme,
    toggleSound,
    toggleMusic,
    toggleHaptics,
    toggleAutoAdvance,
    toggleHighlightRelated,
    setThemeId,
  } = useSettings();

  const { resetAllProgress } = useProgress();
  const { user, isAuthenticated, logout } = useAuth();
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  const handleOpenPortfolio = async () => {
    const url = 'https://nithishdev-five.vercel.app/';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(url);
      }
    } catch {
      // Fallback
    }
  };

  const handleResetData = () => {
    Alert.alert(
      'Reset All Progress?',
      'This will erase your stars, coins, solved puzzles, and achievements. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            await resetAllProgress();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <HeaderBar />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Title */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Settings & Audio</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Customize audio effects, vibrations, and appearance
          </Text>
        </View>

        {/* Player Account Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Player Account</Text>
          {isAuthenticated && user ? (
            <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, paddingVertical: 14 }]}>
              <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                  <View style={[styles.iconCircle, { backgroundColor: user?.avatarColor || theme.primary }]}>
                    <Ionicons name={(user?.avatarIcon as any) || 'person'} size={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.settingTextGroup}>
                    <Text style={[styles.settingLabel, { color: theme.text }]}>{user.username}</Text>
                    <Text style={[styles.settingSub, { color: theme.textMuted }]}>{user.email}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={logout}
                  style={[styles.signOutBtn, { borderColor: theme.border }]}
                >
                  <Text style={[styles.signOutText, { color: theme.error }]}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation?.navigate('Login')}
              style={[styles.authPromoCard, { backgroundColor: theme.surface, borderColor: theme.primary }]}
            >
              <View style={styles.authPromoLeft}>
                <View style={[styles.iconCircle, { backgroundColor: theme.primaryGlow }]}>
                  <Ionicons name="person-add" size={20} color={theme.primary} />
                </View>
                <View>
                  <Text style={[styles.authPromoTitle, { color: theme.text }]}>Sign In / Register</Text>
                  <Text style={[styles.authPromoSub, { color: theme.textSecondary }]}>
                    Sync your cloud progress & get +50 free diamonds
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Profile & Avatar Quick Customizer Card */}
        <View style={styles.section}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation?.navigate('Profile')}
            style={[styles.authPromoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.authPromoLeft}>
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor: user?.avatarColor || theme.primary,
                  },
                ]}
              >
                <Ionicons name={(user?.avatarIcon as any) || 'person-outline'} size={20} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.authPromoTitle, { color: theme.text }]}>
                  Customize Avatar & Status
                </Text>
                <Text style={[styles.authPromoSub, { color: theme.textSecondary }]} numberOfLines={1}>
                  "{user?.dailyStatus || 'Set your daily thought cloud status'}"
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Audio & Haptics Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Sound & Vibrations</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {/* Sound FX */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(0, 229, 255, 0.15)' }]}>
                  <Ionicons name="volume-high" size={20} color={theme.primary} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Sound Effects</Text>
                  <Text style={[styles.settingSub, { color: theme.textMuted }]}>
                    Key clicks, chime chords & fanfare
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.soundEnabled}
                onValueChange={toggleSound}
                trackColor={{ false: '#334155', true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            {/* Ambient Music */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(138, 43, 226, 0.15)' }]}>
                  <Ionicons name="musical-notes" size={20} color={theme.secondary} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Ambient Music</Text>
                  <Text style={[styles.settingSub, { color: theme.textMuted }]}>
                    Relaxing background puzzle soundtrack
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.musicEnabled}
                onValueChange={toggleMusic}
                trackColor={{ false: '#334155', true: theme.secondary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            {/* Haptic Vibrations */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 0, 122, 0.15)' }]}>
                  <Ionicons name="phone-portrait" size={20} color={theme.accent} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Haptic Vibrations</Text>
                  <Text style={[styles.settingSub, { color: theme.textMuted }]}>
                    Tactile pulses on typing & solving
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.hapticsEnabled}
                onValueChange={toggleHaptics}
                trackColor={{ false: '#334155', true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>
 
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Gameplay Preferences</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
       
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(0, 245, 155, 0.15)' }]}>
                  <Ionicons name="arrow-forward" size={20} color={theme.success} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Auto-Advance Cursor</Text>
                  <Text style={[styles.settingSub, { color: theme.textMuted }]}>
                    Move to next square after entering letter
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.autoAdvance}
                onValueChange={toggleAutoAdvance}
                trackColor={{ false: '#334155', true: theme.success }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />
 
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 215, 0, 0.15)' }]}>
                  <Ionicons name="color-wand" size={20} color={theme.gold} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Highlight Clue Word</Text>
                  <Text style={[styles.settingSub, { color: theme.textMuted }]}>
                    Glow all squares of the active clue
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.highlightRelatedCells}
                onValueChange={toggleHighlightRelated}
                trackColor={{ false: '#334155', true: theme.gold }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>
 
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Visual Themes</Text>
          <View style={styles.themeGrid}>
            {Object.values(THEMES).map((t) => {
              const isSelected = settings.themeId === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.85}
                  onPress={() => setThemeId(t.id as AppSettings['themeId'])}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: t.surface,
                      borderColor: isSelected ? t.primary : t.border,
                      borderWidth: isSelected ? 2 : 1,
                      shadowColor: isSelected ? t.primaryGlow : 'transparent',
                    },
                  ]}
                >
                  <LinearGradient
                    colors={t.primaryGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.themeColorBar}
                  />
                  <View style={styles.themeCardContent}>
                    <Text style={[styles.themeName, { color: t.text }]}>{t.name}</Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color={t.primary} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

       
        <View style={styles.section}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsOnboardingOpen(true)}
            style={[styles.howToPlayHeader, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="help-circle-outline" size={22} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>How to Play & Guide</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: theme.primary }}>Open Guide</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textSecondary}
              />
            </View>
          </TouchableOpacity>
        </View>
 
        <View style={styles.section}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleResetData}
            style={[styles.resetBtn, { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: theme.error }]}
          >
            <Ionicons name="trash-outline" size={18} color={theme.error} />
            <Text style={[styles.resetBtnText, { color: theme.error }]}>Reset All Game Progress</Text>
          </TouchableOpacity>
        </View>
 
        <LinearGradient
          colors={theme.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.developerCard, { borderColor: theme.border, shadowColor: theme.primaryGlow }]}
        >
          <View style={styles.developerHeader}>
            <View style={[styles.logoIconCircle, { borderColor: theme.primary, backgroundColor: 'rgba(0, 229, 255, 0.15)' }]}>
              <Ionicons name="grid" size={24} color={theme.primary} />
            </View>
            <View>
              <Text style={[styles.appName, { color: theme.text }]}>WordPulse / CrossQuest</Text>
              <Text style={[styles.appVersion, { color: theme.textMuted }]}>Version 1.0.0 • 60 FPS Engine</Text>
            </View>
          </View>
 
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOpenPortfolio}
            style={styles.portfolioBtnWrapper}
          >
            <LinearGradient
              colors={theme.primaryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.portfolioBtn}
            >
              <View style={styles.portfolioBtnContent}>
                <Ionicons name="globe-outline" size={20} color="#FFFFFF" />
                <Text style={[styles.portfolioBtnText, { color: '#FFFFFF' }]}>Visit Developer Portfolio</Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>

          {/* Made with ❤️ by Nithish */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleOpenPortfolio}
            style={styles.loveFooter}
          >
            <Text style={[styles.madeWithText, { color: theme.textSecondary }]}>
              Made with
            </Text>
            <Ionicons name="heart" size={18} color="#FF007A" style={styles.heartIcon} />
            <Text style={[styles.madeWithText, { color: theme.textSecondary }]}>
              by <Text style={[styles.authorName, { color: theme.primary }]}>Nithish</Text>
            </Text>
          </TouchableOpacity>

          <Text style={[styles.linkUrlText, { color: theme.textMuted }]}>
            https://nithishdev-five.vercel.app/
          </Text>
        </LinearGradient>
      </ScrollView>

      {/* Onboarding / Tutorial Modal */}
      <OnboardingModal
        visible={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  header: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 17,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextGroup: {
    flex: 1,
  },
  settingLabel: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  settingSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    width: '100%',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  themeCard: {
    flex: 1,
    minWidth: '46%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  themeColorBar: {
    height: 36,
  },
  themeCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  themeName: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  howToPlayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  howToPlayBody: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginTop: -4,
  },
  ruleText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  resetBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  developerCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
    marginTop: 8,
  },
  developerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  logoIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  appVersion: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    marginTop: 2,
  },
  portfolioBtnWrapper: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  portfolioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  portfolioBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  portfolioBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#0B0F19',
  },
  loveFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  madeWithText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  heartIcon: {
    marginHorizontal: 1,
  },
  authorName: {
    fontFamily: FONTS.bold,
  },
  linkUrlText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  authPromoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  authPromoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  authPromoTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  authPromoSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    marginTop: 2,
  },
  signOutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  signOutText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
});
