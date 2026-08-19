import React from 'react';
import { Text, StyleSheet, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { FONTS } from '../../theme/theme';
import { useSettings } from '../../context/SettingsContext';
import { soundService } from '../../services/soundService';
import { hapticsService } from '../../services/hapticsService';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'glass' | 'danger';
  icon?: string;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  disabled = false,
  size = 'medium',
}) => {
  const { theme } = useSettings();

  const handlePress = () => {
    if (disabled) return;
    soundService.playTap();
    hapticsService.light();
    onPress();
  };

  const getGradientColors = (): [string, string] => {
    if (disabled) return ['#94A3B8', '#64748B'];
    switch (variant) {
      case 'primary':
        return theme.primaryGradient;
      case 'secondary':
        return ['#8A2BE2', '#6D28D9'];
      case 'accent':
        return theme.accentGradient;
      case 'danger':
        return ['#EF4444', '#B91C1C'];
      case 'glass':
      default:
        return theme.isDark
          ? ['rgba(30, 41, 59, 0.8)', 'rgba(15, 23, 42, 0.8)']
          : ['#F1ECE4', '#E7E0D5'];
    }
  };

  const paddingVertical = size === 'small' ? 8 : size === 'medium' ? 12 : 16;
  const paddingHorizontal = size === 'small' ? 14 : size === 'medium' ? 20 : 28;
  const fontSize = size === 'small' ? 13 : size === 'medium' ? 15 : 17;
  const iconSize = size === 'small' ? 16 : size === 'medium' ? 18 : 22;

  const isGlass = variant === 'glass';
  const textColor = isGlass ? theme.text : '#FFFFFF';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      disabled={disabled}
      style={[styles.wrapper, style]}
    >
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradientContainer,
          {
            paddingVertical,
            paddingHorizontal,
            opacity: disabled ? 0.6 : 1,
            borderColor: isGlass ? theme.border : 'transparent',
            borderWidth: isGlass ? 1 : 0,
            shadowColor: theme.isDark ? theme.primaryGlow : 'rgba(0,0,0,0.06)',
            shadowOpacity: theme.isDark ? 0.3 : 0.05,
          },
        ]}
      >
        {icon && iconPosition === 'left' && (
          <Ionicons
            name={icon as any}
            size={iconSize}
            color={textColor}
            style={styles.iconLeft}
          />
        )}
        <Text style={[styles.titleText, { fontSize, color: textColor }, textStyle]}>{title}</Text>
        {icon && iconPosition === 'right' && (
          <Ionicons
            name={icon as any}
            size={iconSize}
            color={textColor}
            style={styles.iconRight}
          />
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  gradientContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  titleText: {
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});

