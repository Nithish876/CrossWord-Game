import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { RankBadge } from './RankBadge';
import { FONTS } from '../../theme/theme';

interface HeaderBarProps {
  onProfilePress?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ onProfilePress }) => {
  const { stats, currentRank } = useProgress();
  const { theme } = useSettings();
  const { user, isAuthenticated } = useAuth();
  const navigation = useNavigation<any>();

  const handleProfileClick = () => {
    if (onProfilePress) {
      onProfilePress();
    } else if (!isAuthenticated) {
      navigation.navigate('Login');
    } else {
      navigation.navigate('AchievementsTab');
    }
  };

  const handleDiamondClick = () => {
    navigation.navigate('StoreTab');
  };

  return (
    <View style={[styles.container, { borderBottomColor: theme.border, backgroundColor: theme.surfaceGlass }]}>
      <TouchableOpacity
        style={styles.rankContainer}
        onPress={handleProfileClick}
        activeOpacity={0.8}
      >
        <RankBadge rank={currentRank} size="small" showTitle={true} />
        {isAuthenticated && user && (
          <View style={[styles.userBadge, { backgroundColor: theme.primaryGlow, borderColor: theme.primary }]}>
            <Text style={[styles.userNameText, { color: theme.primary }]}>
              {user.username.slice(0, 8)}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.statsContainer}>
        {/* Streak */}
        <View style={styles.statPill}>
          <Ionicons name="flame" size={16} color="#FF6B00" />
          <Text style={styles.statText}>{stats.currentStreak}</Text>
        </View>

        {/* Stars */}
        <View style={styles.statPill}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.statText}>{stats.starsCount}</Text>
        </View>

        {/* Coins / Diamonds with Quick Top-Up + */}
        <TouchableOpacity
          style={[styles.statPill, styles.coinPill]}
          onPress={handleDiamondClick}
          activeOpacity={0.8}
        >
          <Ionicons name="diamond" size={14} color="#00E5FF" />
          <Text style={[styles.statText, { color: '#00E5FF' }]}>{stats.coins}</Text>
          <View style={styles.plusCircle}>
            <Ionicons name="add" size={10} color="#0B0F19" />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  rankContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  userNameText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.6)',
  },
  coinPill: {
    borderColor: 'rgba(0, 229, 255, 0.3)',
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
  },
  plusCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00E5FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  statText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#F8FAFC',
  },
});
