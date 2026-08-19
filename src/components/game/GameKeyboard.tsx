import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';

interface GameKeyboardProps {
  onOpenHintModal: () => void;
}

const ROW_1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const ROW_2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
const ROW_3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

export const GameKeyboard: React.FC<GameKeyboardProps> = ({ onOpenHintModal }) => {
  const { enterLetter, deleteLetter } = useGame();
  const { theme } = useSettings();
  const { width: windowWidth } = useWindowDimensions();

  // Key dimension calculation
  const maxWidth = Math.min(windowWidth - 12, 500);
  const keyWidth = Math.floor((maxWidth - 10 * 5) / 10);
  const keyHeight = Math.max(38, Math.min(keyWidth * 1.35, 48));

  const renderKey = (letter: string) => (
    <TouchableOpacity
      key={letter}
      activeOpacity={0.7}
      onPress={() => enterLetter(letter)}
      style={[
        styles.key,
        {
          width: keyWidth,
          height: keyHeight,
          backgroundColor: theme.keyBg,
          borderColor: theme.keyBorder,
        },
      ]}
    >
      <Text style={[styles.keyText, { color: theme.keyText }]}>{letter}</Text>
    </TouchableOpacity>
  );

  const isDark = theme.isDark;

  return (
    <View style={[styles.keyboardContainer, { backgroundColor: theme.surfaceGlass, borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
      {/* Row 1 */}
      <View style={styles.row}>{ROW_1.map(renderKey)}</View>

      {/* Row 2 */}
      <View style={styles.row}>{ROW_2.map(renderKey)}</View>

      {/* Row 3 */}
      <View style={styles.row}>
        {/* Hint Key */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onOpenHintModal}
          style={[
            styles.specialKey,
            styles.hintKey,
            {
              width: keyWidth * 1.45,
              height: keyHeight,
              borderColor: theme.gold,
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FEF3C7',
            },
          ]}
        >
          <Ionicons name="bulb" size={17} color={theme.gold} />
          <Text style={[styles.specialKeyText, { color: theme.gold }]}>HINT</Text>
        </TouchableOpacity>

        {ROW_3.map(renderKey)}

        {/* Backspace Key */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={deleteLetter}
          style={[
            styles.specialKey,
            {
              width: keyWidth * 1.45,
              height: keyHeight,
              backgroundColor: theme.keySpecialBg,
              borderColor: theme.keyBorder,
            },
          ]}
        >
          <Ionicons name="backspace-outline" size={20} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  key: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  keyText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  specialKey: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 2,
  },
  hintKey: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  specialKeyText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
});
