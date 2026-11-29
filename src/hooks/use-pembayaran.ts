import { useEffect, useState } from "react";
import { formatTanggal, hariIniIso, peringatan, rupiah } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Pembayaran, Rumah } from "../types/rumah";

type InputBayar = {
  rumah: Rumah | null;
  nominal: string;
  tunggakan: number;
};

export function usePembayaran() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [menyimpan, setMenyimpan] = useState(false);

  // ---------- AMBIL DATA PEMBAYARAN DARI SUPABASE ----------
  const ambilPembayaran = async () => {
    const { data, error } = await supabase
      .from("payments")
      .select("id, household_id, paid_on, amount_idr")
      .order("paid_on", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      peringatan("Gagal Mengambil Pembayaran", error.message);
      return;
    }

    setPembayaran(
      (data ?? []).map((item) => ({
        id: item.id,
        rumahId: item.household_id,
        paidOn: item.paid_on,
        tanggal: formatTanggal(item.paid_on),
        nominal: item.amount_idr,
      })),
    );
  };

  useEffect(() => {
    ambilPembayaran();
  }, []);

  // ---------- SIMPAN PEMBAYARAN KE SUPABASE ----------
  // onSukses dipanggil setelah berhasil, sebelum pesan "Berhasil" tampil
  const simpanPembayaran = async (
    { rumah, nominal, tunggakan }: InputBayar,
    onSukses: () => void,
  ) => {
    const jumlah = Number(nominal);

    if (!nominal.trim() || !Number.isFinite(jumlah) || jumlah <= 0) {
      peringatan("Perhatian", "Masukkan nominal pembayaran yang benar.");
      return;
    }

    if (jumlah > tunggakan) {
      peringatan(
        "Nominal tidak sesuai",
        `Sisa tagihan rumah ini adalah ${rupiah(tunggakan)}.`,
      );
      return;
    }

    if (!rumah) return;

    setMenyimpan(true);

    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;

    if (!uid) {
      setMenyimpan(false);
      peringatan("Sesi berakhir", "Silakan masuk kembali.");
      return;
    }

    const { error } = await supabase.from("payments").insert({
      owner_id: uid,
      household_id: rumah.id,
      paid_on: hariIniIso(),
      amount_idr: jumlah,
    });

    if (error) {
      setMenyimpan(false);
      peringatan("Gagal Menyimpan", error.message);
      return;
    }

    await ambilPembayaran();
    setMenyimpan(false);
    onSukses();
    peringatan("Berhasil", "Pembayaran berhasil dicatat.");
  };

  return { pembayaran, menyimpan, simpanPembayaran };
}