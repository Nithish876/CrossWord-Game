import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CellData, Clue, Direction, LevelData } from '../types';
import { LEVELS } from '../data/levels';
import { soundService } from '../services/soundService';
import { hapticsService } from '../services/hapticsService';
import { storageService } from '../services/storageService';
import { useSettings } from './SettingsContext';
import { useProgress } from './ProgressContext';

interface GameContextType {
  level: LevelData;
  gridCells: CellData[][];
  selectedCell: { row: number; col: number } | null;
  direction: Direction;
  activeClue: Clue | null;
  highlightedCellKeys: Set<string>;
  timeElapsed: number;
  isPaused: boolean;
  isCompleted: boolean;
  score: number;
  comboStreak: number;
  hintsUsedCount: number;
  earnedStars: number;
  completionSummary: {
    xpGained: number;
    coinsGained: number;
    rankUp: boolean;
    timeFormatted: string;
  } | null;
  
  // Actions
  selectCell: (row: number, col: number) => void;
  selectClue: (clue: Clue) => void;
  toggleDirection: () => void;
  enterLetter: (letter: string) => void;
  deleteLetter: () => void;
  clearCurrentWord: () => void;
  useRevealLetterHint: () => boolean;
  useRevealWordHint: () => boolean;
  useCheckErrorsHint: () => boolean;
  pauseGame: () => void;
  resumeGame: () => void;
  restartLevel: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

function getCellKey(row: number, col: number): string {
  return `${row}-${col}`;
}

export const GameProvider: React.FC<{
  levelId: string;
  children: React.ReactNode;
}> = ({ levelId, children }) => {
  const { settings } = useSettings();
  const { recordLevelCompletion, spendCoins } = useProgress();

  const level = useMemo(() => {
    return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  }, [levelId]);

  // Initial grid creation
  const initializeGrid = useCallback((lvl: LevelData): CellData[][] => {
    const rows = lvl.gridSize.rows;
    const cols = lvl.gridSize.cols;
    const cells: CellData[][] = [];

    // Map clues for lookup
    const acrossMap = new Map<string, Clue>();
    const downMap = new Map<string, Clue>();
    const numberMap = new Map<string, number>();

    lvl.clues.across.forEach((c) => {
      acrossMap.set(getCellKey(c.row, c.col), c);
      numberMap.set(getCellKey(c.row, c.col), c.number);
      for (let cIdx = 0; cIdx < c.length; cIdx++) {
        acrossMap.set(getCellKey(c.row, c.col + cIdx), c);
      }
    });

    lvl.clues.down.forEach((c) => {
      downMap.set(getCellKey(c.row, c.col), c);
      numberMap.set(getCellKey(c.row, c.col), c.number);
      for (let rIdx = 0; rIdx < c.length; rIdx++) {
        downMap.set(getCellKey(c.row + rIdx, c.col), c);
      }
    });

    for (let r = 0; r < rows; r++) {
      const rowArr: CellData[] = [];
      for (let c = 0; c < cols; c++) {
        const solution = lvl.grid[r]?.[c] || '#';
        const isBlocked = solution === '#';
        const key = getCellKey(r, c);

        rowArr.push({
          row: r,
          col: c,
          solution,
          userValue: '',
          isBlocked,
          cellNumber: numberMap.get(key),
          acrossClueNumber: acrossMap.get(key)?.number,
          downClueNumber: downMap.get(key)?.number,
          isRevealed: false,
          isError: false,
        });
      }
      cells.push(rowArr);
    }
    return cells;
  }, []);

  const [gridCells, setGridCells] = useState<CellData[][]>(() => initializeGrid(level));
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [direction, setDirection] = useState<Direction>('across');
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [comboStreak, setComboStreak] = useState<number>(0);
  const [hintsUsedCount, setHintsUsedCount] = useState<number>(0);
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [completionSummary, setCompletionSummary] = useState<GameContextType['completionSummary']>(null);

  // Set initial selected cell and restore in-progress game on mount
  useEffect(() => {
    let isMounted = true;
    const baseGrid = initializeGrid(level);

    // Pick first non-blocked cell
    let defaultSelected: { row: number; col: number } | null = null;
    for (let r = 0; r < level.gridSize.rows; r++) {
      for (let c = 0; c < level.gridSize.cols; c++) {
        if (level.grid[r][c] !== '#') {
          defaultSelected = { row: r, col: c };
          break;
        }
      }
      if (defaultSelected) break;
    }

    storageService.loadActiveGame(level.id).then((saved) => {
      if (!isMounted) return;
      if (saved && saved.levelId === level.id) {
        // Merge saved cell values
        const mergedGrid = baseGrid.map((rowArr, r) =>
          rowArr.map((cell, c) => {
            const match = saved.gridCells?.find((sc) => sc.row === r && sc.col === c);
            if (match) {
              return {
                ...cell,
                userValue: match.userValue,
                isRevealed: match.isRevealed || false,
                isError: match.isError || false,
              };
            }
            return cell;
          })
        );
        setGridCells(mergedGrid);
        setSelectedCell(saved.selectedCell || defaultSelected);
        setDirection(saved.direction || 'across');
        setTimeElapsed(saved.timeElapsed || 0);
        setHintsUsedCount(saved.hintsUsedCount || 0);
        setScore(saved.score || 0);
        setComboStreak(saved.comboStreak || 0);
      } else {
        setGridCells(baseGrid);
        setSelectedCell(defaultSelected);
        setDirection('across');
        setTimeElapsed(0);
        setHintsUsedCount(0);
        setScore(0);
        setComboStreak(0);
      }
      setIsPaused(false);
      setIsCompleted(false);
      setEarnedStars(0);
      setCompletionSummary(null);
    });

    return () => {
      isMounted = false;
    };
  }, [level, initializeGrid]);

  // Auto-save active game state on changes
  useEffect(() => {
    if (isCompleted) return;

    const serializedCells: { row: number; col: number; userValue: string; isRevealed?: boolean; isError?: boolean }[] = [];
    let hasEntries = false;

    gridCells.forEach((rowArr) => {
      rowArr.forEach((cell) => {
        if (!cell.isBlocked && cell.userValue !== '') {
          hasEntries = true;
          serializedCells.push({
            row: cell.row,
            col: cell.col,
            userValue: cell.userValue,
            isRevealed: cell.isRevealed,
            isError: cell.isError,
          });
        }
      });
    });

    if (hasEntries || timeElapsed > 2) {
      storageService.saveActiveGame(level.id, {
        levelId: level.id,
        gridCells: serializedCells,
        selectedCell,
        direction,
        timeElapsed,
        hintsUsedCount,
        score,
        comboStreak,
        lastUpdated: new Date().toISOString(),
      });
    }
  }, [gridCells, selectedCell, direction, timeElapsed, hintsUsedCount, score, comboStreak, isCompleted, level.id]);

  // Timer interval
  useEffect(() => {
    if (isPaused || isCompleted) return;

    const timer = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, isCompleted]);

  // Active clue computation
  const activeClue = useMemo<Clue | null>(() => {
    if (!selectedCell) return null;
    const cell = gridCells[selectedCell.row]?.[selectedCell.col];
    if (!cell || cell.isBlocked) return null;

    if (direction === 'across' && cell.acrossClueNumber) {
      return level.clues.across.find((c) => c.number === cell.acrossClueNumber) || null;
    } else if (direction === 'down' && cell.downClueNumber) {
      return level.clues.down.find((c) => c.number === cell.downClueNumber) || null;
    } else if (cell.acrossClueNumber) {
      return level.clues.across.find((c) => c.number === cell.acrossClueNumber) || null;
    } else if (cell.downClueNumber) {
      return level.clues.down.find((c) => c.number === cell.downClueNumber) || null;
    }
    return null;
  }, [selectedCell, direction, gridCells, level.clues]);

  // Highlighted cells of current clue
  const highlightedCellKeys = useMemo<Set<string>>(() => {
    const keys = new Set<string>();
    if (!activeClue) return keys;

    if (activeClue.direction === 'across') {
      for (let c = 0; c < activeClue.length; c++) {
        keys.add(getCellKey(activeClue.row, activeClue.col + c));
      }
    } else {
      for (let r = 0; r < activeClue.length; r++) {
        keys.add(getCellKey(activeClue.row + r, activeClue.col));
      }
    }
    return keys;
  }, [activeClue]);

  // Toggle direction
  const toggleDirection = useCallback(() => {
    setDirection((prev) => (prev === 'across' ? 'down' : 'across'));
    soundService.playTap();
    hapticsService.selection();
  }, []);

  // Select cell
  const selectCell = useCallback(
    (row: number, col: number) => {
      const cell = gridCells[row]?.[col];
      if (!cell || cell.isBlocked) return;

      if (selectedCell && selectedCell.row === row && selectedCell.col === col) {
        // Tapping the same cell toggles direction if clues exist in both
        if (cell.acrossClueNumber && cell.downClueNumber) {
          toggleDirection();
          return;
        }
      } else {
        setSelectedCell({ row, col });
        // Automatically align direction with available clue
        if (direction === 'across' && !cell.acrossClueNumber && cell.downClueNumber) {
          setDirection('down');
        } else if (direction === 'down' && !cell.downClueNumber && cell.acrossClueNumber) {
          setDirection('across');
        }
        soundService.playTap();
        hapticsService.selection();
      }
    },
    [gridCells, selectedCell, direction, toggleDirection]
  );

  // Select clue directly from clue bar or modal
  const selectClue = useCallback(
    (clue: Clue) => {
      setSelectedCell({ row: clue.row, col: clue.col });
      setDirection(clue.direction);
      soundService.playTap();
      hapticsService.selection();
    },
    []
  );

  // Find next cell in current word
  const getNextCellInWord = useCallback(
    (currentRow: number, currentCol: number, currentDir: Direction): { row: number; col: number } | null => {
      if (!activeClue) return null;

      if (currentDir === 'across') {
        const nextCol = currentCol + 1;
        if (nextCol < activeClue.col + activeClue.length) {
          return { row: currentRow, col: nextCol };
        }
      } else {
        const nextRow = currentRow + 1;
        if (nextRow < activeClue.row + activeClue.length) {
          return { row: nextRow, col: currentCol };
        }
      }
      return null;
    },
    [activeClue]
  );

  // Find previous cell in current word
  const getPrevCellInWord = useCallback(
    (currentRow: number, currentCol: number, currentDir: Direction): { row: number; col: number } | null => {
      if (!activeClue) return null;

      if (currentDir === 'across') {
        const prevCol = currentCol - 1;
        if (prevCol >= activeClue.col) {
          return { row: currentRow, col: prevCol };
        }
      } else {
        const prevRow = currentRow - 1;
        if (prevRow >= activeClue.row) {
          return { row: prevRow, col: currentCol };
        }
      }
      return null;
    },
    [activeClue]
  );

  // Check if puzzle is fully solved
  const checkPuzzleCompletion = useCallback(
    (cells: CellData[][]) => {
      for (let r = 0; r < level.gridSize.rows; r++) {
        for (let c = 0; c < level.gridSize.cols; c++) {
          const cell = cells[r][c];
          if (!cell.isBlocked && cell.userValue.toUpperCase() !== cell.solution.toUpperCase()) {
            return false;
          }
        }
      }
      return true;
    },
    [level]
  );

  // Check if a specific clue word is solved
  const checkWordSolved = useCallback(
    (clue: Clue, cells: CellData[][]): boolean => {
      for (let i = 0; i < clue.length; i++) {
        const r = clue.direction === 'across' ? clue.row : clue.row + i;
        const c = clue.direction === 'across' ? clue.col + i : clue.col;
        const cell = cells[r]?.[c];
        if (!cell || cell.userValue.toUpperCase() !== cell.solution.toUpperCase()) {
          return false;
        }
      }
      return true;
    },
    []
  );

  // Handle Level Victory
  const handleVictory = useCallback(
    (finalScore: number) => {
      setIsCompleted(true);
      soundService.playLevelVictory();
      hapticsService.success();

      // Calculate stars:
      // 3 stars: finished within target time and <= 1 hint
      // 2 stars: finished within 2x target time
      // 1 star: completed
      let stars = 1;
      if (timeElapsed <= level.timeTargetSeconds && hintsUsedCount <= 1) {
        stars = 3;
      } else if (timeElapsed <= level.timeTargetSeconds * 1.6) {
        stars = 2;
      }
      setEarnedStars(stars);

      const minutes = Math.floor(timeElapsed / 60);
      const seconds = timeElapsed % 60;
      const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

      const completion = recordLevelCompletion(
        level.id,
        stars,
        finalScore,
        timeElapsed,
        hintsUsedCount
      );

      // Clear in-progress saved state upon victory
      storageService.clearActiveGame(level.id);

      setCompletionSummary({
        xpGained: completion.xpGained,
        coinsGained: completion.coinsGained,
        rankUp: completion.rankUp,
        timeFormatted,
      });
    },
    [timeElapsed, hintsUsedCount, level, recordLevelCompletion]
  );

  // Enter a letter
  const enterLetter = useCallback(
    (letter: string) => {
      if (!selectedCell || isCompleted || isPaused) return;

      const upper = letter.toUpperCase();
      const updatedGrid = gridCells.map((rowArr, r) =>
        rowArr.map((cell, c) => {
          if (r === selectedCell.row && c === selectedCell.col) {
            return {
              ...cell,
              userValue: upper,
              isError: false, // Reset error indicator upon user change
            };
          }
          return cell;
        })
      );

      setGridCells(updatedGrid);
      soundService.playTap();
      hapticsService.light();

      // Check word solved chime
      if (activeClue && checkWordSolved(activeClue, updatedGrid)) {
        soundService.playCorrectWord();
        hapticsService.medium();
        setComboStreak((prev) => prev + 1);
        setScore((prev) => prev + 150 + comboStreak * 25);
      }

      // Check full puzzle completion
      if (checkPuzzleCompletion(updatedGrid)) {
        const speedBonus = Math.max(0, (level.timeTargetSeconds - timeElapsed) * 5);
        const finalScore = score + 500 + speedBonus - hintsUsedCount * 30;
        setScore(finalScore);
        handleVictory(finalScore);
        return;
      }

      // Auto advance
      if (settings.autoAdvance) {
        const next = getNextCellInWord(selectedCell.row, selectedCell.col, direction);
        if (next) {
          setSelectedCell(next);
        }
      }
    },
    [
      selectedCell,
      isCompleted,
      isPaused,
      gridCells,
      activeClue,
      checkWordSolved,
      checkPuzzleCompletion,
      comboStreak,
      score,
      level.timeTargetSeconds,
      timeElapsed,
      hintsUsedCount,
      handleVictory,
      settings.autoAdvance,
      getNextCellInWord,
      direction,
    ]
  );

  // Delete a letter
  const deleteLetter = useCallback(() => {
    if (!selectedCell || isCompleted || isPaused) return;

    const currentCell = gridCells[selectedCell.row]?.[selectedCell.col];
    if (!currentCell) return;

    if (currentCell.userValue !== '') {
      // Clear current cell
      const updatedGrid = gridCells.map((rowArr, r) =>
        rowArr.map((cell, c) => {
          if (r === selectedCell.row && c === selectedCell.col) {
            return { ...cell, userValue: '', isError: false };
          }
          return cell;
        })
      );
      setGridCells(updatedGrid);
      soundService.playTap();
      hapticsService.light();
    } else {
      // Move back and clear previous cell
      const prev = getPrevCellInWord(selectedCell.row, selectedCell.col, direction);
      if (prev) {
        setSelectedCell(prev);
        const updatedGrid = gridCells.map((rowArr, r) =>
          rowArr.map((cell, c) => {
            if (r === prev.row && c === prev.col) {
              return { ...cell, userValue: '', isError: false };
            }
            return cell;
          })
        );
        setGridCells(updatedGrid);
        soundService.playTap();
        hapticsService.light();
      }
    }
  }, [selectedCell, isCompleted, isPaused, gridCells, getPrevCellInWord, direction]);

  // Clear current word
  const clearCurrentWord = useCallback(() => {
    if (!activeClue || isCompleted || isPaused) return;

    const updatedGrid = gridCells.map((rowArr, r) =>
      rowArr.map((cell, c) => {
        if (highlightedCellKeys.has(getCellKey(r, c)) && !cell.isRevealed) {
          return { ...cell, userValue: '', isError: false };
        }
        return cell;
      })
    );

    setGridCells(updatedGrid);
    soundService.playTap();
    hapticsService.medium();
  }, [activeClue, isCompleted, isPaused, gridCells, highlightedCellKeys]);

  // Hint: Reveal Letter (Costs 15 Coins)
  const useRevealLetterHint = useCallback((): boolean => {
    if (!selectedCell || isCompleted) return false;
    const current = gridCells[selectedCell.row]?.[selectedCell.col];
    if (!current || current.isBlocked || current.userValue === current.solution) {
      return false;
    }

    if (!spendCoins(15)) return false;

    setHintsUsedCount((prev) => prev + 1);
    soundService.playHint();
    hapticsService.success();

    const updatedGrid = gridCells.map((rowArr, r) =>
      rowArr.map((cell, c) => {
        if (r === selectedCell.row && c === selectedCell.col) {
          return {
            ...cell,
            userValue: cell.solution,
            isRevealed: true,
            isError: false,
          };
        }
        return cell;
      })
    );

    setGridCells(updatedGrid);

    if (checkPuzzleCompletion(updatedGrid)) {
      handleVictory(score + 300);
    }
    return true;
  }, [selectedCell, isCompleted, gridCells, spendCoins, checkPuzzleCompletion, handleVictory, score]);

  // Hint: Reveal Word (Costs 40 Coins)
  const useRevealWordHint = useCallback((): boolean => {
    if (!activeClue || isCompleted) return false;

    if (!spendCoins(40)) return false;

    setHintsUsedCount((prev) => prev + 1);
    soundService.playHint();
    hapticsService.success();

    const updatedGrid = gridCells.map((rowArr, r) =>
      rowArr.map((cell, c) => {
        if (highlightedCellKeys.has(getCellKey(r, c))) {
          return {
            ...cell,
            userValue: cell.solution,
            isRevealed: true,
            isError: false,
          };
        }
        return cell;
      })
    );

    setGridCells(updatedGrid);

    if (checkPuzzleCompletion(updatedGrid)) {
      handleVictory(score + 350);
    }
    return true;
  }, [activeClue, isCompleted, spendCoins, highlightedCellKeys, gridCells, checkPuzzleCompletion, handleVictory, score]);

  // Hint: Check Errors (Costs 20 Coins)
  const useCheckErrorsHint = useCallback((): boolean => {
    if (isCompleted) return false;

    if (!spendCoins(20)) return false;

    soundService.playHint();
    hapticsService.warning();

    const updatedGrid = gridCells.map((rowArr) =>
      rowArr.map((cell) => {
        if (!cell.isBlocked && cell.userValue !== '' && cell.userValue !== cell.solution) {
          return { ...cell, isError: true };
        }
        return cell;
      })
    );

    setGridCells(updatedGrid);
    return true;
  }, [isCompleted, spendCoins, gridCells]);

  const pauseGame = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resumeGame = useCallback(() => {
    setIsPaused(false);
  }, []);

  const restartLevel = useCallback(() => {
    storageService.clearActiveGame(level.id);
    setGridCells(initializeGrid(level));
    setTimeElapsed(0);
    setIsPaused(false);
    setIsCompleted(false);
    setScore(0);
    setComboStreak(0);
    setHintsUsedCount(0);
    setEarnedStars(0);
    setCompletionSummary(null);
  }, [level, initializeGrid]);

  const value = useMemo(
    () => ({
      level,
      gridCells,
      selectedCell,
      direction,
      activeClue,
      highlightedCellKeys,
      timeElapsed,
      isPaused,
      isCompleted,
      score,
      comboStreak,
      hintsUsedCount,
      earnedStars,
      completionSummary,
      selectCell,
      selectClue,
      toggleDirection,
      enterLetter,
      deleteLetter,
      clearCurrentWord,
      useRevealLetterHint,
      useRevealWordHint,
      useCheckErrorsHint,
      pauseGame,
      resumeGame,
      restartLevel,
    }),
    [
      level,
      gridCells,
      selectedCell,
      direction,
      activeClue,
      highlightedCellKeys,
      timeElapsed,
      isPaused,
      isCompleted,
      score,
      comboStreak,
      hintsUsedCount,
      earnedStars,
      completionSummary,
      selectCell,
      selectClue,
      toggleDirection,
      enterLetter,
      deleteLetter,
      clearCurrentWord,
      useRevealLetterHint,
      useRevealWordHint,
      useCheckErrorsHint,
      pauseGame,
      resumeGame,
      restartLevel,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
