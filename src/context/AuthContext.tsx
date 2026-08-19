import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { UserProfile } from '../types';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { hapticsService } from '../services/hapticsService';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  register: (username: string, email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  loginWithSocial: (provider: 'google' | 'facebook') => Promise<{ success: boolean; message?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message?: string }>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const DEFAULT_GUEST_PROFILE: UserProfile = {
  id: 'guest_player',
  email: '',
  username: 'Word Solver',
  avatarIcon: 'person-outline',
  avatarColor: '#0284C7',
  dailyStatus: 'Solving daily crossword puzzles ☕',
  isLoggedIn: false,
  joinedDate: new Date().toISOString().split('T')[0],
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    storageService.loadAuth().then((savedUser) => {
      setUser(savedUser || DEFAULT_GUEST_PROFILE);
      setIsLoading(false);
    });
  }, []);

  const login = useCallback(async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    if (!email || !email.includes('@')) {
      soundService.playError();
      hapticsService.warning();
      return { success: false, message: 'Please enter a valid email address.' };
    }

    const username = email.split('@')[0];
    const profile: UserProfile = {
      id: `user_${Date.now()}`,
      email,
      username: username.charAt(0).toUpperCase() + username.slice(1),
      avatarIcon: user?.avatarIcon || 'person-outline',
      avatarColor: user?.avatarColor || '#0284C7',
      dailyStatus: user?.dailyStatus || 'Solving daily crossword puzzles ☕',
      isLoggedIn: true,
      authProvider: 'email',
      joinedDate: new Date().toISOString().split('T')[0],
    };

    setUser(profile);
    await storageService.saveAuth(profile);
    soundService.playCorrectWord();
    hapticsService.success();
    return { success: true };
  }, [user]);

  const register = useCallback(
    async (username: string, email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
      if (!username || username.trim().length < 2) {
        soundService.playError();
        hapticsService.warning();
        return { success: false, message: 'Username must be at least 2 characters.' };
      }
      if (!email || !email.includes('@')) {
        soundService.playError();
        hapticsService.warning();
        return { success: false, message: 'Please enter a valid email address.' };
      }

      const profile: UserProfile = {
        id: `user_${Date.now()}`,
        email,
        username: username.trim(),
        avatarIcon: user?.avatarIcon || 'person-outline',
        avatarColor: user?.avatarColor || '#0284C7',
        dailyStatus: user?.dailyStatus || 'Solving daily crossword puzzles ☕',
        isLoggedIn: true,
        authProvider: 'email',
        joinedDate: new Date().toISOString().split('T')[0],
      };

      setUser(profile);
      await storageService.saveAuth(profile);
      soundService.playLevelVictory();
      hapticsService.success();
      return { success: true };
    },
    [user]
  );

  const loginWithSocial = useCallback(
    async (provider: 'google' | 'facebook'): Promise<{ success: boolean; message?: string }> => {
      const dummyNames = provider === 'google' ? 'Google Player' : 'Facebook Player';
      const dummyEmail = provider === 'google' ? 'player@gmail.com' : 'player@facebook.com';

      const profile: UserProfile = {
        id: `social_${provider}_${Date.now()}`,
        email: dummyEmail,
        username: dummyNames,
        avatarIcon: user?.avatarIcon || 'person-outline',
        avatarColor: user?.avatarColor || '#0284C7',
        dailyStatus: user?.dailyStatus || 'Solving daily crossword puzzles ☕',
        isLoggedIn: true,
        authProvider: provider,
        joinedDate: new Date().toISOString().split('T')[0],
      };

      setUser(profile);
      await storageService.saveAuth(profile);
      soundService.playCorrectWord();
      hapticsService.success();
      return { success: true };
    },
    [user]
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<{ success: boolean; message?: string }> => {
    if (!email || !email.includes('@')) {
      soundService.playError();
      hapticsService.warning();
      return { success: false, message: 'Please enter a valid email address.' };
    }
    soundService.playHint();
    hapticsService.success();
    return { success: true, message: `Password reset link has been dispatched to ${email}.` };
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>): Promise<void> => {
      setUser((prev) => {
        const next = { ...(prev || DEFAULT_GUEST_PROFILE), ...updates };
        storageService.saveAuth(next);
        return next;
      });
      soundService.playTap();
      hapticsService.light();
    },
    []
  );

  const logout = useCallback(async () => {
    setUser(DEFAULT_GUEST_PROFILE);
    await storageService.saveAuth(DEFAULT_GUEST_PROFILE);
    soundService.playTap();
    hapticsService.light();
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user?.isLoggedIn,
      isLoading,
      login,
      register,
      loginWithSocial,
      sendPasswordReset,
      updateProfile,
      logout,
    }),
    [user, isLoading, login, register, loginWithSocial, sendPasswordReset, updateProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
