import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { styles } from "../../components/hari-ini/gaya-hari-ini";
import { tema, warnaStatus } from "../../constants/tema-binlog";
import { peringatan } from "../../lib/format";
import { inisial, uraiRtRw } from "../../lib/rt-rw";
import { supabase } from "../../lib/supabase";

type Rumah = {
  id: string;
  nama: string;
  rt: string;
  tarif: number;
  dibayar: number; // total bayar bulan ini
  dibayarMinggu: number; // total bayar minggu ini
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

// Rentang minggu berjalan, Senin sampai Minggu
const rentangMinggu = () => {
  const d = new Date();
  const hari = d.getDay() === 0 ? 7 : d.getDay();
  const senin = new Date(d);
  senin.setDate(d.getDate() - (hari - 1));
  const minggu = new Date(senin);
  minggu.setDate(senin.getDate() + 6);
  return { awal: isoLokal(senin), akhir: isoLokal(minggu) };
};

const rupiah = (angka: number) => "Rp" + angka.toLocaleString("id-ID");

// Urut per RW dulu, di dalamnya RT 01 sampai terakhir: RW 01 (RT 01-05), lalu RW 02, dst.
// Yang RT/RW-nya tak terbaca ada di paling bawah.
const angkaRt = (n: string) => (n === "-" ? 999 : Number(n));

const urutRtRw = (a: Rumah, b: Rumah) => {
  const x = uraiRtRw(a.rt);
  const y = uraiRtRw(b.rt);

  return (
    angkaRt(x.rwNo) - angkaRt(y.rwNo) ||
    angkaRt(x.rtNo) - angkaRt(y.rtNo) ||
    a.nama.localeCompare(b.nama)
  );
};

const JUMLAH_AWAL = 5; // rumah yang tampil di awal, tiap "Tampilkan lagi" nambah segini

const gayaLagi = StyleSheet.create({
  tombol: {
    borderWidth: 1,
    borderColor: tema.hijau,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  teks: {
    color: tema.hijau,
    fontWeight: "bold",
    fontSize: 12,
  },
  bagian: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 10,
    gap: 8,
  },
  titik: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  bagianTeks: {
    flex: 1,
    fontSize: 13,
    fontWeight: "bold",
    color: tema.teks,
  },
  hitung: {
    minWidth: 30,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignItems: "center",
  },
  hitungTeks: {
    fontSize: 12,
    fontWeight: "bold",
  },
  // Kolom cari di atas daftar pengangkutan
  cari: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 13,
    color: tema.teks,
    marginBottom: 4,
  },
});

// Judul kecil untuk tiap kelompok (Belum / Sudah diangkut), warnanya mengikuti status
function BagianJudul({
  label,
  jumlah,
  warna,
}: {
  label: string;
  jumlah: number;
  warna: { utama: string; latar: string };
}) {
  return (
    <View style={gayaLagi.bagian}>
      <View style={[gayaLagi.titik, { backgroundColor: warna.utama }]} />
      <Text style={gayaLagi.bagianTeks}>{label}</Text>
      <View style={[gayaLagi.hitung, { backgroundColor: warna.latar }]}>
        <Text style={[gayaLagi.hitungTeks, { color: warna.utama }]}>
          {jumlah}
        </Text>
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const [daftarRumah, setDaftarRumah] = useState<Rumah[]>([]);
  const [pencarian, setPencarian] = useState("");
  const [jumlahBelum, setJumlahBelum] = useState(JUMLAH_AWAL);
  const [jumlahSudah, setJumlahSudah] = useState(JUMLAH_AWAL);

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

    const { awal, akhir } = rentangMinggu();
    const bayarMingguMap = new Map<string, number>();
    (bayarRes.data ?? []).forEach((b) => {
      const tgl = String(b.paid_on).slice(0, 10);
      if (tgl >= awal && tgl <= akhir) {
        bayarMingguMap.set(
          b.household_id,
          (bayarMingguMap.get(b.household_id) ?? 0) + b.amount_idr,
        );
      }
    });

    setDaftarRumah(
      (rumahRes.data ?? []).map((item) => {
        const pickup = pickupMap.get(item.id);
        return {
          id: item.id,
          nama: item.head_name,
          rt: item.rt,
          tarif: item.weekly_fee_idr ?? 3000,
          dibayar: bayarMap.get(item.id) ?? 0,
          dibayarMinggu: bayarMingguMap.get(item.id) ?? 0,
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

  // Per minggu: rumah dianggap sudah bayar kalau minggu ini sudah membayar iuran mingguan
  const sudahBayarMinggu = daftarRumah.filter(
    (rumah) => rumah.dibayarMinggu >= rumah.tarif,
  ).length;
  const belumBayarMinggu = totalRumah - sudahBayarMinggu;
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
      nilai: String(sudahBayarMinggu),
      info: "Bayar minggu ini",
      ikon: "✓",
      warna: tema.hijau,
      latar: tema.hijauMuda,
    },
    {
      label: "Belum Bayar",
      nilai: String(belumBayarMinggu),
      info: "Belum bayar minggu ini",
      ikon: "!",
      warna: tema.merah,
      latar: tema.merahMuda,
    },
    {
      label: "Total Bulan Ini",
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

    // Setelah ditandai "sudah", langsung ke detail rumah untuk catat pembayaran
    if (statusBaru === "sudah") {
      router.navigate({ pathname: "/rumah", params: { rumahId: rumah.id } });
    }
  };

  // Pencarian berdasarkan nama kepala keluarga atau RT/RW
  const kata = pencarian.trim().toLowerCase();
  const cocok = (rumah: Rumah) =>
    `${rumah.nama} ${rumah.rt}`.toLowerCase().includes(kata);

  // Dipisah: yang belum diangkut di atas, yang sudah di bawah, masing-masing urut per lingkup
  const belumDiangkut = daftarRumah
    .filter((rumah) => !rumah.sudahDiangkut && cocok(rumah))
    .sort(urutRtRw);
  const sudahDiangkutList = daftarRumah
    .filter((rumah) => rumah.sudahDiangkut && cocok(rumah))
    .sort(urutRtRw);

  const renderRumah = (rumah: Rumah) => {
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
                {rtNo !== "-" && (
                  <View style={[styles.tag, styles.tagRt]}>
                    <Text style={[styles.tagText, { color: tema.tosca }]}>
                      RT {rtNo}
                    </Text>
                  </View>
                )}
                {rwNo !== "-" && (
                  <View style={[styles.tag, styles.tagRw]}>
                    <Text style={[styles.tagText, { color: tema.ungu }]}>
                      RW {rwNo}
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

          <View
            style={{
              height: 1,
              backgroundColor: "rgba(255,255,255,0.25)",
              marginTop: 12,
              marginBottom: 10,
            }}
          />
          <Text style={styles.scheduleLabel}>IURAN SAMPAH</Text>
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 20,
              fontWeight: "bold",
              marginTop: 2,
            }}
          >
            Rp3.000 / minggu
          </Text>
          <Text style={styles.scheduleInfo}>
            Rp12.000 untuk setiap 4 minggu per rumah.
          </Text>
        </View>

        <View style={styles.scheduleIconBox}>
          <Text style={styles.scheduleIcon}>🗓️</Text>
        </View>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Progres Pengangkutan</Text>
          <View
            style={[styles.progressPill, { backgroundColor: latarProgres }]}
          >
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
        </View>

        <TextInput
          style={gayaLagi.cari}
          placeholder="Cari nama kepala keluarga atau RT..."
          placeholderTextColor={tema.placeholder}
          value={pencarian}
          onChangeText={(teks) => {
            setPencarian(teks);
            setJumlahBelum(JUMLAH_AWAL);
            setJumlahSudah(JUMLAH_AWAL);
          }}
        />

        {daftarRumah.length === 0 && (
          <Text style={styles.emptyText}>Belum ada data rumah.</Text>
        )}

        {daftarRumah.length > 0 &&
          kata !== "" &&
          belumDiangkut.length === 0 &&
          sudahDiangkutList.length === 0 && (
            <Text style={styles.emptyText}>Rumah tidak ditemukan.</Text>
          )}

        {daftarRumah.length > 0 &&
          !(
            kata !== "" &&
            belumDiangkut.length === 0 &&
            sudahDiangkutList.length === 0
          ) && (
            <>
              <BagianJudul
                label="Belum diangkut"
                jumlah={belumDiangkut.length}
                warna={warnaStatus.sebagian}
              />

              {belumDiangkut.length === 0 ? (
                <Text style={styles.emptyText}>
                  {kata !== ""
                    ? "Tidak ada hasil di bagian ini."
                    : "Semua rumah sudah diangkut. 🎉"}
                </Text>
              ) : (
                belumDiangkut.slice(0, jumlahBelum).map(renderRumah)
              )}

              {belumDiangkut.length > jumlahBelum && (
                <Pressable
                  style={gayaLagi.tombol}
                  onPress={() => setJumlahBelum(jumlahBelum + JUMLAH_AWAL)}
                >
                  <Text style={gayaLagi.teks}>
                    Tampilkan lagi ({belumDiangkut.length - jumlahBelum} rumah
                    tersisa)
                  </Text>
                </Pressable>
              )}

              {sudahDiangkutList.length > 0 && (
                <>
                  <BagianJudul
                    label="Sudah diangkut"
                    jumlah={sudahDiangkutList.length}
                    warna={warnaStatus.lunas}
                  />
                  {sudahDiangkutList.slice(0, jumlahSudah).map(renderRumah)}

                  {sudahDiangkutList.length > jumlahSudah && (
                    <Pressable
                      style={gayaLagi.tombol}
                      onPress={() =>
                        setJumlahSudah(jumlahSudah + JUMLAH_AWAL)
                      }
                    >
                      <Text style={gayaLagi.teks}>
                        Tampilkan lagi ({sudahDiangkutList.length - jumlahSudah}{" "}
                        rumah tersisa)
                      </Text>
                    </Pressable>
                  )}
                </>
              )}
            </>
          )}
      </View>

      <Text style={styles.footer}>BinLog — Pencatatan Iuran Sampah</Text>
    </ScrollView>
  );
}