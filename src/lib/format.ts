import { Alert, Platform } from "react-native";
import { tampilkanNotif } from "./notif";

export const rupiah = (angka: number) => "Rp" + angka.toLocaleString("id-ID");

export const pad = (n: number) => String(n).padStart(2, "0");

export const hariIniIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const bulanIni = () => hariIniIso().slice(0, 7);

export const formatTanggal = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

// Memakai kartu notifikasi (NotifHost) kalau sudah terpasang di _layout.tsx.
// Kalau belum, atau di versi web, jatuh ke Alert biasa.
export const peringatan = (judul: string, pesan: string) => {
  if (Platform.OS !== "web" && tampilkanNotif(judul, pesan)) return;

  if (Platform.OS === "web") {
    window.alert(`${judul}\n\n${pesan}`);
  } else {
    Alert.alert(judul, pesan);
  }
};