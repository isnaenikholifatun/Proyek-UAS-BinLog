
import React, { useRef, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import * as ExpoLocation from "expo-location";

type MapPickerProps = {
  initialLat?: number | null;
  initialLng?: number | null;
  onLocationSelect: (location: {
    latitude: number;
    longitude: number;
  }) => void;
};

export default function MapPicker({
  initialLat,
  initialLng,
  onLocationSelect,
}: MapPickerProps) {
  const webViewRef = useRef<WebView<{}> | null>(null);

  const [loadingGPS, setLoadingGPS] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const maptilerKey =
    process.env.EXPO_PUBLIC_MAPTILER_KEY ?? "";

  const latitude = initialLat ?? -2.5;
  const longitude = initialLng ?? 118;

  const hasInitialLocation =
    initialLat != null && initialLng != null;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">

      <link
        href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"
        rel="stylesheet"
      />

      <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>

      <style>
        html, body, #map {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .marker {
          width: 24px;
          height: 24px;
          background: #e53935;
          border: 3px solid white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 2px 6px #555;
        }

        #status {
          position: absolute;
          z-index: 10;
          top: 10px;
          left: 10px;
          right: 10px;
          padding: 12px;
          background: white;
          color: #183B2A;
          border-radius: 8px;
          font-family: Arial, sans-serif;
          font-size: 13px;
        }
      </style>
    </head>

    <body>
      <div id="map"></div>
      <div id="status">Memuat peta...</div>

      <script>
        function reportError(message) {
          document.getElementById("status").innerText =
            "Peta gagal dimuat: " + message;

          window.ReactNativeWebView.postMessage(
            JSON.stringify({
              type: "map_error",
              message: String(message)
            })
          );
        }

        window.onerror = function(message, source, line) {
          reportError(message + " (baris " + line + ")");
        };

        try {
          if (!"${maptilerKey}") {
            reportError("API key MapTiler kosong");

          } else if (typeof maplibregl === "undefined") {
            reportError("Library MapLibre gagal dimuat");

          } else {
            const map = new maplibregl.Map({
              container: "map",
              style:
                "https://api.maptiler.com/maps/streets-v2/style.json?key=${maptilerKey}",
              center: [${longitude}, ${latitude}],
              zoom: ${hasInitialLocation ? 16 : 4}
            });

            const markerElement =
              document.createElement("div");

            markerElement.className = "marker";

            const marker = new maplibregl.Marker({
              element: markerElement,
              draggable: true
            })
              .setLngLat([${longitude}, ${latitude}])
              .addTo(map);

            function sendLocation() {
              const position = marker.getLngLat();

              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  type: "location",
                  latitude: position.lat,
                  longitude: position.lng
                })
              );
            }

            // Memindahkan pin dengan cara digeser
            marker.on("dragend", sendLocation);

            // Memilih lokasi dengan mengetuk peta
            map.on("click", function(event) {
              marker.setLngLat(event.lngLat);
              sendLocation();
            });

            // Memindahkan peta berdasarkan GPS HP
            window.setSelectedLocation = function(lat, lng) {
              marker.setLngLat([lng, lat]);

              map.flyTo({
                center: [lng, lat],
                zoom: 18,
                essential: true
              });

              sendLocation();
            };

            map.on("load", function() {
              document.getElementById("status").style.display =
                "none";

              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  type: "map_ready"
                })
              );
            });

            map.on("error", function(event) {
              const message =
                event.error?.message || "Kesalahan pemuatan peta";

              reportError(message);
            });
          }
        } catch (error) {
          reportError(error.message || error);
        }
      </script>
    </body>
    </html>
  `;

  // Mengambil lokasi GPS HP
  const gunakanLokasiSaya = async () => {
    try {
      setLoadingGPS(true);

      const permission =
        await ExpoLocation.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert(
          "Izin Lokasi Ditolak",
          "Izinkan BinLog mengakses lokasi melalui pengaturan HP."
        );
        return;
      }

      const location =
        await ExpoLocation.getCurrentPositionAsync({
          accuracy: ExpoLocation.Accuracy.High,
        });

      const lat = location.coords.latitude;
      const lng = location.coords.longitude;

      webViewRef.current?.injectJavaScript(`
        if (window.setSelectedLocation) {
          window.setSelectedLocation(${lat}, ${lng});
        }
        true;
      `);

      console.log("GPS HP:", lat, lng);
    } catch (error) {
      console.log("GPS ERROR:", error);

      Alert.alert(
        "Gagal Mengambil Lokasi",
        "Pastikan GPS HP aktif dan coba kembali."
      );
    } finally {
      setLoadingGPS(false);
    }
  };

  return (
    <View style={styles.container}>
      <WebView<{}>
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        onError={(event) => {
          console.log("WEBVIEW ERROR:", event.nativeEvent);
        }}
        onHttpError={(event) => {
          console.log("HTTP ERROR:", event.nativeEvent);
        }}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);

            if (data.type === "location") {
              console.log(
                "LOKASI DIPILIH:",
                data.latitude,
                data.longitude
              );

              onLocationSelect({
                latitude: data.latitude,
                longitude: data.longitude,
              });
            }

            if (data.type === "map_ready") {
              setMapReady(true);
              console.log("MAPTILER: Peta berhasil dimuat");
            }

            if (data.type === "map_error") {
              console.log("MAPTILER ERROR:", data.message);
            }
          } catch (error) {
            console.log("Gagal membaca pesan WebView:", error);
          }
        }}
        style={styles.map}
      />

      <TouchableOpacity
        style={[
          styles.gpsButton,
          !mapReady && styles.gpsDisabled,
        ]}
        onPress={gunakanLokasiSaya}
        disabled={!mapReady || loadingGPS}
        activeOpacity={0.8}
      >
        {loadingGPS ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.gpsButtonText}>
            ◎ Gunakan Lokasi Saya
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 300,
    width: "100%",
    overflow: "hidden",
    borderRadius: 12,
    backgroundColor: "#E5EFE7",
  },

  map: {
    flex: 1,
  },

  gpsButton: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#16834A",
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 9,
    elevation: 4,
  },

  gpsDisabled: {
    opacity: 0.5,
  },

  gpsButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },
});
