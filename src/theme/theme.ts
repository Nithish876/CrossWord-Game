export interface ThemeColors {
  id: string;
  name: string;
  isDark: boolean;
  background: string;
  surface: string;
  surfaceSubtle: string;
  surfaceGlass: string;
  border: string;
  borderGlow: string;
  primary: string;
  primaryGlow: string;
  secondary: string;
  accent: string;
  warning: string;
  error: string;
  success: string;
  gold: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  
  // Grid Cell Specific
  cellBg: string;
  cellBlocked: string;
  cellBorder: string;
  cellActiveBg: string;
  cellActiveBorder: string;
  cellHighlightBg: string;
  cellCorrectBg: string;
  cellErrorBg: string;
  cellText: string;
  cellNumberText: string;
  
  // Keyboard Specific
  keyBg: string;
  keySpecialBg: string;
  keyText: string;
  keyBorder: string;
  
  // Gradients
  primaryGradient: [string, string];
  cardGradient: [string, string];
  accentGradient: [string, string];
  goldGradient: [string, string];
}

export const THEMES: Record<string, ThemeColors> = {
  'paper-classic': {
    id: 'paper-classic',
    name: 'Classic Paper',
    isDark: false,
    background: '#F9F8F5',
    surface: '#FFFFFF',
    surfaceSubtle: '#F2ECE4',
    surfaceGlass: 'rgba(255, 255, 255, 0.95)',
    border: '#E2DCD2',
    borderGlow: 'rgba(30, 41, 59, 0.08)',
    primary: '#1E293B',
    primaryGlow: 'rgba(30, 41, 59, 0.08)',
    secondary: '#475569',
    accent: '#B91C1C',
    warning: '#D97706',
    error: '#DC2626',
    success: '#15803D',
    gold: '#B45309',
    text: '#1C1917',
    textSecondary: '#57534E',
    textMuted: '#A8A29E',
    textInverse: '#FFFFFF',
    
    cellBg: '#FFFFFF',
    cellBlocked: '#1C1917',
    cellBorder: '#D6CEC2',
    cellActiveBg: '#E0E7FF',
    cellActiveBorder: '#1E293B',
    cellHighlightBg: '#F1F5F9',
    cellCorrectBg: '#DCFCE7',
    cellErrorBg: '#FEE2E2',
    cellText: '#18181B',
    cellNumberText: '#78716C',
    
    keyBg: '#FFFFFF',
    keySpecialBg: '#EBE5DA',
    keyText: '#1C1917',
    keyBorder: '#D8D1C5',
    
    primaryGradient: ['#1E293B', '#334155'],
    cardGradient: ['#FFFFFF', '#F6F3ED'],
    accentGradient: ['#DC2626', '#991B1B'],
    goldGradient: ['#D97706', '#92400E'],
  },
  'midnight-black': {
    id: 'midnight-black',
    name: 'Midnight Black',
    isDark: true,
    background: '#000000',
    surface: '#0C0C0C',
    surfaceSubtle: '#171717',
    surfaceGlass: 'rgba(12, 12, 12, 0.9)',
    border: '#27272A',
    borderGlow: 'rgba(255, 255, 255, 0.2)',
    primary: '#F4F4F5',
    primaryGlow: 'rgba(255, 255, 255, 0.15)',
    secondary: '#A1A1AA',
    accent: '#E11D48',
    warning: '#F59E0B',
    error: '#EF4444',
    success: '#22C55E',
    gold: '#FBBF24',
    text: '#FAFAFA',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    textInverse: '#000000',
    
    cellBg: '#121212',
    cellBlocked: '#000000',
    cellBorder: '#27272A',
    cellActiveBg: '#27272A',
    cellActiveBorder: '#FAFAFA',
    cellHighlightBg: '#1C1C1E',
    cellCorrectBg: '#052E16',
    cellErrorBg: '#450A0A',
    cellText: '#FAFAFA',
    cellNumberText: '#A1A1AA',
    
    keyBg: '#18181B',
    keySpecialBg: '#0E0E11',
    keyText: '#FAFAFA',
    keyBorder: '#27272A',
    
    primaryGradient: ['#27272A', '#09090B'],
    cardGradient: ['#141414', '#050505'],
    accentGradient: ['#E11D48', '#9F1239'],
    goldGradient: ['#FBBF24', '#B45309'],
  },
  'dark-cyber': {
    id: 'dark-cyber',
    name: 'Cyberpunk Neon',
    isDark: true,
    background: '#0B0F19',
    surface: '#151C2C',
    surfaceSubtle: '#1C263B',
    surfaceGlass: 'rgba(21, 28, 44, 0.75)',
    border: '#273650',
    borderGlow: '#00F0FF',
    primary: '#00E5FF',
    primaryGlow: 'rgba(0, 229, 255, 0.35)',
    secondary: '#8A2BE2',
    accent: '#FF007A',
    warning: '#FFB800',
    error: '#FF3366',
    success: '#00F59B',
    gold: '#FFD700',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    textInverse: '#0B0F19',
    
    cellBg: '#131A29',
    cellBlocked: '#0A0D14',
    cellBorder: '#233047',
    cellActiveBg: '#005577',
    cellActiveBorder: '#00F0FF',
    cellHighlightBg: '#18344D',
    cellCorrectBg: '#083B28',
    cellErrorBg: '#4A1525',
    cellText: '#FFFFFF',
    cellNumberText: '#00E5FF',
    
    keyBg: '#1E293B',
    keySpecialBg: '#0F172A',
    keyText: '#F1F5F9',
    keyBorder: '#334155',
    
    primaryGradient: ['#00E5FF', '#0284C7'],
    cardGradient: ['#1E293B', '#0F172A'],
    accentGradient: ['#FF007A', '#7928CA'],
    goldGradient: ['#FFE259', '#FFA751'],
  },
  'cosmic-purple': {
    id: 'cosmic-purple',
    name: 'Cosmic Nebula',
    isDark: true,
    background: '#0D071E',
    surface: '#1A103C',
    surfaceSubtle: '#261854',
    surfaceGlass: 'rgba(26, 16, 60, 0.75)',
    border: '#38257B',
    borderGlow: '#B026FF',
    primary: '#A855F7',
    primaryGlow: 'rgba(168, 85, 247, 0.35)',
    secondary: '#EC4899',
    accent: '#6366F1',
    warning: '#F59E0B',
    error: '#EF4444',
    success: '#10B981',
    gold: '#FBBF24',
    text: '#FAF5FF',
    textSecondary: '#D8B4FE',
    textMuted: '#9333EA',
    textInverse: '#0D071E',
    
    cellBg: '#1F1445',
    cellBlocked: '#090414',
    cellBorder: '#392578',
    cellActiveBg: '#4C1D95',
    cellActiveBorder: '#C084FC',
    cellHighlightBg: '#2E1065',
    cellCorrectBg: '#064E3B',
    cellErrorBg: '#7F1D1D',
    cellText: '#FFFFFF',
    cellNumberText: '#D8B4FE',
    
    keyBg: '#2E1F61',
    keySpecialBg: '#1E1242',
    keyText: '#F3E8FF',
    keyBorder: '#4C3591',
    
    primaryGradient: ['#C084FC', '#7E22CE'],
    cardGradient: ['#261658', '#140A33'],
    accentGradient: ['#F43F5E', '#8B5CF6'],
    goldGradient: ['#FDE047', '#D97706'],
  },
  'sunset-amber': {
    id: 'sunset-amber',
    name: 'Sunset Gold',
    isDark: true,
    background: '#150E07',
    surface: '#261A10',
    surfaceSubtle: '#3A2718',
    surfaceGlass: 'rgba(38, 26, 16, 0.75)',
    border: '#533722',
    borderGlow: '#F59E0B',
    primary: '#F59E0B',
    primaryGlow: 'rgba(245, 158, 11, 0.35)',
    secondary: '#EF4444',
    accent: '#FB923C',
    warning: '#FBBF24',
    error: '#DC2626',
    success: '#22C55E',
    gold: '#FBBF24',
    text: '#FFFBEB',
    textSecondary: '#FDE68A',
    textMuted: '#B45309',
    textInverse: '#150E07',
    
    cellBg: '#2C1D13',
    cellBlocked: '#0D0804',
    cellBorder: '#4D311F',
    cellActiveBg: '#78350F',
    cellActiveBorder: '#FBBF24',
    cellHighlightBg: '#451A03',
    cellCorrectBg: '#14532D',
    cellErrorBg: '#7F1D1D',
    cellText: '#FFFFFF',
    cellNumberText: '#FDE68A',
    
    keyBg: '#3F2819',
    keySpecialBg: '#28180E',
    keyText: '#FEF3C7',
    keyBorder: '#5E3C26',
    
    primaryGradient: ['#FBBF24', '#EA580C'],
    cardGradient: ['#352014', '#1C0F08'],
    accentGradient: ['#FB7185', '#F97316'],
    goldGradient: ['#FEF08A', '#CA8A04'],
  },
  'emerald-glass': {
    id: 'emerald-glass',
    name: 'Emerald Matrix',
    isDark: true,
    background: '#041711',
    surface: '#0A2920',
    surfaceSubtle: '#103C30',
    surfaceGlass: 'rgba(10, 41, 32, 0.75)',
    border: '#1B5B49',
    borderGlow: '#10B981',
    primary: '#10B981',
    primaryGlow: 'rgba(16, 185, 129, 0.35)',
    secondary: '#06B6D4',
    accent: '#34D399',
    warning: '#F59E0B',
    error: '#EF4444',
    success: '#10B981',
    gold: '#F59E0B',
    text: '#ECFDF5',
    textSecondary: '#A7F3D0',
    textMuted: '#059669',
    textInverse: '#041711',
    
    cellBg: '#0C3328',
    cellBlocked: '#020C09',
    cellBorder: '#1A5342',
    cellActiveBg: '#064E3B',
    cellActiveBorder: '#34D399',
    cellHighlightBg: '#06392C',
    cellCorrectBg: '#047857',
    cellErrorBg: '#7F1D1D',
    cellText: '#FFFFFF',
    cellNumberText: '#6EE7B7',
    
    keyBg: '#134637',
    keySpecialBg: '#092A20',
    keyText: '#D1FAE5',
    keyBorder: '#1F6B55',
    
    primaryGradient: ['#34D399', '#059669'],
    cardGradient: ['#0E382C', '#061D16'],
    accentGradient: ['#2DD4BF', '#0284C7'],
    goldGradient: ['#FDE047', '#D97706'],
  },
};

export const FONTS = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extraBold: 'Poppins_800ExtraBold',
};
