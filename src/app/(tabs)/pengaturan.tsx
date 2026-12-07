import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../../components/pengaturan/gaya-pengaturan";
import { tema } from "../../constants/tema-binlog";
import { pilihDanUnggahAvatar } from "../../lib/avatar";
import { peringatan } from "../../lib/format";
import { supabase } from "../../lib/supabase";

type Info = {
  ikon: keyof typeof Ionicons.glyphMap;
  label: string;
  nilai: string;
  warna: string;
  latar: string;
};

const daftarInfo: Info[] = [
  {
    ikon: "leaf-outline",
    label: "Nama Aplikasi",
    nilai: "BinLog",
    warna: tema.hijau,
    latar: tema.hijauMuda,
  },
  {
    ikon: "document-text-outline",
    label: "Kepanjangan",
    nilai: "Pencatatan Iuran Sampah",
    warna: tema.biru,
    latar: tema.biruMuda,
  },
  {
    ikon: "location-outline",
    label: "Wilayah Pengelolaan",
    nilai: "Desa Wonosegoro, Kecamatan Bandar, Kabupaten Batang",
    warna: tema.merah,
    latar: tema.merahMuda,
  },
  {
    ikon: "code-slash-outline",
    label: "Versi Aplikasi",
    nilai: "1.0.0",
    warna: tema.ungu,
    latar: tema.ungu + "1F",
  },
];

export default function PengaturanScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("Petugas Pengelola Sampah");
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [mengunggah, setMengunggah] = useState(false);
  const [fotoGagal, setFotoGagal] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email);
      setFotoUrl(data.user?.user_metadata?.avatar_url ?? null);
    });
  }, []);

  const gantiFoto = async () => {
    setMengunggah(true);
    try {
      const url = await pilihDanUnggahAvatar();
      if (url) {
        setFotoGagal(false);
        setFotoUrl(url);
      }
    } catch (error) {
      peringatan(
        "Gagal Mengunggah Foto",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setMengunggah(false);
    }
  };

  const keluar = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      peringatan("Gagal Keluar", error.message);
      return;
    }
    router.replace("/");
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Apakah kamu yakin ingin keluar dari BinLog?")) {
        keluar();
      }
      return;
    }

    Alert.alert(
      "Keluar dari Aplikasi",
      "Apakah kamu yakin ingin keluar dari BinLog?",
      [
        { text: "Batal", style: "cancel" },
        { text: "Keluar", style: "destructive", onPress: keluar },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View style={styles.circleBesar} />
        <View style={styles.circleKecil} />

        <TouchableOpacity
          style={styles.avatarWrap}
          activeOpacity={0.8}
          onPress={gantiFoto}
          disabled={mengunggah}
        >
          {fotoUrl && !fotoGagal ? (
            <Image
              source={{ uri: fotoUrl }}
              style={styles.avatarImage}
              onError={() => setFotoGagal(true)}
            />
          ) : (
            <View style={styles.avatar}>
              <Ionicons name="person" size={44} color={tema.hijau} />
            </View>
          )}

          <View style={styles.cameraBadge}>
            {mengunggah ? (
              <ActivityIndicator size="small" color={tema.putih} />
            ) : (
              <Ionicons name="camera" size={14} color={tema.putih} />
            )}
          </View>
        </TouchableOpacity>

        <Text style={styles.profileName}>Petugas BinLog</Text>
        <Text style={styles.profileEmail}>{email}</Text>
        <Text style={styles.profileHint}></Text>
      </View>

      <View style={styles.infoCard}>
        <Text
          style={[
            styles.sectionTitle,
            {
              marginTop: 0,
              marginHorizontal: 0,
              paddingHorizontal: 16,
              paddingTop: 16,
              paddingBottom: 8,
              borderLeftWidth: 0,
            },
          ]}
        >
          Informasi Aplikasi
        </Text>
        <View style={styles.divider} />

        {daftarInfo.map((item, i) => (
          <View key={item.label}>
            {i > 0 && <View style={styles.divider} />}
            <View style={styles.infoItem}>
              <View style={[styles.infoIcon, { backgroundColor: item.latar }]}>
                <Ionicons name={item.ikon} size={21} color={item.warna} />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.nilai}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={21} color="#DC2626" />
        <Text style={styles.logoutText}>Keluar dari Aplikasi</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>BinLog © 2026</Text>
    </ScrollView>
  );
}