import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';

interface XPProgressBarProps {
  showLabel?: boolean;
}

export const XPProgressBar: React.FC<XPProgressBarProps> = ({ showLabel = true }) => {
  const { currentRank, rankProgress } = useProgress();
  const { theme } = useSettings();
  const { progressPercent, xpInCurrentTier, xpRequiredForNext, nextRank } = rankProgress;

  return (
    <View style={styles.container}>
      {showLabel && (
        <View style={styles.labelRow}>
          <Text style={[styles.rankLabel, { color: theme.text }]}>
            {currentRank.tier} {nextRank ? `➔ ${nextRank.tier}` : '(MAX)'}
          </Text>
          <Text style={[styles.xpLabel, { color: theme.textSecondary }]}>
            {nextRank ? `${xpInCurrentTier} / ${xpRequiredForNext} XP` : `${xpInCurrentTier} XP`}
          </Text>
        </View>
      )}

      <View
        style={[
          styles.track,
          {
            backgroundColor: theme.isDark ? 'rgba(30, 41, 59, 0.9)' : theme.surfaceSubtle,
            borderColor: theme.border,
          },
        ]}
      >
        <LinearGradient
          colors={[currentRank.color, currentRank.glowColor || currentRank.color]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progressPercent}%` }]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  rankLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
  },
  xpLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  track: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
  },
  fill: {
    height: '100%',
    borderRadius: 5,
  },
});

