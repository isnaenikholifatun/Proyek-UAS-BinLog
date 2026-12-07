import * as ImagePicker from "expo-image-picker";
import { supabase } from "./supabase";

// Memilih foto dari galeri, mengunggahnya ke bucket "avatars" di Supabase,
// lalu menyimpan alamat fotonya di data akun (user_metadata.avatar_url).
// Mengembalikan alamat foto baru, atau null kalau pemilihan dibatalkan.
export async function pilihDanUnggahAvatar(): Promise<string | null> {
  const hasil = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true, // dipotong persegi
    aspect: [1, 1],
    quality: 0.5, // dikecilkan supaya ringan
    base64: true, // isi foto dibaca langsung, lebih andal daripada fetch di HP
  });

  if (hasil.canceled) return null;

  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error("Sesi berakhir, silakan masuk kembali.");

  const aset = hasil.assets[0];
  if (!aset.base64) throw new Error("Foto gagal dibaca, coba pilih foto lain.");

  const isi = Uint8Array.from(atob(aset.base64), (c) => c.charCodeAt(0));
  const jalur = `${uid}/avatar.jpg`;

  const { error } = await supabase.storage.from("avatars").upload(jalur, isi, {
    contentType: "image/jpeg",
    upsert: true,
  });
  if (error) throw error;

  // Tambahan ?v=... supaya foto baru langsung tampil, tidak tertahan cache
  const { data } = supabase.storage.from("avatars").getPublicUrl(jalur);
  const url = `${data.publicUrl}?v=${Date.now()}`;

  const { error: errorUser } = await supabase.auth.updateUser({
    data: { avatar_url: url },
  });
  if (errorUser) throw errorUser;

  return url;
}