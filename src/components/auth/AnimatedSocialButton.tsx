import React, { useRef } from 'react';
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS } from '../../theme/theme';
import { soundService } from '../../services/soundService';
import { hapticsService } from '../../services/hapticsService';

interface AnimatedSocialButtonProps {
  provider: 'google' | 'facebook';
  onPress: () => void;
  style?: ViewStyle;
}

export const AnimatedSocialButton: React.FC<AnimatedSocialButtonProps> = ({
  provider,
  onPress,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const isGoogle = provider === 'google';

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.94,
        useNativeDriver: true,
        speed: 30,
        bounciness: 6,
      }),
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 25,
        bounciness: 8,
      }),
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const handlePress = () => {
    soundService.playTap();
    hapticsService.medium();
    onPress();
  };

  const bgColor = isGoogle ? '#FFFFFF' : '#1877F2';
  const textColor = isGoogle ? '#1F2937' : '#FFFFFF';
  const iconColor = isGoogle ? '#EA4335' : '#FFFFFF';
  const iconName = isGoogle ? 'logo-google' : 'logo-facebook';
  const title = isGoogle ? 'Sign in with Google' : 'Sign in with Facebook';

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.button,
          {
            backgroundColor: bgColor,
            borderColor: isGoogle ? '#E5E7EB' : '#1877F2',
            shadowColor: isGoogle ? '#EA4335' : '#1877F2',
          },
        ]}
      >
        <View style={styles.iconWrapper}>
          <Ionicons name={iconName as any} size={20} color={iconColor} />
        </View>
        <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    width: '100%',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    gap: 12,
  },
  iconWrapper: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    letterSpacing: 0.3,
  },
});
