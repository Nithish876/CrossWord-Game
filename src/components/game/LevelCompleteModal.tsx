import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import confetti from 'canvas-confetti';
import { useGame } from '../../context/GameContext';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { CustomButton } from '../common/CustomButton';
import { RankBadge } from '../common/RankBadge';
import { FONTS } from '../../theme/theme';
import { LEVELS } from '../../data/levels';

interface LevelCompleteModalProps {
  visible: boolean;
  onNextLevel: (nextLevelId: string) => void;
  onExitToStages: () => void;
  onReplay: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  visible,
  onNextLevel,
  onExitToStages,
  onReplay,
}) => {
  const { level, score, timeElapsed, hintsUsedCount, earnedStars, completionSummary } = useGame();
  const { currentRank } = useProgress();
  const { theme } = useSettings();

  // Fire confetti on victory
  useEffect(() => {
    if (visible && Platform.OS === 'web') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00E5FF', '#FF007A', '#FFD700', '#8A2BE2', '#00F59B'],
        });
      } catch {
        // Ignore
      }
    }
  }, [visible]);

  // Find next level
  const nextLevel = React.useMemo(() => {
    const currentIndex = LEVELS.findIndex((l) => l.id === level.id);
    if (currentIndex >= 0 && currentIndex < LEVELS.length - 1) {
      return LEVELS[currentIndex + 1];
    }
    return null;
  }, [level.id]);

  const minutes = Math.floor(timeElapsed / 60);
  const seconds = timeElapsed % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.primary,
              shadowColor: theme.primaryGlow,
            },
          ]}
        >
          {/* Trophy & Title */}
          <View style={styles.header}>
            <View style={[styles.trophyCircle, { backgroundColor: 'rgba(255, 215, 0, 0.15)', borderColor: theme.gold }]}>
              <Ionicons name="trophy" size={38} color={theme.gold} />
            </View>
            <Text style={[styles.title, { color: theme.text }]}>PUZZLE SOLVED!</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {level.title} • Stage {level.stageId}
            </Text>
          </View>

          {/* Star Rating */}
          <View style={styles.starsRow}>
            {[1, 2, 3].map((starIndex) => {
              const isEarned = starIndex <= earnedStars;
              return (
                <View
                  key={starIndex}
                  style={[
                    styles.starWrapper,
                    starIndex === 2 && styles.middleStar,
                  ]}
                >
                  <Ionicons
                    name={isEarned ? 'star' : 'star-outline'}
                    size={starIndex === 2 ? 42 : 34}
                    color={isEarned ? '#FFD700' : '#475569'}
                  />
                </View>
              );
            })}
          </View>

          {/* Rank-Up Banner if applicable */}
          {completionSummary?.rankUp && (
            <View style={[styles.rankUpBanner, { borderColor: theme.gold, backgroundColor: 'rgba(255, 215, 0, 0.15)' }]}>
              <Ionicons name="sparkles" size={18} color={theme.gold} />
              <Text style={[styles.rankUpText, { color: theme.gold }]}>
                RANK UP! You are now {currentRank.tier}!
              </Text>
            </View>
          )}

          {/* Rewards Grid */}
          <View style={[styles.rewardsRow, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <View style={styles.rewardItem}>
              <Ionicons name="flash" size={18} color={theme.primary} />
              <Text style={[styles.rewardValue, { color: theme.primary }]}>
                +{completionSummary?.xpGained || 100}
              </Text>
              <Text style={[styles.rewardLabel, { color: theme.textMuted }]}>XP Gained</Text>
            </View>

            <View style={[styles.rewardDivider, { backgroundColor: theme.border }]} />

            <View style={styles.rewardItem}>
              <Ionicons name="diamond" size={18} color={theme.gold} />
              <Text style={[styles.rewardValue, { color: theme.gold }]}>
                +{completionSummary?.coinsGained || 30}
              </Text>
              <Text style={[styles.rewardLabel, { color: theme.textMuted }]}>Coins</Text>
            </View>

            <View style={[styles.rewardDivider, { backgroundColor: theme.border }]} />

            <View style={styles.rewardItem}>
              <Ionicons name="time" size={18} color={theme.textSecondary} />
              <Text style={[styles.rewardValue, { color: theme.text }]}>
                {timeFormatted}
              </Text>
              <Text style={[styles.rewardLabel, { color: theme.textMuted }]}>Time</Text>
            </View>
          </View>

          {/* Score Stat Pill */}
          <View style={styles.scoreRow}>
            <Text style={[styles.scoreLabel, { color: theme.textSecondary }]}>Final Score:</Text>
            <Text style={[styles.scoreValue, { color: theme.success }]}>{score} PTS</Text>
          </View>

          {/* Actions */}
          <View style={styles.actionButtons}>
            {nextLevel ? (
              <CustomButton
                title="Next Level"
                onPress={() => onNextLevel(nextLevel.id)}
                variant="primary"
                icon="arrow-forward"
                iconPosition="right"
                size="large"
              />
            ) : (
              <CustomButton
                title="All Levels Cleared!"
                onPress={onExitToStages}
                variant="primary"
                icon="trophy"
                size="large"
              />
            )}

            <View style={styles.secondaryActions}>
              <CustomButton
                title="Replay"
                onPress={onReplay}
                variant="glass"
                icon="refresh"
                size="medium"
                style={{ flex: 1 }}
              />
              <CustomButton
                title="Stage Select"
                onPress={onExitToStages}
                variant="glass"
                icon="grid-outline"
                size="medium"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 28,
    padding: 24,
    borderWidth: 2,
    alignItems: 'center',
    gap: 16,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  trophyCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 4,
  },
  starWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleStar: {
    marginTop: -8,
  },
  rankUpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  rankUpText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  rewardsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  rewardItem: {
    alignItems: 'center',
    gap: 2,
  },
  rewardDivider: {
    width: 1,
    height: '75%',
  },
  rewardValue: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  rewardLabel: {
    fontFamily: FONTS.regular,
    fontSize: 11,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreLabel: {
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  scoreValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  actionButtons: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
});
