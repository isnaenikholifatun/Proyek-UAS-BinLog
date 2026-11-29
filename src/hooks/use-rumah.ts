import { useEffect, useState } from "react";
import { peringatan } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Rumah } from "../types/rumah";

type InputRumah = {
  rumahDipilih: Rumah | null; // null = tambah baru, ada isi = edit
  nama: string;
  rt: string;
  alamat: string;
  latitude: number | null;
  longitude: number | null;
};

export function useRumah() {
  const [daftarRumah, setDaftarRumah] = useState<Rumah[]>([]);
  const [menyimpan, setMenyimpan] = useState(false);

  // ---------- AMBIL DATA RUMAH DARI SUPABASE ----------
  const ambilDataRumah = async () => {
    const { data, error } = await supabase
      .from("households")
      .select("id, head_name, rt, address, weekly_fee_idr, latitude, longitude")
      .eq("active", true)
      .order("created_at", { ascending: true });

    if (error) {
      peringatan("Gagal Mengambil Data", error.message);
      return;
    }

    const hasil: Rumah[] = (data ?? []).map((item) => ({
      id: item.id,
      nama: item.head_name,
      rt: item.rt,
      alamat: item.address,
      tarif: item.weekly_fee_idr ?? 3000,
      latitude: item.latitude == null ? null : Number(item.latitude),
      longitude: item.longitude == null ? null : Number(item.longitude),
    }));

    setDaftarRumah(hasil);
  };

  useEffect(() => {
    ambilDataRumah();
  }, []);

  // ---------- TAMBAH / EDIT KE SUPABASE ----------
  // Mengembalikan true kalau berhasil disimpan
  const simpanRumah = async ({
    rumahDipilih,
    nama,
    rt,
    alamat,
    latitude,
    longitude,
  }: InputRumah): Promise<boolean> => {
    if (!nama.trim() || !rt.trim() || !alamat.trim()) {
      peringatan("Perhatian", "Semua data harus diisi.");
      return false;
    }

    if (latitude === null || longitude === null) {
      peringatan("Pilih Lokasi", "Ketuk peta atau geser pin merah untuk menentukan lokasi rumah.");
      return false;
    }

    setMenyimpan(true);

    const dataRumah = {
      head_name: nama.trim(),
      rt: rt.trim(),
      address: alamat.trim(),
      latitude,
      longitude,
    };

    if (rumahDipilih) {
      // EDIT
      const { data, error } = await supabase
        .from("households")
        .update(dataRumah)
        .eq("id", rumahDipilih.id)
        .select("id");

      if (error) {
        setMenyimpan(false);
        peringatan("Gagal Menyimpan", error.message);
        return false;
      }

      if (!data || data.length === 0) {
        setMenyimpan(false);
        peringatan(
          "Data tidak berubah",
          "Periksa kepemilikan data atau kebijakan RLS.",
        );
        return false;
      }
    } else {
      // TAMBAH
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;

      if (!uid) {
        setMenyimpan(false);
        peringatan("Sesi berakhir", "Silakan masuk kembali.");
        return false;
      }

      const { error } = await supabase
        .from("households")
        .insert({ ...dataRumah, owner_id: uid });

      if (error) {
        setMenyimpan(false);
        peringatan("Gagal Menyimpan", error.message);
        return false;
      }
    }

    await ambilDataRumah();
    setMenyimpan(false);
    return true;
  };

  // ---------- HAPUS (soft delete: active = false) ----------
  // onSukses dipanggil setelah berhasil, sebelum data dimuat ulang dan pesan "Berhasil" tampil
  const hapusRumah = async (rumahDihapus: Rumah | null, onSukses: () => void) => {
    if (!rumahDihapus || menyimpan) return;

    setMenyimpan(true);

    try {
      const { data: userData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !userData.user) {
        throw new Error("Sesi login tidak valid. Silakan login kembali.");
      }

      const { data, error } = await supabase
        .from("households")
        .update({ active: false })
        .eq("id", rumahDihapus.id)
        .eq("owner_id", userData.user.id)
        .select("id");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Data tidak berubah. Periksa kepemilikan data atau kebijakan RLS.",
        );
      }

      onSukses();
      await ambilDataRumah();
      peringatan("Berhasil", "Data rumah berhasil dinonaktifkan.");
    } catch (error) {
      const pesan =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghapus data.";

      peringatan("Gagal Menghapus", pesan);
    } finally {
      setMenyimpan(false);
    }
  };

  return { daftarRumah, menyimpan, simpanRumah, hapusRumah };
}