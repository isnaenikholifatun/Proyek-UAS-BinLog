// Pusat notifikasi: halaman mana pun cukup memanggil tampilkanNotif(),
// lalu komponen NotifHost (dipasang satu kali di _layout) yang menampilkannya.

export type JenisNotif = "sukses" | "gagal" | "info";

export type Notif = {
  id: number;
  jenis: JenisNotif;
  judul: string;
  pesan: string;
};

type Pendengar = (notif: Notif) => void;

let pendengar: Pendengar | null = null;
let hitung = 0;

// Jenis ditebak dari judul: "Berhasil" hijau, "Gagal" merah, selain itu biru
export const jenisDariJudul = (judul: string): JenisNotif => {
  const j = judul.toLowerCase();
  if (j.includes("gagal") || j.includes("berakhir") || j.includes("error")) {
    return "gagal";
  }
  if (j.includes("berhasil") || j.includes("dibuat")) return "sukses";
  return "info";
};

export const aturPendengar = (fn: Pendengar) => {
  pendengar = fn;
  return () => {
    if (pendengar === fn) pendengar = null;
  };
};

// Mengembalikan false kalau NotifHost belum terpasang (supaya bisa pakai Alert biasa)
export const tampilkanNotif = (
  judul: string,
  pesan: string,
  jenis?: JenisNotif,
): boolean => {
  if (!pendengar) return false;
  pendengar({ id: ++hitung, jenis: jenis ?? jenisDariJudul(judul), judul, pesan });
  return true;
};