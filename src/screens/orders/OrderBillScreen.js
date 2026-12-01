import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { selectCustomerName, selectUserOrders } from "../../store/selectors";
import { orderReceiptHtml, receiptFilename } from "../../services/orderReceipt";
import BillPreview from "./BillPreview";

export default function OrderBillScreen({ route, navigation }) {
  const order = useSelector((state) => selectUserOrders(state).find((item) => item.id === route.params?.orderId));
  const customerName = useSelector(selectCustomerName);
  const html = React.useMemo(() => order ? orderReceiptHtml(order, customerName) : null, [order, customerName]);
  const preview = React.useRef(null);
  const pending = React.useRef(false);
  const [working, setWorking] = React.useState(null);
  const [feedback, setFeedback] = React.useState("");

  const run = async (action) => {
    if (pending.current || !preview.current) return;
    pending.current = true;
    setWorking(action);
    setFeedback("");
    try {
      const filename = await preview.current[action]();
      if (filename) setFeedback(`Saved ${filename}`);
    } catch {
      setFeedback(action === "print" ? "Unable to print the bill. Please try again." : "Unable to download the bill. Please try again.");
    } finally {
      pending.current = false;
      setWorking(null);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to order details" onPress={() => navigation.goBack()} style={styles.close}>
          <Feather name="arrow-left" size={23} color="#173D30" />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>Bill</Text>
      </View>
      {order ? (
        <>
          <View style={styles.paper}>
            <BillPreview html={html} filename={receiptFilename(order)} previewRef={preview} />
          </View>
          <View style={styles.footer}>
            {feedback ? <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text> : null}
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" accessibilityLabel="Print bill" disabled={!!working} onPress={() => run("print")} style={[styles.button, styles.outline]}>
                {working === "print" ? <ActivityIndicator size="small" color="#0D7163" /> : <Feather name="printer" size={16} color="#0D7163" />}
                <Text style={styles.printText}>Print Bill</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Download bill" disabled={!!working} onPress={() => run("download")} style={[styles.button, styles.primary]}>
                {working === "download" ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Feather name="download" size={16} color="#FFFFFF" />}
                <Text style={styles.downloadText}>Download Bill</Text>
              </Pressable>
            </View>
          </View>
        </>
      ) : <Text style={styles.unavailable}>This bill is unavailable for your account.</Text>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  header: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8 },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { color: "#243B2D", fontSize: 18, fontWeight: "700" },
  paper: { flex: 1, backgroundColor: "#E8EDE8" },
  footer: { padding: 14, gap: 8, borderTopWidth: 1, borderTopColor: "#E3EBE4" },
  unavailable: { textAlign: "center", color: "#46644F", padding: 24 },
  feedback: { textAlign: "center", color: "#46644F", fontSize: 12 },
  actions: { flexDirection: "row", gap: 10, width: "100%", maxWidth: 460, alignSelf: "center" },
  button: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", minHeight: 46, paddingHorizontal: 8, gap: 7, borderRadius: 11 },
  outline: { borderWidth: 1, borderColor: "#0D7163" },
  primary: { backgroundColor: "#0D7163" },
  printText: { color: "#0D7163", fontSize: 13, fontWeight: "700" },
  downloadText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" }
});
