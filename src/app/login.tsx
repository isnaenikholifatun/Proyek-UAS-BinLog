import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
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
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoIcon}>♻</Text>
          </View>

          <Text style={styles.appName}>BinLog</Text>
          <Text style={styles.tagline}>Pencatatan Iuran Sampah</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Selamat Datang!</Text>
          <Text style={styles.subtitle}>
            Silakan masuk untuk mengelola data iuran sampah.
          </Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, kesalahan.email && styles.inputError]}
            placeholder="Masukkan email"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={(teks) => {
              setEmail(teks);
              if (kesalahan.email) {
                setKesalahan((lama) => ({ ...lama, email: undefined }));
              }
            }}
          />
          {kesalahan.email && (
            <Text style={styles.errorText}>{kesalahan.email}</Text>
          )}

          <Text style={styles.label}>Password</Text>
          <View
            style={[
              styles.passwordBox,
              kesalahan.password && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="Masukkan password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!lihatPassword}
              autoCapitalize="none"
              autoCorrect={false}
              value={password}
              onChangeText={(teks) => {
                setPassword(teks);
                if (kesalahan.password) {
                  setKesalahan((lama) => ({ ...lama, password: undefined }));
                }
              }}
            />
            <TouchableOpacity
              style={styles.eyeButton}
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
          >
            <Text style={styles.loginButtonText}>
              {memproses ? "Memproses..." : "Masuk"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.footer}>
            BinLog membantu pencatatan iuran sampah menjadi lebih mudah dan
            teratur.
          </Text>
        </View>

        <Text style={styles.version}>BinLog Versi 1.0.0</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F7F1",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 30,
  },
  header: {
    alignItems: "center",
    marginBottom: 25,
  },
  logo: {
    width: 75,
    height: 75,
    borderRadius: 22,
    backgroundColor: "#16834A",
    justifyContent: "center",
    alignItems: "center",
  },
  logoIcon: {
    fontSize: 40,
    color: "#FFFFFF",
  },
  appName: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#16834A",
    marginTop: 12,
  },
  tagline: {
    color: "#64748B",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 22,
    padding: 22,
    borderRadius: 18,
    elevation: 3,
  },
  title: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#183B2A",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 7,
    marginBottom: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#183B2A",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    padding: 13,
    marginBottom: 17,
    color: "#183B2A",
  },
  inputError: {
    borderColor: "#DC5555",
  },
  errorText: {
    color: "#DC5555",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 14,
  },
  passwordBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    marginBottom: 17,
  },
  passwordInput: {
    flex: 1,
    padding: 13,
    color: "#183B2A",
  },
  eyeButton: {
    paddingHorizontal: 13,
  },
  loginButton: {
    backgroundColor: "#16834A",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },
  loginButtonOff: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  footer: {
    color: "#94A3B8",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 20,
  },
  version: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 22,
  },
});