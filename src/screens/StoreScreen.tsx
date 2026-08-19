import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Linking,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import confetti from 'canvas-confetti';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { HeaderBar } from '../components/common/HeaderBar';
import { DiamondPack } from '../types';
import { FONTS } from '../theme/theme';
import { soundService } from '../services/soundService';
import { hapticsService } from '../services/hapticsService';

const DIAMOND_PACKS: DiamondPack[] = [
  {
    id: 'pack-starter',
    title: 'Pouch of Gems',
    subtitle: 'Great for quick hints & clues',
    diamonds: 100,
    bonusDiamonds: 0,
    price: '$0.99',
    icon: 'diamond-outline',
    gradient: ['#00E5FF', '#0284C7'],
  },
  {
    id: 'pack-adventurer',
    title: 'Adventurer Satchel',
    subtitle: '+50 Extra Free Diamonds',
    diamonds: 300,
    bonusDiamonds: 50,
    price: '$1.99',
    badge: 'MOST POPULAR',
    icon: 'diamond',
    gradient: ['#8A2BE2', '#6D28D9'],
  },
  {
    id: 'pack-champion',
    title: 'Champion Vault',
    subtitle: '+200 Extra Free Diamonds',
    diamonds: 750,
    bonusDiamonds: 200,
    price: '$3.99',
    badge: 'BEST VALUE',
    icon: 'gift',
    gradient: ['#10B981', '#047857'],
  },
  {
    id: 'pack-legendary',
    title: 'Legendary Treasury',
    subtitle: '+800 Extra Free Diamonds',
    diamonds: 2000,
    bonusDiamonds: 800,
    price: '$7.99',
    badge: 'MEGA VALUE',
    icon: 'trophy',
    gradient: ['#F59E0B', '#B45309'],
  },
];

export const StoreScreen: React.FC = () => {
  const { stats, addCoins } = useProgress();
  const { theme } = useSettings();
  const [purchasedPack, setPurchasedPack] = useState<string | null>(null);

  const handlePurchase = (pack: DiamondPack) => {
    const totalDiamonds = pack.diamonds + pack.bonusDiamonds;
    addCoins(totalDiamonds);
    soundService.playLevelVictory();
    hapticsService.success();

    if (Platform.OS === 'web') {
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.5 },
          colors: ['#00E5FF', '#FFD700', '#10B981', '#8A2BE2'],
        });
      } catch {
        // Ignore
      }
    }

    setPurchasedPack(`+${totalDiamonds} Diamonds Added!`);
    setTimeout(() => {
      setPurchasedPack(null);
    }, 3000);
  };

  const handleOpenPortfolio = async () => {
    const url = 'https://nithishdev-five.vercel.app/';
    try {
      await Linking.openURL(url);
    } catch {
      // Ignore
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <HeaderBar />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Hero */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Diamond Top-Up Store</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Fuel your word journey with hints, letter reveals & bonus solutions
          </Text>
        </View>

        {/* Purchase Confirmation Toast */}
        {purchasedPack && (
          <View style={[styles.successBanner, { borderColor: theme.success, backgroundColor: 'rgba(0, 245, 155, 0.2)' }]}>
            <Ionicons name="sparkles" size={20} color={theme.success} />
            <Text style={[styles.successText, { color: theme.success }]}>{purchasedPack}</Text>
          </View>
        )}

        {/* Current Balance Banner */}
        <LinearGradient
          colors={theme.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.balanceCard, { borderColor: theme.border, shadowColor: theme.primaryGlow }]}
        >
          <View style={styles.balanceLeft}>
            <View style={[styles.gemIconCircle, { backgroundColor: 'rgba(0, 229, 255, 0.15)', borderColor: theme.primary }]}>
              <Ionicons name="diamond" size={28} color={theme.primary} />
            </View>
            <View>
              <Text style={[styles.balanceLabel, { color: theme.textSecondary }]}>Current Balance</Text>
              <Text style={[styles.balanceAmount, { color: theme.text }]}>
                {stats.coins} <Text style={{ color: theme.primary, fontSize: 16 }}>Diamonds</Text>
              </Text>
            </View>
          </View>

          <View style={[styles.statusPill, { borderColor: theme.success, backgroundColor: 'rgba(0, 245, 155, 0.1)' }]}>
            <Ionicons name="shield-checkmark" size={14} color={theme.success} />
            <Text style={[styles.statusText, { color: theme.success }]}>Instant Delivery</Text>
          </View>
        </LinearGradient>

        {/* Developer Indie Support Notice */}
        <View style={[styles.supportNoticeCard, { backgroundColor: 'rgba(255, 0, 122, 0.08)', borderColor: 'rgba(255, 0, 122, 0.3)' }]}>
          <View style={styles.supportHeader}>
            <Ionicons name="heart" size={22} color="#FF007A" />
            <Text style={[styles.supportTitle, { color: theme.text }]}>Indie Developer Support</Text>
          </View>
          <Text style={[styles.supportBody, { color: theme.textSecondary }]}>
            By purchasing gems, you are directly supporting the indie developer (<Text style={{ color: theme.primary, fontFamily: FONTS.bold }}>Nithish</Text>) to craft more exciting crossword stages, innovative game modes, and weekly fresh puzzles! 💖
          </Text>
        </View>

        {/* Packs Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Available Gem Packs</Text>

          <View style={styles.packsGrid}>
            {DIAMOND_PACKS.map((pack) => {
              const total = pack.diamonds + pack.bonusDiamonds;

              return (
                <TouchableOpacity
                  key={pack.id}
                  activeOpacity={0.9}
                  onPress={() => handlePurchase(pack)}
                  style={[
                    styles.packCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: pack.badge ? theme.primary : theme.border,
                      borderWidth: pack.badge ? 2 : 1,
                      shadowColor: pack.badge ? theme.primaryGlow : 'transparent',
                    },
                  ]}
                >
                  {pack.badge && (
                    <View style={[styles.packBadge, { backgroundColor: theme.primary }]}>
                      <Text style={styles.packBadgeText}>{pack.badge}</Text>
                    </View>
                  )}

                  <LinearGradient
                    colors={pack.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.packIconHeader}
                  >
                    <Ionicons name={pack.icon as any} size={32} color="#FFFFFF" />
                    <Text style={styles.packDiamondTotal}>{total} 💎</Text>
                  </LinearGradient>

                  <View style={styles.packBody}>
                    <Text style={[styles.packTitle, { color: theme.text }]}>{pack.title}</Text>
                    <Text style={[styles.packSub, { color: theme.textSecondary }]}>
                      {pack.subtitle}
                    </Text>

                    <View style={[styles.buyBtn, { backgroundColor: theme.primary }]}>
                      <Text style={[styles.buyBtnText, { color: '#FFFFFF' }]}>{pack.price}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Bottom Portfolio Link */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleOpenPortfolio}
          style={[styles.footerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <View style={styles.footerLeft}>
            <Ionicons name="code-slash" size={20} color={theme.primary} />
            <View>
              <Text style={[styles.footerDevTitle, { color: theme.text }]}>Made with ❤️ by Nithish</Text>
              <Text style={[styles.footerUrl, { color: theme.textMuted }]}>
                https://nithishdev-five.vercel.app/
              </Text>
            </View>
          </View>
          <Ionicons name="open-outline" size={18} color={theme.primary} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 18,
  },
  header: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 8,
    justifyContent: 'center',
  },
  successText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  balanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  gemIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  balanceAmount: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  supportNoticeCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 6,
  },
  supportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  supportTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  supportBody: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
  },
  packsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  packCard: {
    width: '48%',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  packBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  packBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    color: 'white',
    letterSpacing: 0.5,
  },
  packIconHeader: {
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  packDiamondTotal: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  packBody: {
    padding: 12,
    gap: 4,
    alignItems: 'center',
  },
  packTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    textAlign: 'center',
  },
  packSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 6,
  },
  buyBtn: {
    width: '100%',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: '#0B0F19',
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 4,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerDevTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  footerUrl: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    marginTop: 2,
  },
});
