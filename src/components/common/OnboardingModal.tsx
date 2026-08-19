import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  SafeAreaView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';
import { FONTS } from '../../theme/theme';
import { soundService } from '../../services/soundService';
import { hapticsService } from '../../services/hapticsService';

interface OnboardingModalProps {
  visible: boolean;
  onClose: () => void;
}

interface SlideData {
  id: string;
  stepNumber: number;
  category: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  bulletPoints: string[];
  type: 'grid' | 'typing' | 'hints' | 'ranks';
}

const ONBOARDING_SLIDES: SlideData[] = [
  {
    id: 'grid-controls',
    stepNumber: 1,
    category: 'BOARD CONTROLS',
    title: 'Select Cells & Flip Direction',
    subtitle: 'Navigate crossword words effortlessly with simple tap gestures',
    icon: 'grid-outline',
    bulletPoints: [
      'Tap any cell in the grid to focus and highlight its word.',
      'Tap the same cell again to toggle between Across and Down clues.',
      'Active words and intersecting cells highlight automatically.',
    ],
    type: 'grid',
  },
  {
    id: 'fast-typing',
    stepNumber: 2,
    category: 'FAST ENTRY',
    title: 'Typing & Auto-Advance',
    subtitle: 'Streamlined input designed for fast, comfortable solving',
    icon: 'keypad-outline',
    bulletPoints: [
      'Use the bottom keypad to type answers one letter at a time.',
      'Cursor automatically advances to the next cell after each letter.',
      'Press Backspace to delete or step back to previous letters.',
    ],
    type: 'typing',
  },
  {
    id: 'clues-hints',
    stepNumber: 3,
    category: 'SOLVING ASSISTANCE',
    title: 'Clues & Helpful Hints',
    subtitle: 'Read clues easily and use hints when you need assistance',
    icon: 'bulb-outline',
    bulletPoints: [
      'The Clue Bar shows the active clue, number, and word length.',
      'Reveal Letter (15 💎) reveals the letter in your selected square.',
      'Reveal Word (40 💎) or Check Errors (20 💎) keep your solve on track.',
    ],
    type: 'hints',
  },
  {
    id: 'stars-ranks',
    stepNumber: 4,
    category: 'PROGRESSION',
    title: 'Stars, XP & Rank Mastery',
    subtitle: 'Clear stages, earn rewards, and climb through 9 rank tiers',
    icon: 'trophy-outline',
    bulletPoints: [
      'Solve puzzles quickly with minimal hints to score up to 3 Stars.',
      'Earn XP with every solved word to advance from Rookie I to Legendary.',
      'Maintain daily solve streaks for extra bonus XP and free diamonds.',
    ],
    type: 'ranks',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ visible, onClose }) => {
  const { theme, setOnboardingSeen } = useSettings();
  const { width: windowWidth } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const scrollRef = useRef<ScrollView>(null);

  const isDark = theme.isDark;
  const slideWidth = Math.min(windowWidth - 32, 460);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / slideWidth);
    if (index >= 0 && index < ONBOARDING_SLIDES.length && index !== currentIndex) {
      setCurrentIndex(index);
    }
  };

  const handleNext = () => {
    soundService.playTap();
    hapticsService.light();
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      scrollRef.current?.scrollTo({ x: nextIdx * slideWidth, animated: true });
    } else {
      handleFinish();
    }
  };

  const handleBack = () => {
    soundService.playTap();
    hapticsService.light();
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      scrollRef.current?.scrollTo({ x: prevIdx * slideWidth, animated: true });
    }
  };

  const handleFinish = () => {
    soundService.playTap();
    hapticsService.light();
    setOnboardingSeen(true);
    onClose();
  };

  const renderVisualMockup = (type: SlideData['type']) => {
    switch (type) {
      case 'grid':
        return (
          <View style={[styles.mockupCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <View style={styles.gridMockupContainer}>
              <View style={styles.gridRow}>
                <View style={[styles.miniCell, styles.cellActive, { borderColor: theme.primary, backgroundColor: theme.cellActiveBg }]}>
                  <Text style={[styles.miniCellNum, { color: theme.primary }]}>1</Text>
                  <Text style={[styles.miniCellChar, { color: theme.cellText }]}>W</Text>
                </View>
                <View style={[styles.miniCell, styles.cellHighlight, { borderColor: theme.border, backgroundColor: theme.cellHighlightBg }]}>
                  <Text style={[styles.miniCellChar, { color: theme.cellText }]}>O</Text>
                </View>
                <View style={[styles.miniCell, styles.cellHighlight, { borderColor: theme.border, backgroundColor: theme.cellHighlightBg }]}>
                  <Text style={[styles.miniCellChar, { color: theme.cellText }]}>R</Text>
                </View>
                <View style={[styles.miniCell, styles.cellHighlight, { borderColor: theme.border, backgroundColor: theme.cellHighlightBg }]}>
                  <Text style={[styles.miniCellChar, { color: theme.cellText }]}>D</Text>
                </View>
              </View>
              <View style={styles.gridRow}>
                <View style={[styles.miniCell, { borderColor: theme.border, backgroundColor: theme.cellHighlightBg }]}>
                  <Text style={[styles.miniCellChar, { color: theme.cellText }]}>A</Text>
                </View>
                <View style={[styles.miniCell, { backgroundColor: theme.cellBlocked, borderColor: theme.cellBlocked }]} />
                <View style={[styles.miniCell, { backgroundColor: theme.cellBlocked, borderColor: theme.cellBlocked }]} />
                <View style={[styles.miniCell, { backgroundColor: theme.cellBlocked, borderColor: theme.cellBlocked }]} />
              </View>
            </View>
            <View style={[styles.cluePillDemo, { borderColor: theme.primary, backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : '#FFFFFF' }]}>
              <Ionicons name="swap-horizontal-outline" size={14} color={theme.primary} />
              <Text style={[styles.cluePillDemoText, { color: theme.primary }]}>1 ACROSS • 4 Letters</Text>
            </View>
          </View>
        );

      case 'typing':
        return (
          <View style={[styles.mockupCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <View style={styles.inputDemoRow}>
              <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
                <Text style={[styles.inputBoxText, { color: theme.text }]}>P</Text>
              </View>
              <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
                <Text style={[styles.inputBoxText, { color: theme.text }]}>L</Text>
              </View>
              <View style={[styles.inputBox, { borderColor: theme.primary, backgroundColor: theme.cellActiveBg }]}>
                <Text style={[styles.inputBoxText, { color: theme.primary }]}>A</Text>
                <View style={[styles.cursorIndicator, { backgroundColor: theme.primary }]} />
              </View>
              <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.surface, opacity: 0.5 }]}>
                <Text style={[styles.inputBoxText, { color: theme.textMuted }]}>Y</Text>
              </View>
            </View>
            <View style={styles.keyboardMockupRow}>
              {['Q', 'W', 'E', 'R', 'T', 'Y'].map((letter) => (
                <View key={letter} style={[styles.miniKey, { backgroundColor: theme.keyBg, borderColor: theme.keyBorder }]}>
                  <Text style={[styles.miniKeyText, { color: theme.keyText }]}>{letter}</Text>
                </View>
              ))}
            </View>
          </View>
        );

      case 'hints':
        return (
          <View style={[styles.mockupCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <View style={styles.hintsDemoList}>
              <View style={[styles.hintDemoItem, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.hintDemoLeft}>
                  <Ionicons name="bulb-outline" size={16} color={theme.gold} />
                  <Text style={[styles.hintDemoTitle, { color: theme.text }]}>Reveal Letter</Text>
                </View>
                <View style={[styles.hintCostPill, { backgroundColor: isDark ? 'rgba(234, 179, 8, 0.15)' : '#FEF3C7' }]}>
                  <Text style={[styles.hintCostText, { color: theme.gold }]}>15 💎</Text>
                </View>
              </View>
              <View style={[styles.hintDemoItem, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.hintDemoLeft}>
                  <Ionicons name="book-outline" size={16} color={theme.primary} />
                  <Text style={[styles.hintDemoTitle, { color: theme.text }]}>Reveal Word</Text>
                </View>
                <View style={[styles.hintCostPill, { backgroundColor: isDark ? 'rgba(2, 132, 199, 0.15)' : '#E0F2FE' }]}>
                  <Text style={[styles.hintCostText, { color: theme.primary }]}>40 💎</Text>
                </View>
              </View>
            </View>
          </View>
        );

      case 'ranks':
        return (
          <View style={[styles.mockupCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <View style={styles.rankDemoRow}>
              <View style={styles.starsDemo}>
                {[1, 2, 3].map((star) => (
                  <Ionicons key={star} name="star" size={22} color="#CA8A04" />
                ))}
              </View>
              <View style={[styles.rankDemoBadge, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Ionicons name="shield-checkmark-outline" size={16} color={theme.success} />
                <Text style={[styles.rankDemoText, { color: theme.text }]}>Tier Mastery • Level Up</Text>
              </View>
            </View>
          </View>
        );
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <SafeAreaView style={[styles.backdrop, { backgroundColor: isDark ? 'rgba(0,0,0,0.88)' : 'rgba(28, 25, 23, 0.65)' }]}>
        <View style={[styles.containerCard, { width: slideWidth, backgroundColor: theme.surface, borderColor: theme.border }]}>
          {/* Top Bar: Step & Skip */}
          <View style={styles.topBar}>
            <View style={[styles.stepPill, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <Text style={[styles.stepPillText, { color: theme.textSecondary }]}>
                Step {currentIndex + 1} of {ONBOARDING_SLIDES.length}
              </Text>
            </View>

            <TouchableOpacity onPress={handleFinish} activeOpacity={0.7} style={styles.skipBtn}>
              <Text style={[styles.skipBtnText, { color: theme.textMuted }]}>Skip</Text>
            </TouchableOpacity>
          </View>

          {/* Slide Carousel */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
            scrollEventThrottle={16}
            style={styles.carouselScrollView}
          >
            {ONBOARDING_SLIDES.map((slide) => (
              <View key={slide.id} style={[styles.slideContent, { width: slideWidth - 40 }]}>
                {/* Header Icon & Tag */}
                <View style={styles.slideHeader}>
                  <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : theme.surfaceSubtle, borderColor: theme.border }]}>
                    <Ionicons name={slide.icon} size={28} color={theme.primary} />
                  </View>
                  <Text style={[styles.categoryTag, { color: theme.textMuted }]}>{slide.category}</Text>
                  <Text style={[styles.slideTitle, { color: theme.text }]}>{slide.title}</Text>
                  <Text style={[styles.slideSubtitle, { color: theme.textSecondary }]}>{slide.subtitle}</Text>
                </View>

                {/* Visual Mockup */}
                {renderVisualMockup(slide.type)}

                {/* Bullet Points */}
                <View style={styles.bulletList}>
                  {slide.bulletPoints.map((bullet, bIdx) => (
                    <View key={bIdx} style={styles.bulletRow}>
                      <View style={[styles.bulletDot, { backgroundColor: theme.primary }]} />
                      <Text style={[styles.bulletText, { color: theme.textSecondary }]}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Bottom Controls */}
          <View style={styles.bottomBar}>
            {/* Pagination Dots */}
            <View style={styles.dotsContainer}>
              {ONBOARDING_SLIDES.map((_, dotIdx) => {
                const isActive = dotIdx === currentIndex;
                return (
                  <View
                    key={dotIdx}
                    style={[
                      styles.dot,
                      {
                        backgroundColor: isActive ? theme.primary : theme.border,
                        width: isActive ? 20 : 6,
                      },
                    ]}
                  />
                );
              })}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionBtnRow}>
              {currentIndex > 0 && (
                <TouchableOpacity
                  onPress={handleBack}
                  activeOpacity={0.8}
                  style={[styles.backBtn, { borderColor: theme.border, backgroundColor: theme.surfaceSubtle }]}
                >
                  <Ionicons name="arrow-back" size={16} color={theme.text} />
                  <Text style={[styles.backBtnText, { color: theme.text }]}>Back</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={handleNext}
                activeOpacity={0.85}
                style={[
                  styles.nextBtn,
                  {
                    backgroundColor: theme.primary,
                    flex: currentIndex === 0 ? 1 : undefined,
                  },
                ]}
              >
                <Text style={styles.nextBtnText}>
                  {currentIndex === ONBOARDING_SLIDES.length - 1 ? 'Get Started' : 'Next'}
                </Text>
                <Ionicons
                  name={currentIndex === ONBOARDING_SLIDES.length - 1 ? 'checkmark' : 'arrow-forward'}
                  size={16}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  containerCard: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: 20,
    maxHeight: '92%',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stepPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  stepPillText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  skipBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  skipBtnText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  carouselScrollView: {
    marginVertical: 4,
  },
  slideContent: {
    paddingHorizontal: 4,
    paddingVertical: 8,
    gap: 12,
  },
  slideHeader: {
    alignItems: 'center',
    gap: 4,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  categoryTag: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 1,
  },
  slideTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    textAlign: 'center',
  },
  slideSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  mockupCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  gridMockupContainer: {
    gap: 3,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 3,
  },
  miniCell: {
    width: 32,
    height: 32,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cellActive: {
    borderWidth: 1.5,
  },
  cellHighlight: {},
  miniCellNum: {
    position: 'absolute',
    top: 1,
    left: 2,
    fontFamily: FONTS.medium,
    fontSize: 7,
  },
  miniCellChar: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  cluePillDemo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  cluePillDemoText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  inputDemoRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  inputBox: {
    width: 36,
    height: 38,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  inputBoxText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  cursorIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 14,
    height: 2,
    borderRadius: 1,
  },
  keyboardMockupRow: {
    flexDirection: 'row',
    gap: 4,
  },
  miniKey: {
    width: 28,
    height: 32,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniKeyText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  hintsDemoList: {
    width: '100%',
    gap: 8,
  },
  hintDemoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  hintDemoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hintDemoTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  hintCostPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hintCostText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  rankDemoRow: {
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  starsDemo: {
    flexDirection: 'row',
    gap: 6,
  },
  rankDemoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  rankDemoText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  bulletList: {
    gap: 6,
    paddingHorizontal: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 6,
  },
  bulletText: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  bottomBar: {
    marginTop: 8,
    gap: 14,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  backBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  nextBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
