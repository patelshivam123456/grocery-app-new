import React from "react";
import { Animated, Dimensions, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { selectDeliveryAddresses, selectSelectedAddress } from "../store/selectors";
import { selectAddress } from "../store/slices/locationSlice";
import AddressEditor from "./AddressEditor";
import { colors } from "../theme/colors";
import { type } from "../theme/typography";

export default function LocationSheet({ visible, onClose, requireAddress = false }) {
  const dispatch = useDispatch();
  const addresses = useSelector(selectDeliveryAddresses);
  const selectedAddressId = useSelector(selectSelectedAddress)?.id;
  const [editor, setEditor] = React.useState(null);
  const slide = React.useRef(new Animated.Value(Dimensions.get("window").width)).current;

  React.useEffect(() => {
    Animated.timing(slide, {
      toValue: visible ? 0 : Dimensions.get("window").width,
      duration: 260,
      useNativeDriver: true
    }).start();
  }, [slide, visible]);

  React.useEffect(() => {
    if (!visible) setEditor(null);
  }, [visible]);

  const editorMode = editor || (requireAddress ? "manual" : null);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.dim} onPress={onClose} />
        <Animated.View style={[styles.sheet, { transform: [{ translateX: slide }] }]}>
          <View style={styles.header}>
            <Pressable onPress={onClose} style={styles.close}><Text style={styles.closeText}>‹</Text></Pressable>
            <Text style={styles.title}>Select delivery location</Text>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <View style={styles.search}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput placeholder="Search for area, street name..." placeholderTextColor={colors.muted} style={styles.searchInput} />
            </View>

            <View style={styles.card}>
              <Pressable onPress={() => setEditor("current")} style={styles.option}>
                <Text style={styles.optionIcon}>⌖</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.greenTitle}>Use current location</Text>
                  <Text style={styles.optionSub}>Show your location on a map</Text>
                </View>
                <Text style={styles.chev}>›</Text>
              </Pressable>
              <Pressable onPress={() => setEditor(editor === "manual" ? null : "manual")} style={styles.optionLine}>
                <Text style={styles.plus}>+</Text>
                <Text style={styles.greenTitle}>Add new address</Text>
                <Text style={styles.chev}>›</Text>
              </Pressable>
              <Pressable style={styles.optionLine}>
                <Text style={styles.whatsapp}>☎</Text>
                <Text style={styles.optionTitle}>Request address from someone else</Text>
                <Text style={styles.chev}>›</Text>
              </Pressable>
            </View>

            {visible && editorMode ? (
              <AddressEditor key={editorMode} useCurrentLocation={editorMode === "current"} onSaved={onClose} />
            ) : null}

            <Pressable style={styles.importRow}>
              <Text style={styles.zomato}>Z</Text>
              <Text style={styles.optionTitle}>Import your addresses from Zomato</Text>
              <Text style={styles.chev}>›</Text>
            </Pressable>

            {!requireAddress ? <Text style={styles.saved}>Your saved addresses</Text> : null}
            {!requireAddress && addresses.map((item) => (
              <Pressable key={item.id} onPress={() => { dispatch(selectAddress(item.id)); onClose(); }} style={styles.addressCard}>
                <View style={styles.mapBadge}>
                  <Text style={styles.pin}>📍</Text>
                  {item.id === selectedAddressId ? <Text style={styles.tick}>✓</Text> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressLabel}>{item.label}</Text>
                  <Text style={styles.optionSub}>{item.line1}, {item.city}</Text>
                  <Text style={styles.optionSub}>Phone number: {item.phone || "8707868591"}</Text>
                </View>
                <Text style={styles.chev}>›</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: "flex-end" },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.62)" },
  header: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 },
  close: { width: 32, height: 32, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.faint, alignItems: "center", justifyContent: "center" },
  closeText: { color: colors.text, fontSize: 24, lineHeight: 26, fontWeight: "600" },
  sheet: { width: "100%", height: "100%", backgroundColor: "#F4F5FA", padding: 14, gap: 12 },
  title: { color: colors.text, fontSize: type.heading, fontWeight: "600" },
  search: { height: 44, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.faint, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 },
  searchIcon: { fontSize: 20, color: colors.text },
  searchInput: { flex: 1, color: colors.text, fontSize: type.subheading },
  card: { backgroundColor: colors.surface, borderRadius: 12, overflow: "hidden" },
  option: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  optionLine: { minHeight: 50, borderTopWidth: 1, borderTopColor: colors.faint, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12 },
  optionIcon: { width: 30, color: colors.primary, fontSize: 24, fontWeight: "900", textAlign: "center" },
  greenTitle: { color: colors.primaryDark, fontWeight: "900", fontSize: type.heading },
  optionTitle: { flex: 1, color: colors.text, fontWeight: "900", fontSize: type.subheading },
  optionSub: { color: colors.muted, lineHeight: 15, fontSize: type.body },
  plus: { width: 30, color: colors.primary, fontSize: 24, fontWeight: "900", textAlign: "center" },
  whatsapp: { width: 30, height: 30, borderRadius: 8, backgroundColor: "#21C45A", color: "#fff", textAlign: "center", textAlignVertical: "center", fontWeight: "900" },
  chev: { color: colors.muted, fontSize: 24 },
  importRow: { minHeight: 54, borderRadius: 12, backgroundColor: colors.surface, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  zomato: { width: 30, height: 30, borderRadius: 8, backgroundColor: "#E23744", color: "#fff", textAlign: "center", textAlignVertical: "center", fontWeight: "900" },
  saved: { color: colors.muted, fontSize: type.subheading, fontWeight: "800" },
  addressCard: { borderRadius: 12, backgroundColor: colors.surface, padding: 12, flexDirection: "row", gap: 12, alignItems: "flex-start" },
  content: { gap: 12, paddingBottom: 20 },
  mapBadge: { width: 56, height: 56, borderRadius: 10, backgroundColor: "#EAFBEF", alignItems: "center", justifyContent: "center" },
  pin: { fontSize: 22 },
  tick: { position: "absolute", top: -6, left: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.success, color: "#fff", textAlign: "center", fontSize: type.body, fontWeight: "900" },
  addressLabel: { color: colors.text, fontWeight: "900", fontSize: type.heading }
});
