import React from "react";
import { currentLocationMapDocument, readMapPoint } from "./currentLocationMapDocument";

export default function CurrentLocationMap({ point, onSelect }) {
  const frame = React.useRef(null);
  const html = React.useMemo(() => currentLocationMapDocument(point), [point]);

  React.useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== frame.current?.contentWindow) return;
      const selected = readMapPoint(event.data);
      if (selected) onSelect(selected);
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onSelect]);

  return (
    <iframe
      ref={frame}
      title="Map of your current location"
      srcDoc={html}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      style={{ width: "100%", height: 180, border: 0 }}
    />
  );
}
