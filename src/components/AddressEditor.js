import React from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import * as Location from "expo-location";
import { useDispatch, useSelector, useStore } from "react-redux";
import { authService } from "../services/auth.service";
import { showToast } from "../store/slices/appSlice";
import { customerAddressSaved } from "../store/slices/authSlice";
import { selectAddress, setCoordinates, setPermission, upsertAddress } from "../store/slices/locationSlice";
import { colors } from "../theme/colors";
import AppButton from "./AppButton";
import CurrentLocationMap from "./CurrentLocationMap";

const fields = [
  ["label", "Address label"],
  ["fullName", "Full name"],
  ["line1", "Flat, building, street"],
  ["city", "City"],
  ["state", "State"],
  ["pincode", "PIN code"]
];

export default function AddressEditor({ address, useCurrentLocation, onSaved }) {
  const dispatch = useDispatch();
  const store = useStore();
  const customer = useSelector((state) => state.auth.customer);
  const [form, setForm] = React.useState(() => ({
    label: address ? address.label ?? ("Home") : "Home",
    fullName: address ? address.fullName ?? (customer?.fullName || "") : customer?.fullName || "",
    line1: address ? address.line1 ?? "" : customer?.address || "",
    city: address ? address.city ?? "" : customer?.city || "",
    state: address ? address.state ?? "" : customer?.state || "",
    pincode: address ? address.pincode ?? "" : customer?.pinCode || ""
  }));
  const [mapPoint, setMapPoint] = React.useState(null);
  const selectedPoint = React.useRef(null);
  const [locating, setLocating] = React.useState(Boolean(useCurrentLocation));
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const saveInProgress = React.useRef(false);
  const selectMapPoint = React.useCallback((point) => {
    selectedPoint.current = point;
  }, []);

  React.useEffect(() => {
    if (!useCurrentLocation) return;
    let active = true;
    const locate = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        dispatch(setPermission(status));
        if (status !== "granted") {
          setError("Location permission was not granted. Enter your address manually.");
          return;
        }
        const { coords: { latitude, longitude } } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        if (!active) return;
        setMapPoint({ latitude, longitude });
        const [result] = Platform.OS === "web"
          ? []
          : await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
        if (!active) return;
        setForm((current) => ({
          ...current,
          line1: result ? [result.streetNumber, result.street || result.name, result.district].filter(Boolean).join(", ") : "",
          city: result?.city || result?.subregion || "",
          state: result?.region || "",
          pincode: result?.postalCode || ""
        }));
      } catch {
        if (active) setError("Unable to detect your location. Enter your address manually.");
      } finally {
        if (active) setLocating(false);
      }
    };
    locate();
    return () => { active = false; };
  }, [dispatch, useCurrentLocation]);

  const save = async () => {
    if (saveInProgress.current || locating) return;
    if (address && !address.customerPublicId) {
      const changes = Object.fromEntries(fields.map(([key]) => [key, form[key].trim()]));
      if (!changes.line1 || !changes.city || !changes.state || !/^[1-9][0-9]{5}$/.test(changes.pincode)) {
        setError("Enter your address, city, state and a valid six-digit PIN code.");
        return;
      }
      const savedAddress = store.getState().location.addresses.find((item) => item.id === address.id);
      if (!savedAddress) {
        setError("This address is no longer available.");
        return;
      }
      dispatch(upsertAddress({ ...savedAddress, ...changes, label: changes.label || "Home" }));
      dispatch(showToast("Address saved"));
      onSaved();
      return;
    }
    const { auth } = store.getState();
    const publicId = customer?.publicId;
    const mobileNo = customer?.mobileNo || auth.mobile;
    if (!auth.isLoggedIn || !publicId || !mobileNo || auth.customer?.publicId !== publicId || (address && address.customerPublicId !== publicId)) {
      setError(auth.isLoggedIn ? "Your customer details are unavailable. Please log in again." : "Log in to save an address.");
      return;
    }
    const addressUnchanged = form.line1.trim() === customer.address && form.city.trim() === customer.city
      && form.state.trim() === customer.state && form.pincode.trim() === customer.pinCode;
    const coordinates = selectedPoint.current || mapPoint;
    const addressCoordinates = coordinates || (addressUnchanged ? customer : null);
    const body = {
      publicId,
      fullName: form.fullName.trim(),
      mobileNo: String(mobileNo),
      address: form.line1.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pincode.trim(),
      latitude: String(addressCoordinates?.latitude ?? ""),
      longitude: String(addressCoordinates?.longitude ?? "")
    };
    if (!body.fullName || !body.address || !body.city || !body.state || !/^[1-9][0-9]{5}$/.test(body.pinCode)) {
      setError("Enter your name, address, city, state and a valid six-digit PIN code.");
      return;
    }
    saveInProgress.current = true;
    setSaving(true);
    setError("");
    try {
      const response = await authService.updateCustomer(body);
      if (response?.success === false) throw new Error(response.message || "Unable to save your address.");
      const currentAuth = store.getState().auth;
      if (!currentAuth.isLoggedIn || currentAuth.customer?.publicId !== publicId) {
        throw new Error("Your session changed. Open the address form again.");
      }
      const updated = { ...body, ...(response?.data?.customer || response?.data), publicId };
      dispatch(customerAddressSaved(updated));
      dispatch(upsertAddress({
        id: publicId,
        customerPublicId: publicId,
        label: form.label.trim() || "Home",
        line1: updated.address,
        city: updated.city,
        state: updated.state,
        pincode: updated.pinCode,
        phone: updated.mobileNo
      }));
      dispatch(selectAddress(publicId));
      if (coordinates) dispatch(setCoordinates(coordinates));
      dispatch(showToast("Address saved"));
      onSaved();
    } catch (saveError) {
      setError(saveError.friendlyMessage || saveError.message || "Unable to save your address.");
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{address ? "Edit delivery address" : customer?.profileCompleted === false ? "Complete your delivery address" : "Delivery address"}</Text>
      {locating ? <Text style={styles.copy}>Detecting your current location…</Text> : null}
      {mapPoint ? <CurrentLocationMap point={mapPoint} onSelect={selectMapPoint} /> : null}
      {mapPoint ? <Text style={styles.copy}>Tap the map or drag the pin, then confirm your address below.</Text> : null}
      {fields.map(([key, label]) => (
        <TextInput
          key={key}
          accessibilityLabel={label}
          placeholder={label}
          placeholderTextColor={colors.muted}
          value={form[key]}
          editable={!saving && !locating}
          onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
          keyboardType={key === "pincode" ? "number-pad" : "default"}
          maxLength={key === "pincode" ? 6 : undefined}
          style={styles.input}
        />
      ))}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <AppButton title="Save Address" onPress={save} loading={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 12, gap: 10 },
  title: { color: colors.text, fontWeight: "700", fontSize: 16 },
  copy: { color: colors.muted },
  input: { height: 44, borderRadius: 8, borderWidth: 1, borderColor: colors.faint, paddingHorizontal: 12, color: colors.text },
  error: { color: colors.danger }
});
