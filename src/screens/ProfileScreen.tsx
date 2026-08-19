import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { RankBadge } from '../components/common/RankBadge';
import { XPProgressBar } from '../components/common/XPProgressBar';
import { FONTS } from '../theme/theme';
import { soundService } from '../services/soundService';
import { hapticsService } from '../services/hapticsService';

const AVATAR_ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  'person-outline',
  'glasses-outline',
  'school-outline',
  'book-outline',
  'pencil-outline',
  'bulb-outline',
  'trophy-outline',
  'medal-outline',
  'ribbon-outline',
  'shield-checkmark-outline',
  'compass-outline',
  'telescope-outline',
  'planet-outline',
  'rocket-outline',
  'flame-outline',
  'heart-outline',
];

const AVATAR_COLORS: string[] = [
  '#0284C7', // Ocean Sky
  '#7C3AED', // Cosmic Purple
  '#059669', // Emerald
  '#D97706', // Amber Gold
  '#DB2777', // Rose
  '#DC2626', // Crimson Focus
  '#1E293B', // Ink Slate
  '#475569', // Charcoal
];

const STATUS_PRESETS: string[] = [
  '☕ Solving daily puzzles',
  '🧠 Mind sharp & ready',
  '🔥 Defending my streak',
  '⚡ 3-Star perfect chaser',
  '🏆 Road to Legendary',
  '📖 Word explorer in action',
];

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, updateProfile, isAuthenticated, logout } = useAuth();
  const { stats, currentRank, achievements } = useProgress();
  const { theme } = useSettings();

  const [username, setUsername] = useState<string>(user?.username || 'Word Solver');
  const [selectedIcon, setSelectedIcon] = useState<string>(user?.avatarIcon || 'person-outline');
  const [selectedColor, setSelectedColor] = useState<string>(user?.avatarColor || '#0284C7');
  const [dailyStatus, setDailyStatus] = useState<string>(
    user?.dailyStatus || 'Solving daily crossword puzzles ☕'
  );
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const isDark = theme.isDark;

  const handleSaveProfile = async () => {
    await updateProfile({
      username: username.trim() || 'Word Solver',
      avatarIcon: selectedIcon,
      avatarColor: selectedColor,
      dailyStatus: dailyStatus.trim(),
      dailyStatusDate: new Date().toISOString(),
    });
    setSaveSuccessMsg('Profile & Daily Status updated!');
    soundService.playCorrectWord();
    hapticsService.success();
    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 2800);
  };

  const handleSelectPreset = (preset: string) => {
    setDailyStatus(preset);
    soundService.playTap();
    hapticsService.light();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Top Header Bar */}
      <View style={[styles.topHeader, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>

        <Text style={[styles.screenTitle, { color: theme.text }]}>Player Profile</Text>

        <TouchableOpacity
          style={[styles.saveHeaderBtn, { backgroundColor: theme.primary }]}
          onPress={handleSaveProfile}
          activeOpacity={0.8}
        >
          <Text style={styles.saveHeaderBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Toast Banner */}
          {saveSuccessMsg && (
            <View style={[styles.toastBanner, { backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#D1FAE5', borderColor: theme.success }]}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={[styles.toastText, { color: theme.success }]}>{saveSuccessMsg}</Text>
            </View>
          )}

          {/* Hero Profile Showcase Card */}
          <View style={[styles.heroCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {/* Avatar Circle with Cloud Status Tail */}
            <View style={styles.avatarWrapper}>
              <View
                style={[
                  styles.avatarCircleLarge,
                  {
                    backgroundColor: selectedColor,
                    borderColor: currentRank.color,
                  },
                ]}
              >
                <Ionicons name={selectedIcon as any} size={48} color="#FFFFFF" />
              </View>

              {/* Rank tier pill */}
              <View style={[styles.rankPill, { backgroundColor: theme.surface, borderColor: currentRank.color }]}>
                <Ionicons name="sparkles" size={12} color={currentRank.color} />
                <Text style={[styles.rankPillText, { color: currentRank.color }]}>
                  {currentRank.tier} (Tier {currentRank.level})
                </Text>
              </View>
            </View>

            {/* WhatsApp-Style Thought / Status Cloud Bubble */}
            <View style={styles.cloudWrapper}>
              <View style={[styles.cloudTailSmall, { backgroundColor: isDark ? theme.surfaceSubtle : '#F5F5F4', borderColor: theme.border }]} />
              <View style={[styles.cloudTailMini, { backgroundColor: isDark ? theme.surfaceSubtle : '#F5F5F4', borderColor: theme.border }]} />
              <View
                style={[
                  styles.cloudBubble,
                  {
                    backgroundColor: isDark ? theme.surfaceSubtle : '#F5F5F4',
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={15} color={theme.primary} style={styles.cloudIcon} />
                <Text style={[styles.cloudBubbleText, { color: theme.text }]}>
                  "{dailyStatus || 'Set your daily solver status...'}"
                </Text>
              </View>
            </View>

            {/* Username Input Field */}
            <View style={styles.usernameRow}>
              <TextInput
                value={username}
                onChangeText={setUsername}
                placeholder="Enter display name..."
                placeholderTextColor={theme.textMuted}
                maxLength={20}
                style={[
                  styles.usernameInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            {/* Rank XP Progress */}
            <View style={styles.xpProgressBox}>
              <XPProgressBar showLabel={true} />
            </View>
          </View>

          {/* Daily Thought / Cloud Status Input Section */}
          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="cloud-outline" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Daily Status & Thought Cloud</Text>
            </View>
            <Text style={[styles.sectionDesc, { color: theme.textSecondary }]}>
              Update your daily solver motto. Visible on your avatar, profile & leaderboard.
            </Text>

            <View style={[styles.cloudInputContainer, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <TextInput
                value={dailyStatus}
                onChangeText={setDailyStatus}
                placeholder="Share your solving vibe today..."
                placeholderTextColor={theme.textMuted}
                maxLength={60}
                style={[styles.statusInput, { color: theme.text }]}
              />
              <Text style={[styles.charCount, { color: theme.textMuted }]}>
                {dailyStatus.length}/60
              </Text>
            </View>

            {/* Status Preset Chips */}
            <View style={styles.presetChipsList}>
              {STATUS_PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset}
                  activeOpacity={0.75}
                  onPress={() => handleSelectPreset(preset)}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: dailyStatus === preset ? (isDark ? 'rgba(2, 132, 199, 0.2)' : '#E0F2FE') : theme.surfaceSubtle,
                      borderColor: dailyStatus === preset ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      { color: dailyStatus === preset ? theme.primary : theme.textSecondary },
                    ]}
                  >
                    {preset}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Avatar Icon Selector Grid */}
          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="happy-outline" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Choose Avatar Icon</Text>
            </View>

            <View style={styles.iconGrid}>
              {AVATAR_ICONS.map((iconName) => {
                const isSelected = selectedIcon === iconName;
                return (
                  <TouchableOpacity
                    key={iconName}
                    activeOpacity={0.75}
                    onPress={() => {
                      setSelectedIcon(iconName);
                      soundService.playTap();
                      hapticsService.light();
                    }}
                    style={[
                      styles.iconGridItem,
                      {
                        backgroundColor: isSelected ? selectedColor : theme.surfaceSubtle,
                        borderColor: isSelected ? selectedColor : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={iconName as any}
                      size={24}
                      color={isSelected ? '#FFFFFF' : theme.text}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Avatar Background Accent Color Palette */}
          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="color-palette-outline" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Avatar Accent Color</Text>
            </View>

            <View style={styles.colorRow}>
              {AVATAR_COLORS.map((col) => {
                const isSelected = selectedColor === col;
                return (
                  <TouchableOpacity
                    key={col}
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedColor(col);
                      soundService.playTap();
                      hapticsService.light();
                    }}
                    style={[
                      styles.colorCircle,
                      {
                        backgroundColor: col,
                        borderColor: isSelected ? theme.text : 'transparent',
                        borderWidth: isSelected ? 3 : 0,
                      },
                    ]}
                  >
                    {isSelected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Player Career Stats Summary */}
          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="stats-chart-outline" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Career Highlights</Text>
            </View>

            <View style={styles.statsSummaryGrid}>
              <View style={[styles.statsItemBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <Text style={[styles.statsValText, { color: theme.primary }]}>{stats.xp} XP</Text>
                <Text style={[styles.statsLabelText, { color: theme.textMuted }]}>Experience</Text>
              </View>

              <View style={[styles.statsItemBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <Text style={[styles.statsValText, { color: theme.gold }]}>{stats.starsCount} ⭐</Text>
                <Text style={[styles.statsLabelText, { color: theme.textMuted }]}>Total Stars</Text>
              </View>

              <View style={[styles.statsItemBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <Text style={[styles.statsValText, { color: theme.success }]}>{stats.levelsCompleted}</Text>
                <Text style={[styles.statsLabelText, { color: theme.textMuted }]}>Solved Puzzles</Text>
              </View>

              <View style={[styles.statsItemBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <Text style={[styles.statsValText, { color: '#EA580C' }]}>{stats.currentStreak}d</Text>
                <Text style={[styles.statsLabelText, { color: theme.textMuted }]}>Solve Streak</Text>
              </View>
            </View>
          </View>

          {/* Account Authentication & Status */}
          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="shield-outline" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Account Status</Text>
            </View>

            {isAuthenticated && user?.email ? (
              <View style={styles.authRow}>
                <View style={styles.authInfo}>
                  <Text style={[styles.authEmail, { color: theme.text }]}>{user.email}</Text>
                  <Text style={[styles.authSub, { color: theme.textSecondary }]}>
                    Synced & Protected • Joined {user.joinedDate}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={logout}
                  activeOpacity={0.8}
                  style={[styles.signOutBtn, { borderColor: theme.error }]}
                >
                  <Text style={[styles.signOutText, { color: theme.error }]}>Log Out</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.guestPromo}>
                <Text style={[styles.guestPromoText, { color: theme.textSecondary }]}>
                  You are currently playing in Guest Mode. Link your email to backup your ranks and crossword solves across devices.
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Login')}
                  activeOpacity={0.85}
                  style={[styles.signInBtn, { backgroundColor: theme.primary }]}
                >
                  <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.signInBtnText}>Sign In or Create Account</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 6,
  },
  screenTitle: {
    fontFamily: FONTS.bold,
    fontSize: 17,
  },
  saveHeaderBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 10,
  },
  saveHeaderBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  toastText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 14,
  },
  avatarWrapper: {
    alignItems: 'center',
    position: 'relative',
  },
  avatarCircleLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: -10,
  },
  rankPillText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  cloudWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
    position: 'relative',
  },
  cloudTailSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    marginBottom: -2,
    zIndex: 2,
  },
  cloudTailMini: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    borderWidth: 1,
    marginBottom: -1,
    zIndex: 2,
  },
  cloudBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: '92%',
    gap: 6,
  },
  cloudIcon: {
    marginTop: 1,
  },
  cloudBubbleText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    flex: 1,
  },
  usernameRow: {
    width: '100%',
    marginTop: 4,
  },
  usernameInput: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  xpProgressBox: {
    width: '100%',
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  sectionDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  cloudInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    paddingVertical: 6,
  },
  charCount: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    marginLeft: 6,
  },
  presetChipsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  presetChipText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  iconGridItem: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  colorCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsSummaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statsItemBox: {
    flex: 1,
    minWidth: '45%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 2,
  },
  statsValText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  statsLabelText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
  },
  authRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authInfo: {
    flex: 1,
    gap: 2,
  },
  authEmail: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  authSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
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
  guestPromo: {
    gap: 10,
  },
  guestPromoText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  signInBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
