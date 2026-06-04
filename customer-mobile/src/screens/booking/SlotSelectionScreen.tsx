import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Platform, Image
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Calendar, Clock, ChevronRight, Check, Sun, Sunset, Moon, Sparkles } from 'lucide-react-native';
import { HomeStackParamList } from '@/types/navigation';
import { useBookingStore } from '@/store/bookingStore';
import { DEMO_SALONS, DEMO_STAFF } from '@/data/demo';
import { colors } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<HomeStackParamList, 'SlotSelection'>;
const { width } = Dimensions.get('window');

// Generate 14 days
const DATES = Array.from({ length: 14 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return d;
});

const UNAVAILABLE = new Set(['09:30', '11:00', '14:30', '17:00', '18:30', '20:00']);

const TIME_GROUPS = [
  { label: 'Morning', Icon: Sun, color: '#F59E0B', slots: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'] },
  { label: 'Afternoon', Icon: Sunset, color: '#EC4899', slots: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30'] },
  { label: 'Evening', Icon: Moon, color: '#6366F1', slots: ['16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'] },
];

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

export default function SlotSelectionScreen({ navigation, route }: Props) {
  const { salonId, staffId } = route.params;
  const { selectedServices, getTotalAmount, getTotalDuration, setDateTime } = useBookingStore();

  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const salon = DEMO_SALONS.find((s) => s.id === salonId) ?? DEMO_SALONS[0];
  const staff = staffId && staffId !== 'any'
    ? (DEMO_STAFF[salonId] ?? DEMO_STAFF.default).find((s) => s.id === staffId)
    : null;

  const selectedDate = DATES[selectedDateIdx];
  const isToday = selectedDateIdx === 0;

  const handleContinue = () => {
    if (!selectedTime) return;
    setDateTime(selectedDate.toISOString().split('T')[0], { startTime: selectedTime, endTime: selectedTime });
    navigation.navigate('BookingSummary', {
      salonId,
      staffId,
      date: selectedDate.toISOString().split('T')[0],
      time: selectedTime,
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
          <Text style={styles.headerTitle}>Date & Time</Text>
          <Text style={styles.headerSub}>{salon.name}</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ProgressBar current={3} total={4} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* ── Staff Context Banner ── */}
        {staff ? (
          <View style={styles.staffBanner}>
            <Image
              source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(staff.name)}&background=random&size=60` }}
              style={styles.staffBannerAvatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.staffBannerTitle}>Booking with</Text>
              <Text style={styles.staffBannerName}>{staff.name}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.staffBanner}>
            <View style={[styles.staffBannerAvatar, { backgroundColor: colors.primaryLight }]}><Sparkles size={20} color={colors.primary}/></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.staffBannerTitle}>Booking with</Text>
              <Text style={styles.staffBannerName}>Any Available Expert</Text>
            </View>
          </View>
        )}

        {/* ── Date Picker ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateList}>
            {DATES.map((date, i) => {
              const selected = selectedDateIdx === i;
              const isToday = i === 0;
              const dateStr = date.toLocaleDateString('en-US', { weekday: 'short' });
              const monthStr = date.toLocaleDateString('en-US', { month: 'short' });
              const dayStr = date.getDate().toString();

              return (
                <TouchableOpacity
                  key={i}
                  onPress={() => { setSelectedDateIdx(i); setSelectedTime(null); }}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={selected ? ['#3B82F6', '#1E40AF'] : [colors.white, colors.white]}
                    start={{x:0,y:0}} end={{x:1,y:1}}
                    style={[styles.dateCard, selected && styles.dateCardActive]}
                  >
                    <Text style={[styles.dateMonth, selected && styles.dateTextActive]}>{monthStr}</Text>
                    <Text style={[styles.dateDay, selected && styles.dateTextActive]}>{dayStr}</Text>
                    <Text style={[styles.dateWeekday, selected && styles.dateTextActive]}>{isToday ? 'Today' : dateStr}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Selected Date Bar ── */}
        <View style={styles.selectedDateBar}>
          <Calendar size={18} color={colors.primary} />
          <Text style={styles.selectedDateText}>
            {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </Text>
        </View>

        {/* ── Time Slots ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Available Slots</Text>
            <View style={styles.legendWrap}>
              <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
              <Text style={styles.legendText}>Available</Text>
              <View style={[styles.legendDot, { backgroundColor: colors.gray300 }]} />
              <Text style={styles.legendText}>Booked</Text>
            </View>
          </View>

          {TIME_GROUPS.map(({ label, Icon, color, slots }) => (
            <View key={label} style={styles.timeGroup}>
              <View style={styles.timeGroupHeader}>
                <View style={[styles.timeGroupIconWrap, { backgroundColor: `${color}1A` }]}>
                  <Icon size={16} color={color} />
                </View>
                <Text style={styles.timeGroupLabel}>{label}</Text>
              </View>
              <View style={styles.timeGrid}>
                {slots.map((time) => {
                  const unavailable = UNAVAILABLE.has(time) || (isToday && parseInt(time) < new Date().getHours());
                  const selected = selectedTime === time;
                  return (
                    <TouchableOpacity
                      key={time}
                      style={[
                        styles.timeChip,
                        unavailable && styles.timeChipUnavail,
                        selected && styles.timeChipSelected,
                      ]}
                      onPress={() => !unavailable && setSelectedTime(time)}
                      disabled={unavailable}
                      activeOpacity={0.8}
                    >
                      <Text style={[
                        styles.timeChipText,
                        unavailable && styles.timeChipTextUnavail,
                        selected && styles.timeChipTextSelected,
                      ]}>{time}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* ── Floating Footer Tray ── */}
      <View style={styles.floatingFooter}>
        <View style={styles.footerInfoRow}>
          {selectedTime ? (
            <View style={styles.selectedPill}>
              <View style={styles.pillIcon}><Clock size={16} color={colors.primary} /></View>
              <View>
                <Text style={styles.pillLabel}>Selected Time</Text>
                <Text style={styles.pillValue}>{selectedTime}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.footerHint}>Please select a time slot to proceed.</Text>
          )}
        </View>

        <TouchableOpacity
          onPress={handleContinue}
          disabled={!selectedTime}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={selectedTime ? ['#3B82F6', '#1E40AF'] : [colors.gray300, colors.gray400]}
            start={{x:0, y:0}} end={{x:1, y:0}}
            style={styles.continueBtn}
          >
            <Text style={styles.continueBtnText}>Review Booking</Text>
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
  scrollContent: { paddingBottom: 160 },
  
  // Header
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, backgroundColor: colors.background },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  headerMid: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2, fontWeight: '500' },

  // Context Banner
  staffBanner: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 8, padding: 16, backgroundColor: colors.white, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  staffBannerAvatar: { width: 48, height: 48, borderRadius: 24, marginRight: 14, justifyContent: 'center', alignItems: 'center' },
  staffBannerTitle: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  staffBannerName: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },

  section: { marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, paddingHorizontal: 20, marginBottom: 16 },

  // Date List
  dateList: { paddingHorizontal: 20, gap: 12 },
  dateCard: { width: 72, height: 96, backgroundColor: colors.white, borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2, borderWidth: 1, borderColor: colors.gray200 },
  dateCardActive: { borderColor: 'transparent', shadowColor: colors.primary, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  dateMonth: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', marginBottom: 4, textTransform: 'uppercase' },
  dateDay: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 2 },
  dateWeekday: { fontSize: 12, color: colors.textTertiary, fontWeight: '500' },
  dateTextActive: { color: colors.white },

  selectedDateBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, marginTop: 24, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.primaryLight, borderRadius: 12 },
  selectedDateText: { fontSize: 14, fontWeight: '700', color: colors.primary },

  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 20, marginBottom: 16 },
  legendWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500', marginRight: 6 },

  timeGroup: { marginBottom: 24, paddingHorizontal: 20 },
  timeGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  timeGroupIconWrap: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  timeGroupLabel: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  timeChip: { width: (width - 40 - 24) / 3, paddingVertical: 14, backgroundColor: colors.white, borderRadius: 14, borderWidth: 1.5, borderColor: colors.gray200, alignItems: 'center' },
  timeChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  timeChipUnavail: { backgroundColor: colors.gray50, borderColor: colors.gray100, opacity: 0.6 },
  timeChipText: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  timeChipTextSelected: { color: colors.white },
  timeChipTextUnavail: { color: colors.textTertiary, textDecorationLine: 'line-through' },

  // Footer
  floatingFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20, borderTopLeftRadius: 32, borderTopRightRadius: 32, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  footerInfoRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  selectedPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryLight, paddingRight: 20, paddingLeft: 6, paddingVertical: 6, borderRadius: 40 },
  pillIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  pillLabel: { fontSize: 11, color: colors.primary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  pillValue: { fontSize: 16, fontWeight: '800', color: colors.primary },
  footerHint: { fontSize: 14, color: colors.textSecondary, fontWeight: '500', textAlign: 'center' },

  continueBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: 20 },
  continueBtnText: { fontSize: 16, fontWeight: '700', color: colors.white },
});
