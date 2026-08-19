import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { GameProvider, useGame } from '../context/GameContext';
import { useSettings } from '../context/SettingsContext';
import { GameHUD } from '../components/game/GameHUD';
import { CrosswordGrid } from '../components/game/CrosswordGrid';
import { ClueBar } from '../components/game/ClueBar';
import { GameKeyboard } from '../components/game/GameKeyboard';
import { ClueListModal } from '../components/game/ClueListModal';
import { HintModal } from '../components/game/HintModal';
import { PauseModal } from '../components/game/PauseModal';
import { LevelCompleteModal } from '../components/game/LevelCompleteModal';

const GameContent: React.FC<{ navigation: any; onLevelChange: (lvlId: string) => void }> = ({
  navigation,
  onLevelChange,
}) => {
  const { isPaused, isCompleted, pauseGame, resumeGame, restartLevel } = useGame();
  const { theme } = useSettings();

  const [isClueListOpen, setIsClueListOpen] = useState<boolean>(false);
  const [isHintModalOpen, setIsHintModalOpen] = useState<boolean>(false);

  const handleExit = () => {
    navigation.goBack();
  };

  const handleNextLevel = (nextLevelId: string) => {
    onLevelChange(nextLevelId);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Top HUD */}
      <GameHUD onPausePress={pauseGame} />

      {/* Crossword Grid */}
      <View style={styles.gridContainer}>
        <CrosswordGrid />
      </View>

      {/* Active Clue Bar */}
      <ClueBar onOpenClueList={() => setIsClueListOpen(true)} />

      {/* Custom Keypad */}
      <GameKeyboard onOpenHintModal={() => setIsHintModalOpen(true)} />

      {/* Modals */}
      <ClueListModal
        visible={isClueListOpen}
        onClose={() => setIsClueListOpen(false)}
      />

      <HintModal
        visible={isHintModalOpen}
        onClose={() => setIsHintModalOpen(false)}
      />

      <PauseModal
        visible={isPaused}
        onResume={resumeGame}
        onExit={handleExit}
      />

      <LevelCompleteModal
        visible={isCompleted}
        onNextLevel={handleNextLevel}
        onExitToStages={handleExit}
        onReplay={restartLevel}
      />
    </SafeAreaView>
  );
};

export const GameScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const initialLevelId = route.params?.levelId || 'lvl-1-1';
  const [currentLevelId, setCurrentLevelId] = useState<string>(initialLevelId);

  return (
    <GameProvider key={currentLevelId} levelId={currentLevelId}>
      <GameContent navigation={navigation} onLevelChange={setCurrentLevelId} />
    </GameProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  gridContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
