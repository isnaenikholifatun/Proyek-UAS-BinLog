import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { styles } from "../components/login/gaya-login";
import NotifHost from "../components/notif/NotifHost";
import { tema } from "../constants/tema-binlog";
import { peringatan } from "../lib/format";
import { supabase } from "../lib/supabase";

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MINIMAL = 6;

type Kesalahan = {
  email?: string;
  password?: string;
};

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lihatPassword, setLihatPassword] = useState(false);
  const [kesalahan, setKesalahan] = useState<Kesalahan>({});
  const [memproses, setMemproses] = useState(false);
  const [fokus, setFokus] = useState<"email" | "password" | null>(null);

  // Tinggi area ScrollView, dipakai supaya bagian hijau melebar sampai bawah
  const [tinggiLayar, setTinggiLayar] = useState(0);

  const validasi = (): Kesalahan => {
    const hasil: Kesalahan = {};

    if (!email.trim()) {
      hasil.email = "Email harus diisi.";
    } else if (!POLA_EMAIL.test(email.trim())) {
      hasil.email = "Format email tidak valid. Contoh: nama@gmail.com";
    }

    if (!password) {
      hasil.password = "Password harus diisi.";
    } else if (password.length < PASSWORD_MINIMAL) {
      hasil.password = `Password minimal ${PASSWORD_MINIMAL} karakter.`;
    }

    return hasil;
  };

  const handleLogin = async () => {
    if (memproses) return;

    const hasil = validasi();
    setKesalahan(hasil);

    if (hasil.email || hasil.password) return;

    setMemproses(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    setMemproses(false);

    if (error) {
      const pesan = error.message.toLowerCase();

      if (pesan.includes("invalid login credentials")) {
        peringatan("Login Gagal", "Email atau password salah.");
      } else if (pesan.includes("email not confirmed")) {
        peringatan("Login Gagal", "Email belum dikonfirmasi.");
      } else if (pesan.includes("network") || pesan.includes("fetch")) {
        peringatan(
          "Tidak Ada Koneksi",
          "Periksa koneksi internet kamu, lalu coba lagi.",
        );
      } else {
        peringatan("Login Gagal", "Terjadi kesalahan. Silakan coba lagi.");
      }
      return;
    }

    router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        onLayout={(e) => setTinggiLayar(e.nativeEvent.layout.height)}
        contentContainerStyle={[styles.scrollContent, { minHeight: tinggiLayar }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.circleBesar} />
          <View style={styles.circleKecil} />

          <View style={styles.logo}>
            <Text style={styles.logoIcon}>♻</Text>
          </View>

          <Text style={styles.appName}>BinLog</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Selamat Datang!</Text>
          <Text style={styles.subtitle}>
            Silakan masuk untuk mengelola data iuran sampah Wonosegoro
          </Text>

          <Text style={styles.label}>Email</Text>
          <View
            style={[
              styles.kotak,
              fokus === "email" && styles.kotakFokus,
              !!kesalahan.email && styles.kotakError,
            ]}
          >
            <Ionicons
              name="mail-outline"
              size={20}
              color={fokus === "email" ? tema.hijau : "#94A3B8"}
              style={styles.ikonInput}
            />
            <TextInput
              style={styles.input}
              placeholder="Masukkan email"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onFocus={() => setFokus("email")}
              onBlur={() => setFokus(null)}
              onChangeText={(teks) => {
                setEmail(teks);
                if (kesalahan.email) {
                  setKesalahan((lama) => ({ ...lama, email: undefined }));
                }
              }}
            />
          </View>
          {kesalahan.email && (
            <Text style={styles.errorText}>{kesalahan.email}</Text>
          )}

          <Text style={styles.label}>Password</Text>
          <View
            style={[
              styles.kotak,
              fokus === "password" && styles.kotakFokus,
              !!kesalahan.password && styles.kotakError,
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={fokus === "password" ? tema.hijau : "#94A3B8"}
              style={styles.ikonInput}
            />
            <TextInput
              style={styles.input}
              placeholder="Masukkan password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!lihatPassword}
              autoCapitalize="none"
              autoCorrect={false}
              value={password}
              onFocus={() => setFokus("password")}
              onBlur={() => setFokus(null)}
              onChangeText={(teks) => {
                setPassword(teks);
                if (kesalahan.password) {
                  setKesalahan((lama) => ({ ...lama, password: undefined }));
                }
              }}
            />
            <TouchableOpacity
              onPress={() => setLihatPassword((nilai) => !nilai)}
              accessibilityLabel={
                lihatPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={lihatPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>
          {kesalahan.password && (
            <Text style={styles.errorText}>{kesalahan.password}</Text>
          )}

          <TouchableOpacity
            style={[styles.loginButton, memproses && styles.loginButtonOff]}
            onPress={handleLogin}
            disabled={memproses}
            activeOpacity={0.85}
          >
            <Text style={styles.loginButtonText}>
              {memproses ? "Memproses..." : "Masuk"}
            </Text>
            {!memproses && (
              <Ionicons name="arrow-forward" size={18} color={tema.putih} />
            )}
          </TouchableOpacity>

          <Text style={styles.footer}>
            BinLog membantu pencatatan iuran sampah menjadi lebih mudah dan
            teratur
          </Text>
        </View>

        <Text style={styles.version}>BinLog Versi 1.0.0</Text>
      </ScrollView>

      {/* Supaya pesan login gagal juga tampil sebagai kartu notifikasi */}
      <NotifHost />
    </KeyboardAvoidingView>
  );
}