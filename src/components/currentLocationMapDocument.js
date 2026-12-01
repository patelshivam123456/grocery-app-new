export function currentLocationMapDocument({ latitude, longitude }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="anonymous">
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous"></script>
  <style>html, body, #map { height: 100%; margin: 0; } #map { background: #eaf4ec; }</style>
</head>
<body>
  <div id="map" aria-label="Choose a delivery location on the map"></div>
  <script>
    const container = document.getElementById("map");
    if (typeof L === "undefined") {
      container.textContent = "The map could not load. You can still use your detected location.";
    } else {
      const initialPoint = ${JSON.stringify([latitude, longitude])};
      const map = L.map(container, { scrollWheelZoom: false }).setView(initialPoint, 17);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      const pin = L.marker(initialPoint, { draggable: true, alt: "Selected delivery location" }).addTo(map);
      function selectPoint(point) {
        const { lat, lng } = point.wrap();
        pin.setLatLng(point);
        const message = JSON.stringify({ type: "delivery-coordinate", latitude: lat, longitude: lng });
        if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(message);
        else window.parent.postMessage(message, "*");
      }
      map.on("click", (event) => selectPoint(event.latlng));
      pin.on("dragend", () => selectPoint(pin.getLatLng()));
    }
  </script>
</body>
</html>`;
}

export function readMapPoint(message) {
  if (typeof message !== "string") return null;
  try {
    const { type, latitude, longitude } = JSON.parse(message);
    if (type === "delivery-coordinate" && Number.isFinite(latitude) && Math.abs(latitude) <= 90
      && Number.isFinite(longitude) && Math.abs(longitude) <= 180) {
      return { latitude, longitude };
    }
  } catch {
    return null;
  }
  return null;
}
