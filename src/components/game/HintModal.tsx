import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../../context/GameContext';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';

interface HintModalProps {
  visible: boolean;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({ visible, onClose }) => {
  const { useRevealLetterHint, useRevealWordHint, useCheckErrorsHint, selectedCell, activeClue } = useGame();
  const { stats } = useProgress();
  const { theme } = useSettings();

  const handleRevealLetter = () => {
    if (useRevealLetterHint()) {
      onClose();
    }
  };

  const handleRevealWord = () => {
    if (useRevealWordHint()) {
      onClose();
    }
  };

  const handleCheckErrors = () => {
    if (useCheckErrorsHint()) {
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="bulb" size={24} color={theme.gold} />
              <Text style={[styles.title, { color: theme.text }]}>Puzzle Hints</Text>
            </View>
            <View style={[styles.coinBalance, { backgroundColor: 'rgba(0, 229, 255, 0.1)', borderColor: theme.primary }]}>
              <Ionicons name="diamond" size={14} color={theme.primary} />
              <Text style={[styles.coinText, { color: theme.primary }]}>{stats.coins} Coins</Text>
            </View>
          </View>

          <Text style={[styles.description, { color: theme.textSecondary }]}>
            Use your earned coins to reveal clues or check for incorrect entries.
          </Text>

          {/* Hint Options */}
          <View style={styles.optionsList}>
            {/* 1. Reveal Letter */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleRevealLetter}
              disabled={!selectedCell || stats.coins < 15}
              style={[
                styles.optionItem,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: stats.coins >= 15 ? theme.border : 'transparent',
                  opacity: selectedCell && stats.coins >= 15 ? 1 : 0.5,
                },
              ]}
            >
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(0, 229, 255, 0.15)' }]}>
                <Ionicons name="text" size={20} color={theme.primary} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>Reveal Letter</Text>
                <Text style={[styles.optionSub, { color: theme.textMuted }]}>
                  Solves the currently selected square
                </Text>
              </View>
              <View style={styles.costBadge}>
                <Ionicons name="diamond" size={12} color={theme.gold} />
                <Text style={[styles.costText, { color: theme.gold }]}>15</Text>
              </View>
            </TouchableOpacity>

            {/* 2. Reveal Word */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleRevealWord}
              disabled={!activeClue || stats.coins < 40}
              style={[
                styles.optionItem,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: stats.coins >= 40 ? theme.border : 'transparent',
                  opacity: activeClue && stats.coins >= 40 ? 1 : 0.5,
                },
              ]}
            >
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(138, 43, 226, 0.15)' }]}>
                <Ionicons name="flash" size={20} color={theme.secondary} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>Reveal Full Word</Text>
                <Text style={[styles.optionSub, { color: theme.textMuted }]}>
                  Fills in all letters for active clue
                </Text>
              </View>
              <View style={styles.costBadge}>
                <Ionicons name="diamond" size={12} color={theme.gold} />
                <Text style={[styles.costText, { color: theme.gold }]}>40</Text>
              </View>
            </TouchableOpacity>

            {/* 3. Check Errors */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleCheckErrors}
              disabled={stats.coins < 20}
              style={[
                styles.optionItem,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: stats.coins >= 20 ? theme.border : 'transparent',
                  opacity: stats.coins >= 20 ? 1 : 0.5,
                },
              ]}
            >
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                <Ionicons name="alert-circle" size={20} color={theme.error} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>Check Errors</Text>
                <Text style={[styles.optionSub, { color: theme.textMuted }]}>
                  Highlights all incorrect letters in red
                </Text>
              </View>
              <View style={styles.costBadge}>
                <Ionicons name="diamond" size={12} color={theme.gold} />
                <Text style={[styles.costText, { color: theme.gold }]}>20</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Close Button */}
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: theme.surfaceSubtle }]}
          >
            <Text style={[styles.closeBtnText, { color: theme.textSecondary }]}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 20,
  },
  coinBalance: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  coinText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 18,
  },
  optionsList: {
    gap: 12,
    marginBottom: 18,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  optionSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    marginTop: 2,
  },
  costBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  costText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  closeBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  closeBtnText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
  },
});
