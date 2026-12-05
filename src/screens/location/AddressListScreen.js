import React from "react";
import { Feather } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import AppButton from "../../components/AppButton";
import AddressEditor from "../../components/AddressEditor";
import EmptyState from "../../components/EmptyState";
import { selectDeliveryAddresses, selectSelectedAddress } from "../../store/selectors";
import { deleteAddress, selectAddress } from "../../store/slices/locationSlice";
import { colors } from "../../theme/colors";

export default function AddressListScreen({ navigation, route }) {
  const addresses = useSelector(selectDeliveryAddresses);
  const selectedAddressId = useSelector(selectSelectedAddress)?.id;
  const permission = useSelector((state) => state.location.permission);
  const [editor, setEditor] = React.useState(route?.params?.completeProfile ? "manual" : null);
  const dispatch = useDispatch();

  const close = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate("HomeFeed"));

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.overlay}>
      <Pressable style={styles.dim} onPress={close} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Select delivery location</Text>
          <Pressable onPress={close}><Text style={styles.close}>×</Text></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <AppButton title="Use Current Location" onPress={() => setEditor("current")} />
          <Text style={styles.permission}>Permission: {permission}</Text>
          <Pressable onPress={() => setEditor(editor === "manual" ? null : "manual")} style={styles.addRow}>
            <Text style={styles.plus}>+</Text>
            <Text style={styles.addText}>Add new address</Text>
            <Text style={styles.chev}>›</Text>
          </Pressable>
          {editor ? (
            <AddressEditor key={editor.id ?? editor} address={typeof editor === "object" ? editor : undefined} useCurrentLocation={editor === "current"} onSaved={() => setEditor(null)} />
          ) : null}
          {!addresses.length ? <EmptyState title="No saved addresses" subtitle="Add home, work or a custom delivery location." /> : null}
          {addresses.map((item) => (
            <View key={item.id} style={[styles.address, selectedAddressId === item.id && styles.selected]}>
              <Pressable accessibilityRole="button" onPress={() => { dispatch(selectAddress(item.id)); close(); }} style={styles.addressCopy}>
                <Text style={styles.name}>{item.label}</Text>
                <Text style={styles.sub}>{item.line1}, {item.city} {item.pincode}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${item.label || "delivery"} address`} onPress={() => setEditor(item)} style={styles.edit}>
                <Feather name="edit-2" size={18} color={colors.primaryDark} />
              </Pressable>
              {!item.customerPublicId ? <Pressable onPress={() => dispatch(deleteAddress(item.id))}><Text style={styles.delete}>Delete</Text></Pressable> : null}
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.62)" },
  dim: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: "84%", backgroundColor: "#F4F5FA", borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 14, gap: 12 },
  handle: { alignSelf: "center", width: 42, height: 4, borderRadius: 2, backgroundColor: colors.faint },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  close: { color: colors.text, fontSize: 32, lineHeight: 34, fontWeight: "700" },
  content: { gap: 10, paddingBottom: 20 },
  permission: { color: colors.muted, textAlign: "center" },
  title: { fontSize: 18, fontWeight: "900", color: colors.text },
  addRow: { minHeight: 52, borderRadius: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.faint, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  plus: { color: colors.primary, fontSize: 24, fontWeight: "900" },
  addText: { flex: 1, color: colors.primaryDark, fontWeight: "900" },
  chev: { color: colors.muted, fontSize: 22 },
  address: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 8, paddingRight: 14, borderWidth: 1, borderColor: colors.faint },
  addressCopy: { flex: 1, paddingVertical: 14, paddingLeft: 14 },
  edit: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  selected: { borderColor: colors.primary, backgroundColor: "#EDF9F0" },
  name: { fontWeight: "900", color: colors.text },
  sub: { color: colors.muted, marginTop: 4, lineHeight: 20 },
  delete: { color: colors.danger, fontWeight: "800" }
});
