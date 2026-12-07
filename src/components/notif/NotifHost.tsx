import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Modal, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { tema } from "../../constants/tema-binlog";
import { aturPendengar, type JenisNotif, type Notif } from "../../lib/notif";
import { styles } from "./gaya-notif";

const tampilan: Record<
  JenisNotif,
  { warna: string; latar: string; ikon: keyof typeof Ionicons.glyphMap }
> = {
  sukses: {
    warna: tema.hijau,
    latar: tema.hijauMuda,
    ikon: "checkmark-circle",
  },
  gagal: { warna: tema.merah, latar: tema.merahMuda, ikon: "alert-circle" },
  info: { warna: tema.biru, latar: tema.biruMuda, ikon: "information-circle" },
};

const JARAK_SEMBUNYI = -180;

// Berapa lama kartu tampil sebelum hilang sendiri (milidetik)
const LAMA_TAMPIL = 8000; // berhasil dan info
const LAMA_GAGAL = 8000; // pesan gagal

// Pasang satu kali saja di _layout.tsx. Memakai Modal transparan supaya
// notifikasi tampil di atas halaman detail/formulir yang sedang terbuka.
export default function NotifHost() {
  const insets = useSafeAreaInsets();
  const [notif, setNotif] = useState<Notif | null>(null);
  const geser = useRef(new Animated.Value(JARAK_SEMBUNYI)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tutup = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(geser, {
      toValue: JARAK_SEMBUNYI,
      duration: 220,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setNotif(null);
    });
  }, [geser]);

  useEffect(
    () =>
      aturPendengar((baru) => {
        if (timer.current) clearTimeout(timer.current);
        setNotif(baru);
        geser.setValue(JARAK_SEMBUNYI);
        Animated.spring(geser, {
          toValue: 0,
          friction: 8,
          useNativeDriver: true,
        }).start();
        timer.current = setTimeout(
          tutup,
          baru.jenis === "gagal" ? LAMA_GAGAL : LAMA_TAMPIL,
        );
      }),
    [geser, tutup],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  if (!notif) return null;

  const gaya = tampilan[notif.jenis];

  return (
    <Modal
      transparent
      visible
      animationType="none"
      statusBarTranslucent
      onRequestClose={tutup}
    >
      <Animated.View
        style={[
          styles.pembungkus,
          { top: insets.top + 8, transform: [{ translateY: geser }] },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={tutup}
          style={[styles.kartu, { borderLeftColor: gaya.warna }]}
        >
          <View style={[styles.ikon, { backgroundColor: gaya.latar }]}>
            <Ionicons name={gaya.ikon} size={26} color={gaya.warna} />
          </View>

          <View style={styles.teks}>
            <Text style={styles.judul}>{notif.judul}</Text>
            {!!notif.pesan && <Text style={styles.pesan}>{notif.pesan}</Text>}
          </View>

          <Ionicons name="close" size={16} color={tema.teksRedup} />
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
}
