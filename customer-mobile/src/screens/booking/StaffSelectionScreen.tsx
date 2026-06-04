import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Platform, Image
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Star, ChevronRight, Check, Users, Sparkles, CheckCircle2 } from 'lucide-react-native';
import { HomeStackParamList } from '@/types/navigation';
import { DEMO_STAFF, DEMO_SALONS } from '@/data/demo';
import { useBookingStore } from '@/store/bookingStore';
import { colors } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<HomeStackParamList, 'StaffSelection'>;
const { width } = Dimensions.get('window');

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

export default function StaffSelectionScreen({ navigation, route }: Props) {
  const { salonId } = route.params;
  const [selectedStaff, setSelectedStaff] = useState<string>('any');
  const { selectedServices, getTotalAmount, getTotalDuration } = useBookingStore();

  const salon = DEMO_SALONS.find((s) => s.id === salonId) ?? DEMO_SALONS[0];
  const staffList = DEMO_STAFF[salonId] ?? DEMO_STAFF.default;
  const availableCount = staffList.filter((s) => s.isAvailable).length;

  return (
    <View style={styles.container}>
      {/* ── Modern Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerMid}>
          <Text style={styles.headerTitle}>Select Stylist</Text>
          <Text style={styles.headerSub}>{salon.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => navigation.navigate('SlotSelection', { salonId, staffId: 'any' })}
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar current={2} total={4} />

      {/* ── Availability Banner ── */}
      <View style={styles.availBanner}>
        <View style={styles.availIconWrap}>
          <Users size={16} color={colors.success} />
        </View>
        <Text style={styles.availText}><Text style={{fontWeight: '700', color: colors.textPrimary}}>{availableCount} professionals</Text> are available today</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {/* ── Any Available Card ── */}
        <TouchableOpacity
          style={[styles.anyCard, selectedStaff === 'any' && styles.anyCardSelected]}
          onPress={() => setSelectedStaff('any')}
          activeOpacity={0.9}
        >
          <LinearGradient colors={selectedStaff === 'any' ? ['#3B82F6', '#1E40AF'] : ['#F1F5F9', '#E2E8F0']} start={{x:0, y:0}} end={{x:1, y:1}} style={styles.anyCardGradient}>
            <View style={styles.anyCardInner}>
              <View style={[styles.anyIconWrap, selectedStaff === 'any' ? { backgroundColor: 'rgba(255,255,255,0.2)' } : {}]}>
                <Sparkles size={24} color={selectedStaff === 'any' ? colors.white : colors.primary} />
              </View>
              <View style={styles.anyInfo}>
                <Text style={[styles.anyTitle, selectedStaff === 'any' && { color: colors.white }]}>Any Available</Text>
                <Text style={[styles.anySub, selectedStaff === 'any' && { color: 'rgba(255,255,255,0.8)' }]}>We'll assign the next available expert</Text>
              </View>
              <View style={[styles.radio, selectedStaff === 'any' && styles.radioActive]}>
                {selectedStaff === 'any' && <Check size={14} color="white" />}
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.dividerLabel}>OR CHOOSE SPECIFIC PROFESSIONAL</Text>

        {/* ── Staff List ── */}
        {staffList.map((member) => {
          const selected = selectedStaff === member.id;
          return (
            <TouchableOpacity
              key={member.id}
              style={[styles.staffCard, selected && styles.staffCardSelected, !member.isAvailable && styles.staffCardDisabled]}
              onPress={() => member.isAvailable && setSelectedStaff(member.id)}
              activeOpacity={member.isAvailable ? 0.9 : 1}
            >
              <View style={styles.avatarWrap}>
                <Image
                  source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=random&size=120` }}
                  style={[styles.avatarImg, !member.isAvailable && { opacity: 0.5 }]}
                />
                {member.isAvailable && <View style={styles.onlineBadge} />}
              </View>

              <View style={styles.staffInfo}>
                <View style={styles.staffHeaderRow}>
                  <Text style={styles.staffName}>{member.name}</Text>
                  {!member.isAvailable && (
                    <View style={styles.busyBadge}>
                      <Text style={styles.busyText}>Busy</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.staffSpec}>{member.specialization}</Text>
                
                <View style={styles.staffStatsRow}>
                  <View style={styles.statChip}>
                    <Star size={12} color={colors.warning} fill={colors.warning} />
                    <Text style={styles.statText}>{member.rating}</Text>
                  </View>
                  <View style={styles.statChip}>
                    <CheckCircle2 size={12} color={colors.success} />
                    <Text style={styles.statText}>{member.totalBookings} done</Text>
                  </View>
                </View>

                <Text style={styles.staffBio} numberOfLines={1}>{member.bio}</Text>
              </View>

              {member.isAvailable && (
                <View style={[styles.radio, selected && styles.radioActive]}>
                  {selected && <Check size={14} color="white" />}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 140 }} />
      </ScrollView>

      {/* ── Floating Footer Tray ── */}
      <View style={styles.floatingFooter}>
        <View style={styles.footerInfoRow}>
          <View>
            <Text style={styles.footerCountText}>{selectedServices.length} Service{selectedServices.length > 1 ? 's' : ''}</Text>
            <Text style={styles.footerTimeText}>{getTotalDuration()} min total</Text>
          </View>
          <View style={styles.footerPriceCol}>
            <Text style={styles.footerPriceLabel}>Total</Text>
            <Text style={styles.footerPriceValue}>₹{getTotalAmount()}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('SlotSelection', { salonId, staffId: selectedStaff })}
          activeOpacity={0.9}
        >
          <LinearGradient colors={['#3B82F6', '#1E40AF']} start={{x:0, y:0}} end={{x:1, y:0}} style={styles.continueBtn}>
            <Text style={styles.continueBtnText}>Continue to Date & Time</Text>
            <ChevronRight size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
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
  
  // Header
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, backgroundColor: colors.background },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  headerMid: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2, fontWeight: '500' },
  skipBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: colors.gray100 },
  skipText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },

  // Availability
  availBanner: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.successLight, borderRadius: 12, marginBottom: 16 },
  availIconWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.8)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  availText: { fontSize: 13, color: colors.success, fontWeight: '500' },

  // List
  list: { paddingHorizontal: 20 },
  
  // Any Available Card
  anyCard: { marginBottom: 24, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  anyCardSelected: { shadowColor: colors.primary, shadowOpacity: 0.2, shadowRadius: 12 },
  anyCardGradient: { padding: 20 },
  anyCardInner: { flexDirection: 'row', alignItems: 'center' },
  anyIconWrap: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  anyInfo: { flex: 1 },
  anyTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  anySub: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },

  dividerLabel: { fontSize: 12, fontWeight: '700', color: colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, marginLeft: 4 },

  // Staff Card
  staffCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2, borderWidth: 2, borderColor: 'transparent' },
  staffCardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  staffCardDisabled: { opacity: 0.6, shadowOpacity: 0 },
  
  avatarWrap: { position: 'relative', marginRight: 16 },
  avatarImg: { width: 64, height: 64, borderRadius: 32 },
  onlineBadge: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: colors.success, borderWidth: 2, borderColor: colors.white },

  staffInfo: { flex: 1, paddingRight: 16 },
  staffHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  staffName: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  busyBadge: { backgroundColor: colors.errorLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  busyText: { fontSize: 10, color: colors.error, fontWeight: '700', textTransform: 'uppercase' },
  
  staffSpec: { fontSize: 13, color: colors.primary, fontWeight: '600', marginBottom: 8 },
  
  staffStatsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  statChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.background, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
  
  staffBio: { fontSize: 12, color: colors.textTertiary, lineHeight: 16 },

  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.border, justifyContent: 'center', alignItems: 'center' },
  radioActive: { backgroundColor: colors.white, borderColor: colors.white }, // Since selected card is blue for 'any' and light blue for staff, adjust colors.
  
  // Footer
  floatingFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20, borderTopLeftRadius: 32, borderTopRightRadius: 32, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  footerInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  footerCountText: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  footerTimeText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500', marginTop: 2 },
  footerPriceCol: { alignItems: 'flex-end' },
  footerPriceLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  footerPriceValue: { fontSize: 24, fontWeight: '800', color: colors.primary },

  continueBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: 20 },
  continueBtnText: { fontSize: 16, fontWeight: '700', color: colors.white },
});
