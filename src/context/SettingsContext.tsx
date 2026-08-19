import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { AppSettings } from '../types';
import { THEMES, ThemeColors } from '../theme/theme';
import { storageService, DEFAULT_SETTINGS } from '../services/storageService';
import { soundService } from '../services/soundService';
import { hapticsService } from '../services/hapticsService';

interface SettingsContextType {
  settings: AppSettings;
  theme: ThemeColors;
  toggleSound: () => void;
  toggleMusic: () => void;
  toggleHaptics: () => void;
  toggleAutoAdvance: () => void;
  toggleHighlightRelated: () => void;
  setThemeId: (themeId: AppSettings['themeId']) => void;
  setOnboardingSeen: (seen: boolean) => void;
  resetAllSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    storageService.loadSettings().then((loaded) => {
      setSettings(loaded);
      soundService.setEnabled(loaded.soundEnabled);
      hapticsService.setEnabled(loaded.hapticsEnabled);
    });
  }, []);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      storageService.saveSettings(next);
      return next;
    });
  };

  const toggleSound = () => {
    const nextVal = !settings.soundEnabled;
    soundService.setEnabled(nextVal);
    updateSettings({ soundEnabled: nextVal });
    if (nextVal) soundService.playTap();
  };

  const toggleMusic = () => {
    updateSettings({ musicEnabled: !settings.musicEnabled });
    hapticsService.selection();
  };

  const toggleHaptics = () => {
    const nextVal = !settings.hapticsEnabled;
    hapticsService.setEnabled(nextVal);
    updateSettings({ hapticsEnabled: nextVal });
    if (nextVal) hapticsService.light();
  };

  const toggleAutoAdvance = () => {
    updateSettings({ autoAdvance: !settings.autoAdvance });
    hapticsService.selection();
  };

  const toggleHighlightRelated = () => {
    updateSettings({ highlightRelatedCells: !settings.highlightRelatedCells });
    hapticsService.selection();
  };

  const setThemeId = (themeId: AppSettings['themeId']) => {
    updateSettings({ themeId });
    hapticsService.light();
    soundService.playTap();
  };

  const setOnboardingSeen = (seen: boolean) => {
    updateSettings({ hasSeenOnboarding: seen });
  };

  const resetAllSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    storageService.saveSettings(DEFAULT_SETTINGS);
    soundService.setEnabled(DEFAULT_SETTINGS.soundEnabled);
    hapticsService.setEnabled(DEFAULT_SETTINGS.hapticsEnabled);
  };

  const theme = useMemo(() => {
    return THEMES[settings.themeId] || THEMES['paper-classic'];
  }, [settings.themeId]);

  const value = useMemo(
    () => ({
      settings,
      theme,
      toggleSound,
      toggleMusic,
      toggleHaptics,
      toggleAutoAdvance,
      toggleHighlightRelated,
      setThemeId,
      setOnboardingSeen,
      resetAllSettings,
    }),
    [settings, theme]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
