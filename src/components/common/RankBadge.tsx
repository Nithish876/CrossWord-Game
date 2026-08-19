import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RankInfo } from '../../types';
import { FONTS } from '../../theme/theme';
import { useSettings } from '../../context/SettingsContext';

interface RankBadgeProps {
  rank: RankInfo;
  size?: 'small' | 'medium' | 'large';
  showTitle?: boolean;
}

export const RankBadge: React.FC<RankBadgeProps> = ({
  rank,
  size = 'medium',
  showTitle = true,
}) => {
  const { theme } = useSettings();
  const iconSize = size === 'small' ? 14 : size === 'medium' ? 20 : 30;
  const badgeDiameter = size === 'small' ? 28 : size === 'medium' ? 42 : 60;
  const fontSize = size === 'small' ? 11 : size === 'medium' ? 14 : 17;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.badgeCircle,
          {
            width: badgeDiameter,
            height: badgeDiameter,
            borderRadius: badgeDiameter / 2,
            borderColor: rank.color,
            backgroundColor: theme.isDark ? 'rgba(15, 23, 42, 0.85)' : theme.surface,
            shadowColor: theme.isDark ? rank.glowColor : 'rgba(0,0,0,0.06)',
            shadowOpacity: theme.isDark ? 0.6 : 0.08,
          },
        ]}
      >
        <Ionicons name={rank.badgeIcon as any} size={iconSize} color={rank.color} />
      </View>
      {showTitle && (
        <View style={styles.titleContainer}>
          <Text style={[styles.tierText, { color: rank.color, fontSize }]}>
            {rank.tier}
          </Text>
          {size === 'large' && (
            <Text style={[styles.subTitleText, { color: theme.textSecondary }]}>{rank.title}</Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeCircle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 6,
    elevation: 3,
  },
  titleContainer: {
    justifyContent: 'center',
  },
  tierText: {
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  subTitleText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
});

