// Tema BinLog: semua warna dikumpulkan di sini supaya mudah diganti.
// Mau ubah warna aplikasi? Cukup ubah nilai di file ini.
export const tema = {
  // Hijau (warna utama BinLog)
  hijau: "#16834A",
  hijauMuda: "#E1F5EA",
  hijauPucat: "#D9FBE5",
  hijauPucat2: "#E1F2E6",

  // Teks dan latar
  teks: "#183B2A",
  teksRedup: "#64748B",
  teksAbu: "#475569",
  placeholder: "#94A3B8",
  latar: "#F1F8F4",
  putih: "#FFFFFF",
  garis: "#DCE7DE",
  garisHalus: "#EEF3EF",

  // Merah
  merah: "#DC2626",
  merahMuda: "#FEE2E2",

  // Kuning
  kuning: "#D97706",
  kuningTerang: "#F59E0B",
  kuningMuda: "#FEF3C7",

  // Biru
  biru: "#0284C7",
  biruMuda: "#E0F2FE",
  biruTua: "#0369A1",
  biruTeks: "#075985",

  // Aksen untuk filter RW dan RT
  ungu: "#7C3AED",
  tosca: "#0D9488",
} as const;

// Warna tiap status pembayaran: utama untuk teks/garis, latar untuk kotak
export const warnaStatus = {
  lunas: { utama: tema.hijau, latar: tema.hijauMuda },
  sebagian: { utama: tema.kuning, latar: tema.kuningMuda },
  belum: { utama: tema.merah, latar: tema.merahMuda },
} as const;