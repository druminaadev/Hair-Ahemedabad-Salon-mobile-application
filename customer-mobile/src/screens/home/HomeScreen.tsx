import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Dimensions, FlatList, Animated, Image, StatusBar, Platform
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Search, MapPin, Star, Bell, ChevronRight, Clock, Zap,
  TrendingUp, Heart, Scissors, Sparkles, Droplets, Brush, Palette, LayoutGrid
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HomeStackParamList } from '@/types/navigation';
import { DEMO_SALONS, DEMO_BOOKINGS, DEMO_USER } from '@/data/demo';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { Salon } from '@/types/models';
import { BookingStatus } from '@/types/models';
import { colors } from '@/constants/colors';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;
const { width } = Dimensions.get('window');

// ─── Data & Helpers ──────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: 'all',     name: 'All',     icon: LayoutGrid, color: '#3B82F6', bg: '#DBEAFE' },
  { id: 'hair',    name: 'Haircut', icon: Scissors,   color: '#8B5CF6', bg: '#EDE9FE' },
  { id: 'facial',  name: 'Facial',  icon: Sparkles,   color: '#EC4899', bg: '#FCE7F3' },
  { id: 'spa',     name: 'Spa',     icon: Droplets,   color: '#14B8A6', bg: '#CCFBF1' },
  { id: 'nails',   name: 'Nails',   icon: Brush,      color: '#F59E0B', bg: '#FEF3C7' },
  { id: 'makeup',  name: 'Makeup',  icon: Palette,    color: '#EF4444', bg: '#FEE2E2' },
  { id: 'massage', name: 'Massage', icon: Heart,      color: '#10B981', bg: '#D1FAE5' },
];

const OFFERS = [
  { id: 'o1', title: '20% Off This Weekend!',  sub: 'Code: WEEKEND20',  emoji: '🎉', colors: ['#3B82F6', '#1E40AF'] },
  { id: 'o2', title: 'Free Hair Spa Today',    sub: 'On orders above ₹999', emoji: '✨', colors: ['#8B5CF6', '#6366F1'] },
  { id: 'o3', title: 'Refer & Earn ₹100',      sub: 'Per successful referral', emoji: '🎁', colors: ['#10B981', '#059669'] },
];

const getSalonImage = (index: number) => {
  const images = [
    'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1595476108010-b4d1f10d5e43?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80',
  ];
  return images[index % images.length];
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const OfferBanner = ({ item, onPress }: { item: typeof OFFERS[0]; onPress: () => void }) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.95}>
      <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.offerCard}>
        <View style={styles.offerCircle} />
        <View style={styles.offerCircle2} />
        <View style={styles.offerContent}>
          <View>
            <Text style={styles.offerTitle}>{item.title}</Text>
            <Text style={styles.offerSub}>{item.sub}</Text>
          </View>
          <View style={styles.offerBadge}>
            <Text style={styles.offerBadgeText}>Claim</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const SalonCardHorizontal = ({ item, index, onPress }: { item: Salon; index: number; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.salonCardH}>
    <Image source={{ uri: getSalonImage(index + 2) }} style={styles.salonImageH} />
    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.salonImageGradientH} />
    <View style={styles.ratingBadgeH}>
      <Star size={12} color="#F59E0B" fill="#F59E0B" />
      <Text style={styles.ratingBadgeText}>{item.rating}</Text>
    </View>
    <View style={styles.salonInfoH}>
      <Text style={styles.salonNameH} numberOfLines={1}>{item.name}</Text>
      <View style={styles.salonMetaRowH}>
        <MapPin size={12} color="#CBD5E1" />
        <Text style={styles.salonAddrH} numberOfLines={1}>{item.addressLine1}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const SalonCardVertical = ({ item, index, onPress }: { item: Salon; index: number; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.salonCardV}>
    <View style={styles.salonImageContainerV}>
      <Image source={{ uri: getSalonImage(index) }} style={styles.salonImageV} />
      <View style={styles.distanceBadge}>
        <MapPin size={10} color={colors.textPrimary} />
        <Text style={styles.distanceBadgeText}>{item.distance} km</Text>
      </View>
    </View>
    <View style={styles.salonInfoV}>
      <View style={styles.salonVTop}>
        <Text style={styles.salonNameV} numberOfLines={1}>{item.name}</Text>
        <View style={styles.salonMetaRow}>
          <Star size={14} color={colors.warning} fill={colors.warning} />
          <Text style={styles.salonRatingV}>{item.rating}</Text>
        </View>
      </View>
      <Text style={styles.salonAddrV} numberOfLines={1}>{item.addressLine1}, {item.city}</Text>
      <View style={styles.salonVBottom}>
        <Text style={styles.salonReviewsV}>{item.totalReviews} reviews</Text>
        <TouchableOpacity style={styles.bookNowBtn} onPress={onPress}>
          <Text style={styles.bookNowText}>Book</Text>
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function HomeScreen({ navigation }: Props) {
  const user = useAuthStore((s) => s.user) ?? DEMO_USER;
  const [selectedCat, setSelectedCat] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [offerIdx, setOfferIdx] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const unreadNotifs = useNotificationStore((s) => s.unreadCount());
  const upcomingBooking = DEMO_BOOKINGS.find((b) => b.status === BookingStatus.CONFIRMED);

  const nearbySalons = [...DEMO_SALONS].sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  const topRatedSalons = [...DEMO_SALONS].sort((a, b) => b.rating - a.rating);
  const filteredSalons = selectedCat === 'all' ? nearbySalons : nearbySalons.slice(0, 3);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 700));
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      
      {/* ── Custom Header ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80' }} style={styles.avatarImage} />
          </View>
          <View>
            <Text style={styles.greetingText}>{greeting()},</Text>
            <Text style={styles.userName}>{user.name?.split(' ')[0] ?? 'There'} 👋</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => navigation.getParent()?.navigate('ProfileTab', { screen: 'Notifications' })}
          >
            <Bell size={22} color={colors.textPrimary} />
            {unreadNotifs > 0 && (
              <View style={styles.notifDot} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* ── Search Bar ── */}
        <TouchableOpacity style={styles.searchContainer} onPress={() => navigation.navigate('Search')} activeOpacity={0.9}>
          <View style={styles.searchInner}>
            <Search size={20} color={colors.textTertiary} />
            <Text style={styles.searchPlaceholder}>Search for salons, services...</Text>
          </View>
          <View style={styles.filterBtn}>
            <Zap size={16} color={colors.white} />
          </View>
        </TouchableOpacity>

        {/* ── Upcoming Booking ── */}
        {upcomingBooking && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.getParent()?.navigate('BookingsTab', { screen: 'BookingDetail', params: { id: upcomingBooking.id } })}
            style={styles.upcomingWrapper}
          >
            <LinearGradient colors={['#0F172A', '#1E293B']} start={{x:0, y:0}} end={{x:1, y:1}} style={styles.upcomingCard}>
              <View style={styles.upcomingTopRow}>
                <View style={styles.upcomingBadge}>
                  <Text style={styles.upcomingBadgeText}>Upcoming</Text>
                </View>
                <Clock size={16} color={colors.gray400} />
              </View>
              <Text style={styles.upcomingSalonName}>{upcomingBooking.salonName}</Text>
              <Text style={styles.upcomingDate}>
                {new Date(upcomingBooking.bookingDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })} • {upcomingBooking.startTime}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* ── Offers Carousel ── */}
        <View style={styles.offerSection}>
          <FlatList
            data={OFFERS}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(i) => i.id}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
            onMomentumScrollEnd={(e) => setOfferIdx(Math.round(e.nativeEvent.contentOffset.x / (width - 32)))}
            renderItem={({ item }) => (
              <OfferBanner item={item} onPress={() => navigation.navigate('SalonList', {})} />
            )}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}
            snapToInterval={width - 40 + 16}
            decelerationRate="fast"
          />
          <View style={styles.offerDots}>
            {OFFERS.map((_, i) => (
              <View key={i} style={[styles.offerDot, offerIdx === i && styles.offerDotActive]} />
            ))}
          </View>
        </View>

        {/* ── Categories Grid ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>What are you looking for?</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catList}>
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat.id;
              const Icon = cat.icon;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.catItem}
                  onPress={() => setSelectedCat(cat.id)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.catIconWrapper, active && { backgroundColor: cat.color }, !active && { backgroundColor: cat.bg }]}>
                    <Icon size={24} color={active ? '#FFF' : cat.color} />
                  </View>
                  <Text style={[styles.catName, active && styles.catNameActive]}>{cat.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Top Rated — Horizontal Cards ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Rated Salons</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SalonList', {})}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={topRatedSalons}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.hList}
            renderItem={({ item, index }) => (
              <SalonCardHorizontal
                item={item}
                index={index}
                onPress={() => navigation.navigate('SalonDetail', { id: item.id })}
              />
            )}
          />
        </View>

        {/* ── Nearby Salons — Vertical Cards ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby You</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SalonList', {})}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.vList}>
            {filteredSalons.slice(0, 5).map((item, index) => (
              <SalonCardVertical
                key={item.id}
                item={item}
                index={index}
                onPress={() => navigation.navigate('SalonDetail', { id: item.id })}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 10, backgroundColor: '#FAFAFA' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarContainer: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', borderWidth: 2, borderColor: colors.white, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  avatarImage: { width: '100%', height: '100%' },
  greetingText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  userName: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
  headerRight: { justifyContent: 'center', alignItems: 'center' },
  notifBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  notifDot: { position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.error, borderWidth: 1.5, borderColor: colors.white },

  // Search
  searchContainer: { marginHorizontal: 20, marginVertical: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 16, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  searchInner: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8 },
  searchPlaceholder: { fontSize: 15, color: colors.textTertiary, fontWeight: '500' },
  filterBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },

  // Upcoming
  upcomingWrapper: { marginHorizontal: 20, marginBottom: 20, shadowColor: colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 6 },
  upcomingCard: { borderRadius: 20, padding: 20, overflow: 'hidden' },
  upcomingTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  upcomingBadge: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  upcomingBadgeText: { color: colors.white, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  upcomingSalonName: { fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 4 },
  upcomingDate: { fontSize: 14, color: colors.gray300, fontWeight: '500' },

  // Offers
  offerSection: { marginBottom: 24 },
  offerCard: { width: width - 40, height: 140, borderRadius: 24, padding: 24, overflow: 'hidden', justifyContent: 'center' },
  offerCircle: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.1)', right: -50, top: -80 },
  offerCircle2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.1)', right: 80, bottom: -60 },
  offerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 },
  offerTitle: { fontSize: 22, fontWeight: '800', color: colors.white, marginBottom: 6, maxWidth: 200 },
  offerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)', fontWeight: '500' },
  offerBadge: { backgroundColor: colors.white, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  offerBadgeText: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  offerDots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  offerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gray300 },
  offerDotActive: { width: 20, backgroundColor: colors.primary },

  // Section Global
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
  seeAllText: { fontSize: 14, fontWeight: '600', color: colors.primary },

  // Categories Grid
  catList: { paddingLeft: 20, paddingRight: 8, gap: 16 },
  catItem: { alignItems: 'center', width: 72 },
  catIconWrapper: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  catName: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  catNameActive: { color: colors.primary, fontWeight: '700' },

  // Horizontal Salon Cards
  hList: { paddingLeft: 20, paddingRight: 8, gap: 16, paddingBottom: 10 },
  salonCardH: { width: 260, height: 260, backgroundColor: colors.white, borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  salonImageH: { width: '100%', height: '100%', position: 'absolute' },
  salonImageGradientH: { width: '100%', height: '60%', position: 'absolute', bottom: 0 },
  ratingBadgeH: { position: 'absolute', top: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14 },
  ratingBadgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  salonInfoH: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20 },
  salonNameH: { fontSize: 20, fontWeight: '800', color: colors.white, marginBottom: 6 },
  salonMetaRowH: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  salonAddrH: { fontSize: 13, color: '#E2E8F0', fontWeight: '500' },

  // Vertical Salon Cards
  vList: { paddingHorizontal: 20, gap: 16 },
  salonCardV: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: 20, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  salonImageContainerV: { width: 100, height: 100, borderRadius: 16, overflow: 'hidden', position: 'relative' },
  salonImageV: { width: '100%', height: '100%' },
  distanceBadge: { position: 'absolute', bottom: 6, left: 6, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8 },
  distanceBadgeText: { fontSize: 10, fontWeight: '700', color: colors.textPrimary },
  salonInfoV: { flex: 1, paddingLeft: 16, justifyContent: 'space-between' },
  salonVTop: {},
  salonNameV: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginBottom: 6, letterSpacing: -0.3 },
  salonMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  salonRatingV: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  salonAddrV: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  salonVBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  salonReviewsV: { fontSize: 12, color: colors.textTertiary, fontWeight: '500' },
  bookNowBtn: { backgroundColor: colors.primaryLight, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  bookNowText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});
