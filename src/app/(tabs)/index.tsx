import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { styles } from "../../components/hari-ini/gaya-hari-ini";
import { tema, warnaStatus } from "../../constants/tema-binlog";
import { inisial, uraiRtRw } from "../../lib/rt-rw";
import { supabase } from "../../lib/supabase";

type Rumah = {
  id: string;
  nama: string;
  rt: string;
  tarif: number;
  dibayar: number;
  pickupId: string | null;
  sudahDiangkut: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

const isoLokal = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const bulanIni = () => isoLokal(new Date()).slice(0, 7);

// Tanggal hari Rabu pada minggu berjalan (minggu dimulai hari Senin)
const tanggalRabuMingguIni = () => {
  const d = new Date();
  const hari = d.getDay() === 0 ? 7 : d.getDay();
  d.setDate(d.getDate() + (3 - hari));
  return isoLokal(d);
};

const rupiah = (angka: number) => "Rp" + angka.toLocaleString("id-ID");

const peringatan = (judul: string, pesan: string) => {
  if (Platform.OS === "web") {
    window.alert(`${judul}\n\n${pesan}`);
  } else {
    Alert.alert(judul, pesan);
  }
};

export default function DashboardScreen() {
  const [daftarRumah, setDaftarRumah] = useState<Rumah[]>([]);

  const ambilData = useCallback(async () => {
    const rabu = tanggalRabuMingguIni();
    const bulan = bulanIni();

    const [rumahRes, pickupRes, bayarRes] = await Promise.all([
      supabase
        .from("households")
        .select("id, head_name, rt, weekly_fee_idr")
        .eq("active", true)
        .order("created_at", { ascending: true }),
      supabase
        .from("pickups")
        .select("id, household_id, status")
        .eq("picked_on", rabu),
      supabase.from("payments").select("household_id, paid_on, amount_idr"),
    ]);

    const error = rumahRes.error || pickupRes.error || bayarRes.error;
    if (error) {
      peringatan("Gagal Mengambil Data", error.message);
      return;
    }

    const pickupMap = new Map<string, { id: string; status: string }>();
    (pickupRes.data ?? []).forEach((p) =>
      pickupMap.set(p.household_id, { id: p.id, status: p.status }),
    );

    const bayarMap = new Map<string, number>();
    (bayarRes.data ?? [])
      .filter((b) => String(b.paid_on).startsWith(bulan))
      .forEach((b) =>
        bayarMap.set(
          b.household_id,
          (bayarMap.get(b.household_id) ?? 0) + b.amount_idr,
        ),
      );

    setDaftarRumah(
      (rumahRes.data ?? []).map((item) => {
        const pickup = pickupMap.get(item.id);
        return {
          id: item.id,
          nama: item.head_name,
          rt: item.rt,
          tarif: item.weekly_fee_idr ?? 3000,
          dibayar: bayarMap.get(item.id) ?? 0,
          pickupId: pickup?.id ?? null,
          sudahDiangkut: pickup?.status === "sudah",
        };
      }),
    );
  }, []);

  // Ambil ulang data setiap kali tab Hari Ini dibuka
  useFocusEffect(
    useCallback(() => {
      ambilData();
    }, [ambilData]),
  );

  const totalRumah = daftarRumah.length;
  const sudahDiangkut = daftarRumah.filter(
    (rumah) => rumah.sudahDiangkut,
  ).length;

  const rumahLunas = daftarRumah.filter(
    (rumah) => rumah.dibayar >= rumah.tarif * 4,
  ).length;
  const rumahBelumLunas = totalRumah - rumahLunas;
  const totalPembayaran = daftarRumah.reduce(
    (total, rumah) => total + rumah.dibayar,
    0,
  );

  const persen =
    totalRumah > 0 ? Math.round((sudahDiangkut / totalRumah) * 100) : 0;

  // Di bawah 50% berwarna kuning, 50% ke atas berwarna hijau
  const warnaProgres = persen >= 50 ? tema.hijau : tema.kuningTerang;
  const latarProgres = persen >= 50 ? tema.hijauMuda : tema.kuningMuda;

  const kartuStatistik = [
    {
      label: "Total Rumah",
      nilai: String(totalRumah),
      info: "Rumah terdaftar",
      ikon: "⌂",
      warna: tema.biru,
      latar: tema.biruMuda,
    },
    {
      label: "Sudah Bayar",
      nilai: String(rumahLunas),
      info: "Rumah lunas",
      ikon: "✓",
      warna: tema.hijau,
      latar: tema.hijauMuda,
    },
    {
      label: "Belum Lunas",
      nilai: String(rumahBelumLunas),
      info: "Rumah menunggak",
      ikon: "!",
      warna: tema.merah,
      latar: tema.merahMuda,
    },
    {
      label: "Total Pembayaran",
      nilai: rupiah(totalPembayaran),
      info: "Pembayaran tercatat",
      ikon: "Rp",
      warna: tema.kuning,
      latar: tema.kuningMuda,
    },
  ];

  const ubahStatusAngkut = async (rumah: Rumah) => {
    const statusBaru = rumah.sudahDiangkut ? "belum" : "sudah";

    if (rumah.pickupId) {
      const { error } = await supabase
        .from("pickups")
        .update({ status: statusBaru })
        .eq("id", rumah.pickupId);

      if (error) {
        peringatan("Gagal Menyimpan", error.message);
        return;
      }
    } else {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;

      if (!uid) {
        peringatan("Sesi berakhir", "Silakan masuk kembali.");
        return;
      }

      const { error } = await supabase.from("pickups").insert({
        owner_id: uid,
        household_id: rumah.id,
        picked_on: tanggalRabuMingguIni(),
        status: statusBaru,
      });

      if (error) {
        peringatan("Gagal Menyimpan", error.message);
        return;
      }
    }

    await ambilData();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.welcome}>
        <Text style={styles.greeting}>Selamat Datang, Petugas!</Text>
        <Text style={styles.description}>
          Pantau pengangkutan dan pembayaran iuran sampah.
        </Text>
      </View>

      <View style={styles.schedule}>
        <View style={styles.scheduleCircleBesar} />
        <View style={styles.scheduleCircleKecil} />

        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.scheduleLabel}>JADWAL PENGANGKUTAN</Text>
          <Text style={styles.scheduleDay}>Hari Rabu</Text>
          <Text style={styles.scheduleInfo}>
            Jadwal rutin pengangkutan sampah warga.
          </Text>
        </View>

        <View style={styles.scheduleIconBox}>
          <Text style={styles.scheduleIcon}>🗓️</Text>
        </View>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Progres Pengangkutan</Text>
          <View style={[styles.progressPill, { backgroundColor: latarProgres }]}>
            <Text style={[styles.progressNumber, { color: warnaProgres }]}>
              {sudahDiangkut}/{totalRumah}
            </Text>
          </View>
        </View>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${persen}%`, backgroundColor: warnaProgres },
            ]}
          />
        </View>

        <Text style={styles.progressInfo}>
          {sudahDiangkut} dari {totalRumah} rumah sudah diangkut ({persen}%).
        </Text>
      </View>

      <View style={styles.grid}>
        {kartuStatistik.map((item) => (
          <View
            key={item.label}
            style={[styles.card, { backgroundColor: item.latar }]}
          >
            <View style={[styles.cardIcon, { backgroundColor: item.warna }]}>
              <Text style={styles.cardIconText}>{item.ikon}</Text>
            </View>
            <Text style={styles.cardLabel}>{item.label}</Text>
            <Text style={[styles.cardNumber, { color: item.warna }]}>
              {item.nilai}
            </Text>
            <Text style={styles.cardInfo}>{item.info}</Text>
          </View>
        ))}
      </View>

      <View style={styles.houseSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daftar Pengangkutan</Text>
          <View style={styles.countPill}>
            <Text style={styles.houseCount}>{totalRumah} Rumah</Text>
          </View>
        </View>

        {daftarRumah.length === 0 && (
          <Text style={styles.emptyText}>Belum ada data rumah.</Text>
        )}

        {daftarRumah.map((rumah) => {
          const { rtNo, rwNo } = uraiRtRw(rumah.rt);
          const terbaca = rtNo !== "-" || rwNo !== "-";
          const warna = rumah.sudahDiangkut
            ? warnaStatus.lunas
            : warnaStatus.sebagian;

          return (
            <View
              key={rumah.id}
              style={[styles.houseCard, { borderLeftColor: warna.utama }]}
            >
              <View style={[styles.avatar, { backgroundColor: warna.latar }]}>
                <Text style={[styles.avatarText, { color: warna.utama }]}>
                  {inisial(rumah.nama)}
                </Text>
              </View>

              <View style={styles.houseInfo}>
                <Text style={styles.houseName} numberOfLines={1}>
                  {rumah.nama}
                </Text>

                <View style={styles.tagRow}>
                  {terbaca ? (
                    <>
                      {rwNo !== "-" && (
                        <View style={[styles.tag, styles.tagRw]}>
                          <Text style={[styles.tagText, { color: tema.ungu }]}>
                            RW {rwNo}
                          </Text>
                        </View>
                      )}
                      {rtNo !== "-" && (
                        <View style={[styles.tag, styles.tagRt]}>
                          <Text style={[styles.tagText, { color: tema.tosca }]}>
                            RT {rtNo}
                          </Text>
                        </View>
                      )}
                    </>
                  ) : (
                    <View style={[styles.tag, styles.tagRt]}>
                      <Text style={[styles.tagText, { color: tema.tosca }]}>
                        {rumah.rt}
                      </Text>
                    </View>
                  )}
                </View>

                <View
                  style={[styles.statusBadge, { backgroundColor: warna.latar }]}
                >
                  <Text style={[styles.statusText, { color: warna.utama }]}>
                    {rumah.sudahDiangkut ? "✓ Sudah diangkut" : "Belum diangkut"}
                  </Text>
                </View>
              </View>

              <Pressable
                style={[
                  styles.actionButton,
                  rumah.sudahDiangkut && styles.actionButtonDone,
                ]}
                onPress={() => ubahStatusAngkut(rumah)}
              >
                <Text
                  style={[
                    styles.actionButtonText,
                    rumah.sudahDiangkut && styles.actionButtonTextDone,
                  ]}
                >
                  {rumah.sudahDiangkut ? "Batalkan" : "Tandai"}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.feeCard}>
        <Text style={styles.feeTitle}>Informasi Iuran Sampah</Text>
        <Text style={styles.feeAmount}>Rp3.000 / minggu</Text>
        <Text style={styles.feeInfo}>
          Rp12.000 untuk setiap 4 minggu per rumah.
        </Text>
      </View>

      <Text style={styles.footer}>BinLog — Pencatatan Iuran Sampah</Text>
    </ScrollView>
  );
}