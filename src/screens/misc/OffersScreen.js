import React from "react";
import { Feather } from "@expo/vector-icons";
import CouponFeedbackModal from "../../components/CouponFeedbackModal";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useCouponActions, useCustomerCoupons } from "../../components/CustomerCoupons";
import { couponOrderLabel, couponSavingsLabel, isPercentageCoupon } from "../../services/coupons";
import { colors } from "../../theme/colors";
import { type } from "../../theme/typography";

export default function OffersScreen({ navigation }) {
  const coupons = useCustomerCoupons();
  const insets = useSafeAreaInsets();
  const { activeCoupon, couponDisabled, chooseCoupon, couponFeedback, setCouponFeedback } = useCouponActions();
  const goBack = () => (navigation?.canGoBack?.() ? navigation.goBack() : navigation?.navigate?.("Tabs", { screen: "Home" }));
  const keepShopping = () => {
    setCouponFeedback(null);
    navigation.navigate("Tabs", {
      screen: "Categories",
      params: { screen: "ProductList", params: { title: "All products", categoryIds: [] } }
    });
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={goBack} style={styles.iconCircle}>
          <Feather name="arrow-left" size={18} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Offers</Text>
        <View style={styles.iconCircle}>
          <Feather name="tag" size={19} color={colors.orange} />
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: 28 + insets.bottom }]}>
        {coupons.map((coupon) => {
          const active = activeCoupon?.id === coupon.id;
          const disabled = couponDisabled(coupon);
          return (
            <View key={coupon.id} style={[styles.offer, active && styles.offerActive, disabled && styles.offerDisabled]}>
              <Text style={styles.code}>{coupon.code}</Text>
              <Text style={styles.title}>{coupon.title === coupon.code ? `Get ${couponSavingsLabel(coupon)} off` : `${coupon.title} · ${couponSavingsLabel(coupon)} off`}</Text>
              <Text style={styles.sub}>On orders of {couponOrderLabel(coupon)}.{!isPercentageCoupon(coupon) && coupon.maxDiscount != null ? ` Max savings ₹${coupon.maxDiscount}.` : ""}</Text>
              <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={() => chooseCoupon(coupon)} style={[styles.apply, active && styles.applyActive]}>
                <Text style={[styles.applyText, active && styles.applyTextActive]}>{active ? <>Applied · <Text style={styles.removeText}>Remove</Text></> : disabled ? "Unavailable" : "Apply offer"}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
      <CouponFeedbackModal feedback={coupons.includes(couponFeedback?.coupon) ? couponFeedback : null} onClose={() => setCouponFeedback(null)} onAction={keepShopping} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FB" },
  header: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.faint },
  iconCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.faint, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, color: colors.text, fontSize: type.heading, fontWeight: "900" },
  content: { padding: 12, gap: 12 },
  offer: { backgroundColor: "#FFF2D3", borderRadius: 8, padding: 12, borderWidth: 1, borderColor: "#F5D47C" },
  offerDisabled: { opacity: 0.6 },
  offerActive: { borderColor: colors.primary, backgroundColor: "#ECFFF1" },
  code: { color: colors.orange, fontWeight: "900", fontSize: type.heading },
  title: { color: colors.text, fontWeight: "900", fontSize: type.heading, marginTop: 6 },
  sub: { color: colors.muted, marginTop: 5, lineHeight: 15, fontSize: type.body },
  apply: { alignSelf: "flex-start", marginTop: 10, minHeight: 36, borderRadius: 8, backgroundColor: colors.primary, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  applyActive: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primary },
  applyText: { color: "#fff", fontSize: type.subheading, fontWeight: "900" },
  applyTextActive: { color: "#166534" },
  removeText: { color: "#B42318" }
});
