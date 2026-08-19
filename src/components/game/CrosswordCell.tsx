import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CellData } from '../../types';
import { ThemeColors, FONTS } from '../../theme/theme';

interface CrosswordCellProps {
  cell: CellData;
  cellSize: number;
  isSelected: boolean;
  isHighlighted: boolean;
  theme: ThemeColors;
  onPress: (row: number, col: number) => void;
}

const CrosswordCellComponent: React.FC<CrosswordCellProps> = ({
  cell,
  cellSize,
  isSelected,
  isHighlighted,
  theme,
  onPress,
}) => {
  if (cell.isBlocked) {
    return (
      <View
        style={[
          styles.blockedCell,
          {
            width: cellSize,
            height: cellSize,
            backgroundColor: theme.cellBlocked,
          },
        ]}
      />
    );
  }

  const getBackgroundColor = () => {
    if (cell.isError) return theme.cellErrorBg;
    if (isSelected) return theme.cellActiveBg;
    if (isHighlighted) return theme.cellHighlightBg;
    if (cell.isRevealed) return theme.cellCorrectBg;
    return theme.cellBg;
  };

  const getBorderColor = () => {
    if (isSelected) return theme.cellActiveBorder;
    if (cell.isError) return theme.error;
    if (isHighlighted) return theme.primaryGlow;
    return theme.cellBorder;
  };

  const letterFontSize = Math.max(14, Math.floor(cellSize * 0.52));
  const numberFontSize = Math.max(8, Math.floor(cellSize * 0.22));

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(cell.row, cell.col)}
      style={[
        styles.cell,
        {
          width: cellSize,
          height: cellSize,
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: isSelected ? 2 : 1,
          shadowColor: isSelected ? (theme.isDark ? theme.borderGlow : 'rgba(0,0,0,0.06)') : 'transparent',
          shadowOpacity: isSelected ? (theme.isDark ? 0.8 : 0.1) : 0,
          shadowRadius: isSelected ? (theme.isDark ? 6 : 2) : 0,
          elevation: isSelected ? (theme.isDark ? 4 : 1) : 0,
        },
      ]}
    >
      {cell.cellNumber !== undefined && (
        <Text
          style={[
            styles.cellNumber,
            {
              fontSize: numberFontSize,
              color: isSelected ? theme.primary : theme.textMuted,
            },
          ]}
        >
          {cell.cellNumber}
        </Text>
      )}
      <Text
        style={[
          styles.cellText,
          {
            fontSize: letterFontSize,
            color: cell.isError
              ? theme.error
              : cell.isRevealed
              ? theme.success
              : theme.cellText,
          },
        ]}
      >
        {cell.userValue}
      </Text>
    </TouchableOpacity>
  );
};

export const CrosswordCell = React.memo(CrosswordCellComponent, (prev, next) => {
  return (
    prev.cell.userValue === next.cell.userValue &&
    prev.cell.isRevealed === next.cell.isRevealed &&
    prev.cell.isError === next.cell.isError &&
    prev.isSelected === next.isSelected &&
    prev.isHighlighted === next.isHighlighted &&
    prev.cellSize === next.cellSize &&
    prev.theme.id === next.theme.id
  );
});

const styles = StyleSheet.create({
  cell: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    margin: 1,
    borderRadius: 4,
  },
  blockedCell: {
    margin: 1,
    borderRadius: 4,
  },
  cellNumber: {
    position: 'absolute',
    top: 2,
    left: 3,
    fontFamily: FONTS.medium,
  },
  cellText: {
    fontFamily: FONTS.bold,
    textAlign: 'center',
  },
});
