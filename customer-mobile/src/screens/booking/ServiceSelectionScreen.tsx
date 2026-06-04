import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Dimensions, Platform
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Check, Search, Clock, ChevronRight, Sparkles, Scissors, Droplets, Brush, Palette, Heart, Plus, Minus } from 'lucide-react-native';
import { useBookingStore } from '@/store/bookingStore';
import { DEMO_SALONS, DEMO_SERVICES } from '@/data/demo';
import { SalonService } from '@/types/models';
import { colors } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<any, any>;
const { width } = Dimensions.get('window');

const CAT_ICONS: Record<string, React.ElementType> = {
  all: Sparkles, hair: Scissors, skin: Sparkles, body: Heart, nails: Brush, makeup: Palette,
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

export default function ServiceSelectionScreen({ navigation, route }: Props) {
  const { salonId } = route.params;
  const { selectedServices, addService, removeService, setSalonId, getTotalAmount, getTotalDuration, clearBooking } = useBookingStore();

  const salon = DEMO_SALONS.find((s) => s.id === salonId) ?? DEMO_SALONS[0];
  const allServices: SalonService[] = (DEMO_SERVICES[salonId] ?? DEMO_SERVICES.default).map((s) => ({ ...s, salonId }));
  const categories = ['all', ...new Set(allServices.map((s) => s.categoryId))];

  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => { clearBooking(); setSalonId(salonId); }, [salonId]);

  const filtered = useMemo(() =>
    allServices.filter((s) =>
      (activeCat === 'all' || s.categoryId === activeCat) &&
      s.name.toLowerCase().includes(query.toLowerCase())
    ), [activeCat, query]);

  const isSelected = (id: string) => selectedServices.some((s) => s.id === id);
  const toggle = (service: SalonService) =>
    isSelected(service.id) ? removeService(service.id) : addService(service);

  return (
    <View style={styles.container}>
      {/* ── Modern Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerMid}>
          <Text style={styles.headerTitle}>Select Services</Text>
          <Text style={styles.headerSub}>{salon.name}</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ProgressBar current={1} total={4} />

      {/* ── Search Bar ── */}
      <View style={styles.searchContainer}>
        <Search size={20} color={colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search services..."
          placeholderTextColor={colors.textTertiary}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* ── Category Chips ── */}
      <View style={styles.catWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catList}>
          {categories.map((cat) => {
            const active = activeCat === cat;
            const Icon = CAT_ICONS[cat] ?? Sparkles;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catTab, active && styles.catTabActive]}
                onPress={() => setActiveCat(cat)}
                activeOpacity={0.8}
              >
                <Icon size={16} color={active ? '#FFF' : colors.textSecondary} />
                <Text style={[styles.catTabText, active && styles.catTabTextActive]}>
                  {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Services List ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContainer}>
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Search size={48} color={colors.gray200} />
            <Text style={styles.emptyTitle}>No services found</Text>
            <Text style={styles.emptySub}>Try adjusting your search or filters</Text>
          </View>
        )}
        {filtered.map((service) => {
          const selected = isSelected(service.id);
          return (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceCard, selected && styles.serviceCardSelected]}
              onPress={() => toggle(service)}
              activeOpacity={0.9}
            >
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.serviceDesc} numberOfLines={2}>{service.description}</Text>
                <View style={styles.serviceMetaRow}>
                  <Clock size={14} color={colors.textTertiary} />
                  <Text style={styles.serviceMetaText}>{service.duration} min</Text>
                </View>
              </View>
              <View style={styles.serviceRight}>
                <Text style={styles.servicePrice}>₹{service.price}</Text>
                <View style={[styles.actionBtn, selected && styles.actionBtnSelected]}>
                  {selected ? <Check size={16} color={colors.white} /> : <Plus size={16} color={colors.primary} />}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 140 }} />
      </ScrollView>

      {/* ── Floating Footer Tray ── */}
      {selectedServices.length > 0 && (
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
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipList}>
            {selectedServices.map((s) => (
              <TouchableOpacity key={s.id} style={styles.selectedChip} onPress={() => removeService(s.id)}>
                <Text style={styles.chipText}>{s.name}</Text>
                <Minus size={12} color={colors.white} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            onPress={() => navigation.navigate('StaffSelection', { salonId })}
            activeOpacity={0.9}
          >
            <LinearGradient colors={['#3B82F6', '#1E40AF']} start={{x:0, y:0}} end={{x:1, y:0}} style={styles.continueBtn}>
              <Text style={styles.continueBtnText}>Continue to Staff</Text>
              <ChevronRight size={20} color="white" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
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

  // Search
  searchContainer: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.white, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  searchInput: { flex: 1, fontSize: 15, color: colors.textPrimary, fontWeight: '500' },

  // Categories
  catWrapper: { marginVertical: 16 },
  catList: { paddingHorizontal: 20, gap: 12 },
  catTab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.gray200 },
  catTabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catTabText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  catTabTextActive: { color: colors.white },

  // List
  listContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 16 },
  emptySub: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  
  // Card
  serviceCard: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2, borderWidth: 2, borderColor: 'transparent' },
  serviceCardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  serviceInfo: { flex: 1, paddingRight: 16 },
  serviceName: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  serviceDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 18, marginBottom: 10 },
  serviceMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  serviceMetaText: { fontSize: 13, color: colors.textTertiary, fontWeight: '600' },
  
  serviceRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
  servicePrice: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  actionBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.gray200, justifyContent: 'center', alignItems: 'center' },
  actionBtnSelected: { backgroundColor: colors.primary, borderColor: colors.primary },

  // Floating Footer
  floatingFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20, borderTopLeftRadius: 32, borderTopRightRadius: 32, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  footerInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  footerCountText: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  footerTimeText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500', marginTop: 2 },
  footerPriceCol: { alignItems: 'flex-end' },
  footerPriceLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  footerPriceValue: { fontSize: 24, fontWeight: '800', color: colors.primary },
  
  chipList: { gap: 10, paddingBottom: 16 },
  selectedChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.textPrimary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  chipText: { fontSize: 13, color: colors.white, fontWeight: '600' },

  continueBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: 20 },
  continueBtnText: { fontSize: 16, fontWeight: '700', color: colors.white },
});
