import React from "react";
import { Clipboard, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { couponOrderLabel, couponSavingsLabel } from "../services/coupons";
import { Feather } from "@expo/vector-icons";

export default function CouponFeedbackModal({ feedback, onClose, onAction = onClose, buttonLabel = "Keep shopping" }) {
  const success = feedback?.type === "success";
  const coupon = feedback?.coupon;
  const overMaximum = feedback?.type === "overMaximum";
  const inactive = feedback?.type === "inactive";
  return (
    <Modal visible={Boolean(feedback)} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss coupon message" style={StyleSheet.absoluteFillObject} onPress={onClose} />
        <View accessibilityViewIsModal style={styles.card}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close coupon message" hitSlop={8} onPress={onClose} style={styles.close}><Feather name="x" size={18} color="#7D8C78" /></Pressable>
          <View style={[styles.halo, !success && styles.warningHalo]}><View style={[styles.badge, !success && styles.warningBadge]}><Feather name={success ? "check" : "shopping-bag"} size={28} color="#FFFFFF" /></View></View>
          <Text style={styles.eyebrow}>{success ? "A LITTLE EXTRA JOY" : overMaximum || inactive ? "COUPON UNAVAILABLE" : "YOU'RE ALMOST THERE"}</Text>
          <Text accessibilityRole="header" style={styles.title}>{success ? "Coupon applied!" : overMaximum ? "Order limit exceeded" : inactive ? "Coupon unavailable" : "Add a little more"}</Text>
          <Text style={styles.amount}>{success ? `₹${feedback.savings} saved` : overMaximum ? `₹${coupon.max} limit` : inactive ? "" : `₹${feedback?.remaining || 0} to go`}</Text>
          {coupon?.code ? <CouponCode key={coupon.code} code={coupon.code} /> : null}
          <Text style={styles.message}>{success ? "A little less to pay, a little more to smile about. Your discount is added to your basket." : overMaximum ? `This coupon applies to orders of ${couponOrderLabel(coupon)}.` : inactive ? "This coupon is currently unavailable." : coupon ? `Add ₹${feedback.remaining} more to your basket to unlock ${couponSavingsLabel(coupon)} off with this coupon.` : ""}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={buttonLabel} onPress={onAction} style={styles.button}><Text style={styles.buttonText}>{buttonLabel}</Text><Feather name="arrow-right" size={17} color="#FFFFFF" /></Pressable>
        </View>
      </View>
    </Modal>
  );
}

function CouponCode({ code }) {
  const [status, setStatus] = React.useState("");

  const copyCode = async () => {
    try {
      if (Platform.OS === "web" && globalThis.navigator?.clipboard?.writeText) {
        await globalThis.navigator.clipboard.writeText(code);
      } else {
        const copied = Clipboard.setString(code);
        if (copied === false) throw new Error("Clipboard is unavailable");
      }
      setStatus("Copied");
    } catch {
      setStatus("Couldn’t copy. Select the code to copy it.");
    }
  };

  return (
    <>
      <View style={styles.codePill}>
        <Feather name="tag" size={13} color="#52825C" />
        <Text selectable style={styles.code}>{code}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Copy coupon code" onPress={copyCode} style={styles.copyButton}>
          <Feather name={status === "Copied" ? "check" : "copy"} size={16} color="#52825C" />
        </Pressable>
      </View>
      {status ? <Text accessibilityLiveRegion="polite" style={styles.copyStatus}>{status}</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(20,36,26,0.55)", justifyContent: "center", alignItems: "center", padding: 26 },
  card: { width: "100%", maxWidth: 360, backgroundColor: "#FFFFFF", borderRadius: 25, padding: 24, paddingTop: 30, alignItems: "center" },
  close: { position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: 15, backgroundColor: "#F4F7F0", alignItems: "center", justifyContent: "center" },
  halo: { width: 88, height: 88, borderRadius: 44, backgroundColor: "#ECF7E7", alignItems: "center", justifyContent: "center", marginBottom: 19 },
  badge: { width: 59, height: 59, borderRadius: 30, backgroundColor: "#2E9653", alignItems: "center", justifyContent: "center" },
  warningHalo: { backgroundColor: "#FFF5DF" },
  warningBadge: { backgroundColor: "#D49B3F" },
  eyebrow: { color: "#90A183", fontSize: 8, fontWeight: "800", letterSpacing: 1.6 },
  title: { color: "#294333", fontSize: 23, fontWeight: "800", letterSpacing: -0.6, marginTop: 8, textAlign: "center" },
  amount: { color: "#30834A", fontSize: 32, fontWeight: "900", letterSpacing: -1, marginTop: 10 },
  codePill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#F2F7ED", borderRadius: 8, paddingLeft: 13, marginTop: 13, maxWidth: "100%" },
  code: { color: "#52825C", fontSize: 11, fontWeight: "800", letterSpacing: 1, flexShrink: 1 },
  copyButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  copyStatus: { color: "#52825C", fontSize: 11, marginTop: 5, textAlign: "center" },
  message: { color: "#88967F", fontSize: 12, lineHeight: 19, textAlign: "center", marginTop: 15, marginBottom: 23 },
  button: { width: "100%", minHeight: 47, borderRadius: 12, backgroundColor: "#28834A", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  buttonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" }
});
