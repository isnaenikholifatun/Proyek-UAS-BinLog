export type Rumah = {
  id: string;
  nama: string;
  rt: string;
  alamat: string;
  tarif: number;
  latitude: number | null;
  longitude: number | null;
};

export type Pembayaran = {
  id: string;
  rumahId: string;
  paidOn: string; // format 2026-11-10, untuk perhitungan
  tanggal: string; // format tampilan, untuk layar dan bukti
  nominal: number;
};