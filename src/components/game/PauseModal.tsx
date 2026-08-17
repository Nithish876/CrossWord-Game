import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { CustomButton } from '../common/CustomButton';
import { FONTS } from '../../theme/theme';

interface PauseModalProps {
  visible: boolean;
  onResume: () => void;
  onExit: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({ visible, onResume, onExit }) => {
  const { restartLevel, level } = useGame();
  const { theme, settings, toggleSound, toggleHaptics } = useSettings();

  const handleRestart = () => {
    restartLevel();
    onResume();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onResume}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="pause-circle" size={40} color={theme.primary} />
            <Text style={[styles.title, { color: theme.text }]}>Game Paused</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {level.title} • Stage {level.stageId}
            </Text>
          </View>

          {/* Quick Settings */}
          <View style={[styles.quickSettings, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <TouchableOpacity style={styles.settingToggle} onPress={toggleSound}>
              <Ionicons
                name={settings.soundEnabled ? 'volume-high' : 'volume-mute'}
                size={22}
                color={settings.soundEnabled ? theme.primary : theme.textMuted}
              />
              <Text style={[styles.toggleText, { color: theme.textSecondary }]}>
                {settings.soundEnabled ? 'Sound ON' : 'Sound OFF'}
              </Text>
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <TouchableOpacity style={styles.settingToggle} onPress={toggleHaptics}>
              <Ionicons
                name={settings.hapticsEnabled ? 'phone-portrait' : 'phone-portrait-outline'}
                size={22}
                color={settings.hapticsEnabled ? theme.primary : theme.textMuted}
              />
              <Text style={[styles.toggleText, { color: theme.textSecondary }]}>
                {settings.hapticsEnabled ? 'Vibrate ON' : 'Vibrate OFF'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionList}>
            <CustomButton
              title="Resume Game"
              onPress={onResume}
              variant="primary"
              icon="play"
              size="large"
            />
            <CustomButton
              title="Restart Level"
              onPress={handleRestart}
              variant="glass"
              icon="refresh"
              size="medium"
            />
            <CustomButton
              title="Exit to Stage Select"
              onPress={onExit}
              variant="danger"
              icon="exit-outline"
              size="medium"
            />
          </View>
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
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 18,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 22,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  quickSettings: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    width: '100%',
    paddingVertical: 10,
  },
  settingToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  divider: {
    width: 1,
    height: '70%',
  },
  toggleText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  actionList: {
    width: '100%',
    gap: 10,
  },
});
