import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';

interface GameHUDProps {
  onPausePress: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({ onPausePress }) => {
  const { level, timeElapsed, score, comboStreak } = useGame();
  const { theme } = useSettings();

  const minutes = Math.floor(timeElapsed / 60);
  const seconds = timeElapsed % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <View
      style={[
        styles.hudContainer,
        {
          borderBottomColor: theme.border,
          backgroundColor: theme.surfaceGlass,
        },
      ]}
    >
      {/* Pause / Back Button */}
      <TouchableOpacity
        style={[styles.actionBtn, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
        onPress={onPausePress}
        activeOpacity={0.7}
      >
        <Ionicons name="pause" size={18} color={theme.text} />
      </TouchableOpacity>

      {/* Level Info */}
      <View style={styles.centerInfo}>
        <Text style={[styles.levelTitle, { color: theme.text }]}>
          {level.title}
        </Text>
        <Text style={[styles.stageSubtitle, { color: theme.primary }]}>
          Stage {level.stageId} • Level {level.levelNumber}
        </Text>
      </View>

      {/* Timer & Score Pills */}
      {/* Timer & Score Pills */}
      <View style={styles.rightStats}>
        {comboStreak > 1 && (
          <View style={[styles.comboPill, { borderColor: theme.accent, backgroundColor: theme.isDark ? 'rgba(255, 0, 122, 0.15)' : '#FDF2F8' }]}>
            <Ionicons name="flame" size={13} color={theme.accent} />
            <Text style={[styles.comboText, { color: theme.accent }]}>
              {comboStreak}x
            </Text>
          </View>
        )}

        <View style={[styles.timerPill, { borderColor: theme.border, backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : theme.surfaceSubtle }]}>
          <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
          <Text style={[styles.timerText, { color: theme.textSecondary }]}>
            {timeFormatted}
          </Text>
        </View>

        <View style={[styles.scorePill, { borderColor: theme.primary, backgroundColor: theme.isDark ? theme.primaryGlow : theme.surfaceSubtle }]}>
          <Text style={[styles.scoreText, { color: theme.primary }]}>
            {score}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  hudContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerInfo: {
    alignItems: 'center',
  },
  levelTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  stageSubtitle: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    marginTop: 1,
  },
  rightStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  comboPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    gap: 2,
  },
  comboText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  timerText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  scorePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  scoreText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
});
