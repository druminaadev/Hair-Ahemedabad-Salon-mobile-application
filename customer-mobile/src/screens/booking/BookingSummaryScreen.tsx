import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Platform, Image
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft, Calendar, Clock, User, Tag, Check,
  ChevronRight, MapPin, Shield, CheckCircle2,
  XCircle, Sparkles
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HomeStackParamList } from '@/types/navigation';
import { useBookingStore } from '@/store/bookingStore';
import { DEMO_SALONS, DEMO_STAFF } from '@/data/demo';
import { colors } from '@/constants/colors';

type Props = NativeStackScreenProps<HomeStackParamList, 'BookingSummary'>;

const VALID_COUPONS: Record<string, number> = {
  SAVE10: 10,
  FLAT50: 0,   // flat ₹50
  WEEKEND20: 20,
};

// Sleek Progress Bar
function ProgressBar({ current, total }: { current: number, total: number }) {
  const progress = (current / total) * 100;
  return (
    <View style={pb.container}>
      <Text style={pb.text}>Step {current} of {total}</Text>
      <View style={pb.track}>
        <View style={[pb.fill, { width: `${progress}%` }]} />
      </View>
    </View>
  );
}

export default function BookingSummaryScreen({ navigation, route }: Props) {
  const { salonId, staffId, date, time } = route.params;
  const { selectedServices, getTotalAmount, getTotalDuration } = useBookingStore();

  const salon = DEMO_SALONS.find((s) => s.id === salonId) ?? DEMO_SALONS[0];
  const staff = staffId && staffId !== 'any'
    ? (DEMO_STAFF[salonId] ?? DEMO_STAFF.default).find((s) => s.id === staffId)
    : null;

  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');

  const subtotal = getTotalAmount();
  const gst = Math.round(subtotal * 0.18);
  const discountPct = appliedCoupon ? VALID_COUPONS[appliedCoupon] : 0;
  const discountAmt = appliedCoupon === 'FLAT50' ? 50 : Math.round(subtotal * discountPct / 100);
  const total = subtotal + gst - discountAmt;

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (VALID_COUPONS[code] !== undefined) {
      setAppliedCoupon(code);
      setCouponError('');
    } else {
      setCouponError('Invalid coupon. Try SAVE10 or WEEKEND20');
      setAppliedCoupon(null);
    }
  };

  const removeCoupon = () => { setAppliedCoupon(null); setCoupon(''); setCouponError(''); };

  const handleProceed = () => {
    navigation.navigate('Payment', {
      bookingData: { salonId, staffId, date, time, services: selectedServices, total },
    });
  };

  return (
    <View style={styles.container}>
      {/* ── Modern Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerMid}>
          <Text style={styles.headerTitle}>Review Booking</Text>
          <Text style={styles.headerSub}>Confirm your appointment</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ProgressBar current={4} total={4} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* ── Salon Info Card ── */}
        <View style={styles.salonCard}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=300&q=80' }} style={styles.salonImg} />
          <View style={styles.salonInfo}>
            <Text style={styles.salonName} numberOfLines={1}>{salon.name}</Text>
            <View style={styles.salonAddrRow}>
              <MapPin size={12} color={colors.textSecondary} />
              <Text style={styles.salonAddr} numberOfLines={2}>{salon.addressLine1}, {salon.city}</Text>
            </View>
          </View>
        </View>

        {/* ── Appointment Summary Grid ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appointment Details</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryIconWrap, { backgroundColor: colors.primaryLight }]}><Calendar size={18} color={colors.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryLabel}>Date</Text>
                <Text style={styles.summaryVal}>{new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
              </View>
            </View>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryIconWrap, { backgroundColor: colors.warningLight }]}><Clock size={18} color={colors.warning} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryLabel}>Time</Text>
                <Text style={styles.summaryVal}>{time}</Text>
                <Text style={styles.summarySub}>{getTotalDuration()} min</Text>
              </View>
            </View>
            <View style={[styles.summaryItem, { minWidth: '100%', marginTop: 8 }]}>
              <View style={[styles.summaryIconWrap, { backgroundColor: colors.successLight }]}><User size={18} color={colors.success} /></View>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryLabel}>Professional</Text>
                  <Text style={styles.summaryVal}>{staff ? staff.name : 'Any Available Expert'}</Text>
                </View>
                {staff && (
                   <Image source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(staff.name)}&background=random&size=80` }} style={styles.staffThumb} />
                )}
              </View>
            </View>
          </View>
        </View>

        {/* ── Services Selected ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selected Services</Text>
          <View style={styles.receiptBox}>
            {selectedServices.map((s, idx) => (
              <View key={s.id} style={[styles.receiptRow, idx === selectedServices.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.receiptItemName}>{s.name}</Text>
                  <Text style={styles.receiptItemMeta}>{s.duration} min</Text>
                </View>
                <Text style={styles.receiptItemPrice}>₹{s.price}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Offers & Promos ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Offers & Promos</Text>
          {appliedCoupon ? (
            <View style={styles.couponApplied}>
              <View style={styles.couponAppliedLeft}>
                <CheckCircle2 size={20} color={colors.success} />
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.couponAppliedTitle}>'{appliedCoupon}' applied!</Text>
                  <Text style={styles.couponAppliedSub}>You saved ₹{discountAmt} on this booking</Text>
                </View>
              </View>
              <TouchableOpacity onPress={removeCoupon} style={styles.couponRemoveBtn}>
                <XCircle size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.couponInputRow}>
                <View style={styles.couponInputWrap}>
                  <Tag size={16} color={colors.textSecondary} />
                  <TextInput
                    style={styles.couponInput}
                    placeholder="Enter Coupon Code"
                    placeholderTextColor={colors.textTertiary}
                    value={coupon}
                    onChangeText={(t) => { setCoupon(t); setCouponError(''); }}
                    autoCapitalize="characters"
                  />
                </View>
                <TouchableOpacity
                  style={[styles.applyBtn, !coupon.trim() && styles.applyBtnDisabled]}
                  onPress={handleApplyCoupon}
                  disabled={!coupon.trim()}
                >
                  <Text style={styles.applyBtnText}>Apply</Text>
                </TouchableOpacity>
              </View>
              {!!couponError && <Text style={styles.couponErrorText}>{couponError}</Text>}
            </View>
          )}
        </View>

        {/* ── Price Breakdown ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>
          <View style={styles.billBox}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Total</Text>
              <Text style={styles.billValue}>₹{subtotal}</Text>
            </View>
            {discountAmt > 0 && (
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, { color: colors.success }]}>Item Discount</Text>
                <Text style={[styles.billValue, { color: colors.success }]}>- ₹{discountAmt}</Text>
              </View>
            )}
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Taxes & Fees</Text>
              <Text style={styles.billValue}>₹{gst}</Text>
            </View>
            
            <View style={styles.billDivider} />
            
            <View style={styles.billRow}>
              <Text style={styles.billTotalLabel}>Grand Total</Text>
              <Text style={styles.billTotalValue}>₹{total}</Text>
            </View>
          </View>
        </View>

        {/* ── Cancellation Policy ── */}
        <View style={styles.policyBox}>
          <Shield size={16} color={colors.textSecondary} />
          <Text style={styles.policyText}>
            Free cancellation up to 2 hours before the appointment. Read our cancellation policy.
          </Text>
        </View>

      </ScrollView>

      {/* ── Floating Checkout Footer ── */}
      <View style={styles.floatingFooter}>
        <View style={styles.footerInfoRow}>
          <View>
            <Text style={styles.footerPriceLabel}>Total Amount</Text>
            <Text style={styles.footerPriceValue}>₹{total}</Text>
          </View>
          <TouchableOpacity onPress={handleProceed} activeOpacity={0.9}>
            <LinearGradient colors={['#3B82F6', '#1E40AF']} start={{x:0, y:0}} end={{x:1, y:0}} style={styles.checkoutBtn}>
              <Text style={styles.checkoutBtnText}>Proceed to Pay</Text>
              <ChevronRight size={20} color="white" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

    </View>
  );
}

const pb = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingVertical: 12, backgroundColor: colors.background },
  text: { fontSize: 12, fontWeight: '700', color: colors.primary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  track: { height: 6, backgroundColor: colors.gray200, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 160 },
  
  // Header
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, backgroundColor: colors.background },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  headerMid: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2, fontWeight: '500' },

  // Salon Card
  salonCard: { flexDirection: 'row', marginHorizontal: 20, marginTop: 8, padding: 12, backgroundColor: colors.white, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  salonImg: { width: 70, height: 70, borderRadius: 12 },
  salonInfo: { flex: 1, marginLeft: 16, justifyContent: 'center' },
  salonName: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  salonAddrRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  salonAddr: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },

  section: { marginTop: 24, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 16 },

  // Summary Grid
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  summaryItem: { width: '48%', flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.white, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.gray200 },
  summaryIconWrap: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  summaryLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', marginBottom: 2 },
  summaryVal: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  summarySub: { fontSize: 12, color: colors.textTertiary, fontWeight: '500', marginTop: 2 },
  staffThumb: { width: 44, height: 44, borderRadius: 22, marginLeft: 12 },

  // Receipt Box
  receiptBox: { backgroundColor: colors.white, padding: 20, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, marginBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.gray100 },
  receiptItemName: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  receiptItemMeta: { fontSize: 13, color: colors.textSecondary },
  receiptItemPrice: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },

  // Coupons
  couponInputRow: { flexDirection: 'row', gap: 10 },
  couponInputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.gray200 },
  couponInput: { flex: 1, paddingVertical: 14, fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginLeft: 8 },
  applyBtn: { backgroundColor: colors.primary, paddingHorizontal: 24, justifyContent: 'center', borderRadius: 16 },
  applyBtnDisabled: { backgroundColor: colors.gray300 },
  applyBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  couponErrorText: { color: colors.error, fontSize: 13, marginTop: 8, fontWeight: '500', marginLeft: 4 },
  
  couponApplied: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.successLight, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.success },
  couponAppliedLeft: { flexDirection: 'row', alignItems: 'center' },
  couponAppliedTitle: { fontSize: 15, fontWeight: '700', color: colors.success },
  couponAppliedSub: { fontSize: 13, color: colors.success, marginTop: 2 },
  couponRemoveBtn: { padding: 4 },

  // Bill Box
  billBox: { backgroundColor: colors.white, padding: 20, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  billLabel: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },
  billValue: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  billDivider: { height: 1, backgroundColor: colors.gray200, borderStyle: 'dashed', marginVertical: 12 },
  billTotalLabel: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  billTotalValue: { fontSize: 20, fontWeight: '800', color: colors.primary },

  // Policy
  policyBox: { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginTop: 24, padding: 16, backgroundColor: colors.gray100, borderRadius: 16 },
  policyText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },

  // Footer
  floatingFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20, borderTopLeftRadius: 32, borderTopRightRadius: 32, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  footerInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerPriceLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', marginBottom: 2 },
  footerPriceValue: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
  checkoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 20 },
  checkoutBtnText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});
