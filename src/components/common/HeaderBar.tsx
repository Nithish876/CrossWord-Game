import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { RankBadge } from './RankBadge';
import { FONTS } from '../../theme/theme';
import { soundService } from '../../services/soundService';
import { hapticsService } from '../../services/hapticsService';

interface HeaderBarProps {
  onProfilePress?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ onProfilePress }) => {
  const { stats, currentRank } = useProgress();
  const { theme } = useSettings();
  const { user, isAuthenticated } = useAuth();
  const navigation = useNavigation<any>();

  const handleProfileClick = () => {
    soundService.playTap();
    hapticsService.light();
    if (onProfilePress) {
      onProfilePress();
    } else {
      navigation.navigate('Profile');
    }
  };

  const handleDiamondClick = () => {
    soundService.playTap();
    hapticsService.light();
    navigation.navigate('StoreTab');
  };

  const isDark = theme.isDark;

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: theme.border,
          backgroundColor: theme.surfaceGlass,
          shadowColor: isDark ? theme.borderGlow : 'rgba(0,0,0,0.04)',
          shadowOpacity: isDark ? 0.2 : 0.05,
          shadowRadius: isDark ? 8 : 4,
          elevation: isDark ? 3 : 1,
        },
      ]}
    >
      {/* Left: Player Avatar, Name & Cloud Status */}
      <TouchableOpacity
        style={styles.profileContainer}
        onPress={handleProfileClick}
        activeOpacity={0.75}
      >
        {/* Custom Avatar Circle */}
        <View style={styles.avatarWrapper}>
          <View
            style={[
              styles.avatarCircle,
              {
                backgroundColor: user?.avatarColor || theme.primary,
                borderColor: currentRank.color,
              },
            ]}
          >
            <Ionicons
              name={(user?.avatarIcon as any) || 'person-outline'}
              size={18}
              color="#FFFFFF"
            />
          </View>
          <View style={[styles.tierDot, { backgroundColor: currentRank.color, borderColor: theme.surface }]} />
        </View>

        {/* User Name & Status Cloud */}
        <View style={styles.userTextCol}>
          <View style={styles.nameRow}>
            <Text style={[styles.userNameText, { color: theme.text }]} numberOfLines={1}>
              {user?.username || 'Word Solver'}
            </Text>
            <View style={[styles.tierPill, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <Text style={[styles.tierPillText, { color: currentRank.color }]}>
                {currentRank.tier}
              </Text>
            </View>
          </View>

          {/* Thought Cloud Indicator */}
          {user?.dailyStatus ? (
            <View style={[styles.headerCloudPill, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F5F4', borderColor: theme.border }]}>
              <Ionicons name="chatbubble-ellipses-outline" size={10} color={theme.primary} />
              <Text style={[styles.headerCloudText, { color: theme.textSecondary }]} numberOfLines={1}>
                {user.dailyStatus}
              </Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>

      {/* Right: Dynamic Stat Indicators */}
      <View style={styles.statsContainer}>
        {/* Streak Flame Pill */}
        <View
          style={[
            styles.statPill,
            {
              backgroundColor: isDark ? 'rgba(234, 88, 12, 0.14)' : '#FFF7ED',
              borderColor: isDark ? 'rgba(234, 88, 12, 0.3)' : '#FFEDD5',
            },
          ]}
        >
          <Ionicons name="flame" size={15} color="#EA580C" />
          <Text style={[styles.statText, { color: isDark ? '#FFEDD5' : '#9A3412' }]}>
            {stats.currentStreak}
          </Text>
        </View>

        {/* Stars Pill */}
        <View
          style={[
            styles.statPill,
            {
              backgroundColor: isDark ? 'rgba(234, 179, 8, 0.14)' : '#FEFCE8',
              borderColor: isDark ? 'rgba(234, 179, 8, 0.3)' : '#FEF08A',
            },
          ]}
        >
          <Ionicons name="star" size={14} color="#CA8A04" />
          <Text style={[styles.statText, { color: isDark ? '#FEF08A' : '#854D0E' }]}>
            {stats.starsCount}
          </Text>
        </View>

        {/* Diamonds / Coins with Interactive Quick Top-Up */}
        <TouchableOpacity
          style={[
            styles.statPill,
            styles.coinPill,
            {
              backgroundColor: isDark ? 'rgba(14, 165, 233, 0.14)' : '#F0F9FF',
              borderColor: isDark ? 'rgba(14, 165, 233, 0.3)' : '#BAE6FD',
            },
          ]}
          onPress={handleDiamondClick}
          activeOpacity={0.8}
        >
          <Ionicons name="diamond" size={13} color="#0284C7" />
          <Text style={[styles.statText, { color: isDark ? '#BAE6FD' : '#0369A1' }]}>
            {stats.coins}
          </Text>
          <View
            style={[
              styles.plusCircle,
              {
                backgroundColor: '#0284C7',
              },
            ]}
          >
            <Ionicons name="add" size={11} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
    zIndex: 10,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  userTextCol: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userNameText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    maxWidth: 90,
  },
  tierPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
  },
  tierPillText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  headerCloudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: 140,
  },
  headerCloudText: {
    fontFamily: FONTS.regular,
    fontSize: 9,
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
  },
  coinPill: {
    paddingRight: 4,
  },
  plusCircle: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  statText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
});

