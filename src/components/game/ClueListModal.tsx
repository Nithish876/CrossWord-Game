import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Clue } from '../../types';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';

interface ClueListModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ClueListModal: React.FC<ClueListModalProps> = ({ visible, onClose }) => {
  const { level, gridCells, activeClue, selectClue } = useGame();
  const { theme } = useSettings();

  const isClueSolved = (clue: Clue): boolean => {
    for (let i = 0; i < clue.length; i++) {
      const r = clue.direction === 'across' ? clue.row : clue.row + i;
      const c = clue.direction === 'across' ? clue.col + i : clue.col;
      const cell = gridCells[r]?.[c];
      if (!cell || cell.userValue.toUpperCase() !== cell.solution.toUpperCase()) {
        return false;
      }
    }
    return true;
  };

  const handleClueSelect = (clue: Clue) => {
    selectClue(clue);
    onClose();
  };

  const renderClueItem = (clue: Clue) => {
    const solved = isClueSolved(clue);
    const isCurrent =
      activeClue &&
      activeClue.number === clue.number &&
      activeClue.direction === clue.direction;

    return (
      <TouchableOpacity
        key={`${clue.direction}-${clue.number}`}
        activeOpacity={0.7}
        onPress={() => handleClueSelect(clue)}
        style={[
          styles.clueItem,
          {
            backgroundColor: isCurrent
              ? 'rgba(0, 229, 255, 0.15)'
              : theme.surfaceSubtle,
            borderColor: isCurrent ? theme.primary : theme.border,
          },
        ]}
      >
        <View style={styles.clueNumberBox}>
          <Text
            style={[
              styles.clueNumberText,
              { color: isCurrent ? theme.primary : theme.textSecondary },
            ]}
          >
            {clue.number}
          </Text>
        </View>

        <View style={styles.clueTextBox}>
          <Text
            style={[
              styles.clueText,
              {
                color: solved ? theme.success : theme.text,
                textDecorationLine: solved ? 'line-through' : 'none',
              },
            ]}
          >
            {clue.clue}
          </Text>
          <Text style={[styles.lengthText, { color: theme.textMuted }]}>
            ({clue.length} letters)
          </Text>
        </View>

        {solved && (
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={theme.success}
            style={styles.checkIcon}
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <SafeAreaView style={[styles.sheetContainer, { backgroundColor: theme.surface }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[styles.title, { color: theme.text }]}>Puzzle Clues</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {level.title} • {level.theme}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeButton, { backgroundColor: theme.surfaceSubtle }]}
            >
              <Ionicons name="close" size={22} color={theme.text} />
            </TouchableOpacity>
          </View>

          {/* Clues Content */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Across */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="arrow-forward" size={18} color={theme.primary} />
                <Text style={[styles.sectionTitle, { color: theme.primary }]}>ACROSS</Text>
              </View>
              <View style={styles.clueList}>
                {level.clues.across.map(renderClueItem)}
              </View>
            </View>

            {/* Down */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="arrow-down" size={18} color={theme.secondary} />
                <Text style={[styles.sectionTitle, { color: theme.secondary }]}>DOWN</Text>
              </View>
              <View style={styles.clueList}>{level.clues.down.map(renderClueItem)}</View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    height: '78%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 20,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    letterSpacing: 1,
  },
  clueList: {
    gap: 8,
  },
  clueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  clueNumberBox: {
    width: 28,
    alignItems: 'center',
  },
  clueNumberText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  clueTextBox: {
    flex: 1,
  },
  clueText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 18,
  },
  lengthText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    marginTop: 2,
  },
  checkIcon: {
    marginLeft: 4,
  },
});
