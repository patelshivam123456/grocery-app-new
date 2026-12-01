import React from "react";
import { Linking } from "react-native";
import { WebView } from "react-native-webview";
import { currentLocationMapDocument, readMapPoint } from "./currentLocationMapDocument";

export default function CurrentLocationMap({ point, onSelect }) {
  const source = React.useMemo(() => ({ html: currentLocationMapDocument(point) }), [point]);

  const handleMessage = ({ nativeEvent }) => {
    const selected = readMapPoint(nativeEvent.data);
    if (selected) onSelect(selected);
  };

  return (
    <WebView
      accessibilityLabel="Map of your current location"
      source={source}
      style={{ height: 180, flex: 0 }}
      applicationNameForUserAgent="JustHarvst"
      originWhitelist={["*"]}
      onShouldStartLoadWithRequest={({ url }) => url === "about:blank"}
      onOpenWindow={({ nativeEvent }) => {
        if (nativeEvent.targetUrl === "https://www.openstreetmap.org/copyright") {
          Linking.openURL(nativeEvent.targetUrl).catch(() => {});
        }
      }}
      onMessage={handleMessage}
    />
  );
}
