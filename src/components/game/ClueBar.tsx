import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';

interface ClueBarProps {
  onOpenClueList: () => void;
}

export const ClueBar: React.FC<ClueBarProps> = ({ onOpenClueList }) => {
  const { activeClue, level, selectClue, toggleDirection } = useGame();
  const { theme } = useSettings();

  // Find previous and next clue in list
  const allClues = React.useMemo(() => {
    return [...level.clues.across, ...level.clues.down];
  }, [level.clues]);

  const currentIndex = React.useMemo(() => {
    if (!activeClue) return 0;
    return allClues.findIndex(
      (c) => c.number === activeClue.number && c.direction === activeClue.direction
    );
  }, [activeClue, allClues]);

  const handlePrevClue = () => {
    if (allClues.length === 0) return;
    const prevIdx = (currentIndex - 1 + allClues.length) % allClues.length;
    selectClue(allClues[prevIdx]);
  };

  const handleNextClue = () => {
    if (allClues.length === 0) return;
    const nextIdx = (currentIndex + 1) % allClues.length;
    selectClue(allClues[nextIdx]);
  };

  if (!activeClue) {
    return (
      <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.placeholderText, { color: theme.textMuted }]}>
          Select a cell to view clue
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: theme.isDark ? theme.primaryGlow : 'rgba(0,0,0,0.05)',
          shadowOpacity: theme.isDark ? 0.15 : 0.04,
          elevation: theme.isDark ? 3 : 1,
        },
      ]}
    >
      {/* Previous Clue */}
      <TouchableOpacity
        style={styles.navButton}
        onPress={handlePrevClue}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-back" size={20} color={theme.textSecondary} />
      </TouchableOpacity>

      {/* Clue Text Body */}
      <TouchableOpacity
        style={styles.clueContent}
        onPress={onOpenClueList}
        activeOpacity={0.8}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={[
              styles.tag,
              {
                backgroundColor: theme.isDark
                  ? activeClue.direction === 'across'
                    ? 'rgba(0, 229, 255, 0.15)'
                    : 'rgba(138, 43, 226, 0.15)'
                  : theme.surfaceSubtle,
                borderColor:
                  activeClue.direction === 'across' ? theme.primary : theme.secondary,
              },
            ]}
            onPress={toggleDirection}
          >
            <Text
              style={[
                styles.tagText,
                {
                  color:
                    activeClue.direction === 'across' ? theme.primary : theme.secondary,
                },
              ]}
            >
              {activeClue.number} {activeClue.direction.toUpperCase()} ({activeClue.length})
            </Text>
          </TouchableOpacity>

          <View style={styles.viewListPrompt}>
            <Ionicons name="list" size={14} color={theme.textMuted} />
            <Text style={[styles.viewListText, { color: theme.textMuted }]}>All Clues</Text>
          </View>
        </View>

        <Text
          style={[styles.clueText, { color: theme.text }]}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {activeClue.clue}
        </Text>
      </TouchableOpacity>

      {/* Next Clue */}
      <TouchableOpacity
        style={styles.navButton}
        onPress={handleNextClue}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  navButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clueContent: {
    flex: 1,
    paddingHorizontal: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  tagText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  viewListPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewListText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
  },
  clueText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 18,
  },
  placeholderText: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.regular,
    fontSize: 13,
  },
});
