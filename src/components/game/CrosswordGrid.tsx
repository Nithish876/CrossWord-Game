import React, { useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions, ScrollView } from 'react-native';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { CrosswordCell } from './CrosswordCell';

export const CrosswordGrid: React.FC = () => {
  const { gridCells, selectedCell, highlightedCellKeys, level, selectCell } = useGame();
  const { theme } = useSettings();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const { rows, cols } = level.gridSize;

  // Calculate cell size to fit nicely on screen while keeping cells large and easily tappable
  const cellSize = useMemo(() => {
    const horizontalPadding = 32;
    const maxAvailableWidth = Math.min(windowWidth - horizontalPadding, 480);
    const maxAvailableHeight = windowHeight * 0.42;

    const widthPerCell = Math.floor((maxAvailableWidth - cols * 2) / cols);
    const heightPerCell = Math.floor((maxAvailableHeight - rows * 2) / rows);

    const size = Math.min(widthPerCell, heightPerCell);
    // Clamp between 32 and 64
    return Math.max(30, Math.min(size, 62));
  }, [windowWidth, windowHeight, cols, rows]);

  return (
    <View style={styles.outerContainer}>
      <View
        style={[
          styles.gridFrame,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            shadowColor: theme.isDark ? theme.primaryGlow : 'rgba(0,0,0,0.06)',
            shadowOpacity: theme.isDark ? 0.25 : 0.04,
            elevation: theme.isDark ? 5 : 1,
          },
        ]}
      >
        {gridCells.map((rowArr, rIdx) => (
          <View key={`row-${rIdx}`} style={styles.row}>
            {rowArr.map((cell, cIdx) => {
              const isSelected = !!(
                selectedCell &&
                selectedCell.row === rIdx &&
                selectedCell.col === cIdx
              );
              const cellKey = `${rIdx}-${cIdx}`;
              const isHighlighted = highlightedCellKeys.has(cellKey);

              return (
                <CrosswordCell
                  key={`cell-${rIdx}-${cIdx}`}
                  cell={cell}
                  cellSize={cellSize}
                  isSelected={isSelected}
                  isHighlighted={isHighlighted}
                  theme={theme}
                  onPress={selectCell}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  gridFrame: {
    padding: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  row: {
    flexDirection: 'row',
  },
});
