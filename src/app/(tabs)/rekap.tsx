import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { styles } from "../../components/rekap/gaya-rekap";
import { tema, warnaStatus } from "../../constants/tema-binlog";
import { peringatan } from "../../lib/format";
import { bagikanPdf, bangunHtml } from "../../lib/laporan-pdf";
import { supabase } from "../../lib/supabase";

type Rumah = {
  id: string;
  nama: string;
  rt: string;
  rtNo: string;
  rwNo: string;
  tagihan: number;
  dibayar: number;
};

type Transaksi = {
  id: string;
  rumahId: string;
  nama: string;
  tanggal: string;
  nominal: number;
};

type Status = "lunas" | "sebagian" | "belum";
type TabStatus = "semua" | Status;

const JUMLAH_AWAL = 5; // rumah yang tampil di awal, tiap "Tampilkan lagi" nambah segini

// Gaya khusus tampilan Rekap yang baru (gaya lama di gaya-rekap tetap dipakai
// untuk kartu rumah, kolom cari, dan chip)
const baru = StyleSheet.create({
  kartu: {
    backgroundColor: tema.hijau,
    borderRadius: 24,
    padding: 20,
    marginBottom: 14,
    overflow: "hidden",
  },
  lingkaranBesar: {
    position: "absolute",
    top: -55,
    right: -45,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  lingkaranKecil: {
    position: "absolute",
    bottom: -40,
    right: 70,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255,255,255,0.09)",
  },
  kartuLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  kartuNilai: {
    color: tema.putih,
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 2,
  },
  kartuDesk: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  barBaris: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
  },
  barLatar: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  barIsi: {
    height: 10,
    borderRadius: 5,
  },
  barPersen: {
    color: tema.putih,
    fontSize: 13,
    fontWeight: "bold",
    minWidth: 36,
    textAlign: "right",
  },
  duaKolom: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  kotak: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  kotakLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
  },
  kotakNilai: {
    color: tema.putih,
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 2,
  },
  judulBaris: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  riwayatJudul: {
    color: tema.hijau,
    fontWeight: "bold",
    fontSize: 12,
    marginTop: 12,
    marginBottom: 2,
  },
  tombolBaris: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  tombol: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: tema.hijau,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: tema.putih,
  },
  tombolTeks: {
    color: tema.hijau,
    fontWeight: "bold",
    fontSize: 13,
  },
  tombolLagi: {
    borderWidth: 1,
    borderColor: tema.hijau,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  tombolLagiTeks: {
    color: tema.hijau,
    fontWeight: "bold",
    fontSize: 12,
  },
});

const labelStatus: Record<Status, string> = {
  lunas: "LUNAS",
  sebagian: "SEBAGIAN",
  belum: "BELUM BAYAR",
};

const daftarTab: { kunci: TabStatus; label: string; warna: string }[] = [
  { kunci: "semua", label: "Semua", warna: tema.biru },
  { kunci: "belum", label: "Belum Bayar", warna: warnaStatus.belum.utama },
  { kunci: "sebagian", label: "Sebagian", warna: warnaStatus.sebagian.utama },
  { kunci: "lunas", label: "Lunas", warna: warnaStatus.lunas.utama },
];

const rupiah = (angka: number) => "Rp" + angka.toLocaleString("id-ID");

const pad = (n: number) => String(n).padStart(2, "0");

const formatTanggal = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

// Huruf pertama nama (tanpa awalan Pak/Bapak/Bu/Ibu) untuk lingkaran avatar
const inisial = (nama: string) =>
  (
    nama.replace(/^(pak|bapak|bu|ibu|mie)\s+/i, "").trim()[0] ?? "?"
  ).toUpperCase();

// Mengambil nomor RT dan RW dari teks seperti "RT 05 / RW 01" atau "RT 01/RW 02"
const uraiRtRw = (teks: string) => {
  const rt = teks.match(/RT\s*0*(\d+)/i)?.[1];
  const rw = teks.match(/RW\s*0*(\d+)/i)?.[1];

  return {
    rtNo: rt ? pad(Number(rt)) : "-",
    rwNo: rw ? pad(Number(rw)) : "-",
  };
};

const statusRumah = (rumah: Rumah): Status => {
  if (rumah.dibayar >= rumah.tagihan) return "lunas";
  if (rumah.dibayar > 0) return "sebagian";
  return "belum";
};

// Yang belum lunas di atas, yang sudah lunas di bawah
const urutan: Record<Status, number> = { belum: 0, sebagian: 1, lunas: 2 };

const urutkan = (a: Rumah, b: Rumah) =>
  urutan[statusRumah(a)] - urutan[statusRumah(b)] ||
  a.rwNo.localeCompare(b.rwNo) ||
  a.rtNo.localeCompare(b.rtNo) ||
  a.nama.localeCompare(b.nama);

function Chip({
  label,
  aktif,
  onPress,
  warna = tema.hijau,
}: {
  label: string;
  aktif: boolean;
  onPress: () => void;
  warna?: string;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        { borderColor: warna },
        aktif && { backgroundColor: warna },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipText, { color: aktif ? tema.putih : warna }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function RekapScreen() {
  const [pencarian, setPencarian] = useState("");
  const [daftarRumah, setDaftarRumah] = useState<Rumah[]>([]);
  const [transaksi, setTransaksi] = useState<Transaksi[]>([]);

  const [tab, setTab] = useState<TabStatus>("semua");
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_AWAL);
  const [terbuka, setTerbuka] = useState<string | null>(null);

  // Periode rekap = bulan berjalan
  const sekarang = new Date();
  const periode = sekarang.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const ambilData = useCallback(async () => {
    const hariIni = new Date();
    const tahun = hariIni.getFullYear();
    const bulan = hariIni.getMonth() + 1;

    const awal = `${tahun}-${pad(bulan)}-01`;
    const tahunBerikut = bulan === 12 ? tahun + 1 : tahun;
    const bulanBerikut = bulan === 12 ? 1 : bulan + 1;
    const akhir = `${tahunBerikut}-${pad(bulanBerikut)}-01`;

    const [rumahRes, bayarRes] = await Promise.all([
      supabase
        .from("households")
        .select("id, head_name, rt, weekly_fee_idr, active")
        .order("created_at", { ascending: true }),
      supabase
        .from("payments")
        .select("id, household_id, paid_on, amount_idr")
        .gte("paid_on", awal)
        .lt("paid_on", akhir)
        .order("paid_on", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

    const error = rumahRes.error || bayarRes.error;
    if (error) {
      peringatan("Gagal Mengambil Data", error.message);
      return;
    }

    const semuaRumah = rumahRes.data ?? [];
    const pembayaran = bayarRes.data ?? [];

    const namaMap = new Map<string, string>();
    semuaRumah.forEach((r) => namaMap.set(r.id, r.head_name));

    const rumahAktif = semuaRumah.filter((r) => r.active);

    const bayarMap = new Map<string, number>();
    pembayaran.forEach((b) =>
      bayarMap.set(
        b.household_id,
        (bayarMap.get(b.household_id) ?? 0) + b.amount_idr,
      ),
    );

    setDaftarRumah(
      rumahAktif.map((r) => ({
        id: r.id,
        nama: r.head_name,
        rt: r.rt,
        ...uraiRtRw(r.rt),
        tagihan: (r.weekly_fee_idr ?? 3000) * 4,
        dibayar: bayarMap.get(r.id) ?? 0,
      })),
    );

    // Dipakai untuk riwayat per rumah (di kartu yang dibuka) dan PDF bulanan
    setTransaksi(
      pembayaran.map((b) => ({
        id: b.id,
        rumahId: b.household_id,
        nama: namaMap.get(b.household_id) ?? "Rumah dihapus",
        tanggal: formatTanggal(b.paid_on),
        nominal: b.amount_idr,
      })),
    );
  }, []);

  // Ambil ulang data setiap kali tab Rekap dibuka
  useFocusEffect(
    useCallback(() => {
      ambilData();
    }, [ambilData]),
  );

  const totalTagihan = daftarRumah.reduce(
    (total, rumah) => total + rumah.tagihan,
    0,
  );

  const totalPembayaran = daftarRumah.reduce(
    (total, rumah) => total + rumah.dibayar,
    0,
  );

  const totalTunggakan = Math.max(0, totalTagihan - totalPembayaran);

  const persen =
    totalTagihan > 0
      ? Math.min(100, Math.round((totalPembayaran / totalTagihan) * 100))
      : 0;

  // Bar ada di atas kartu hijau: di bawah 50% kuning, 50% ke atas putih
  const warnaProgres = persen >= 50 ? tema.putih : tema.kuningTerang;

  const jumlahStatus: Record<Status, number> = {
    lunas: daftarRumah.filter((r) => statusRumah(r) === "lunas").length,
    sebagian: daftarRumah.filter((r) => statusRumah(r) === "sebagian").length,
    belum: daftarRumah.filter((r) => statusRumah(r) === "belum").length,
  };

  const kata = pencarian.toLowerCase();

  // Hasil pencarian (belum disaring status, dipakai untuk angka di tab)
  const dasar = daftarRumah.filter((rumah) =>
    `${rumah.nama} ${rumah.rt}`.toLowerCase().includes(kata),
  );

  const hitung = (status: Status) =>
    dasar.filter((rumah) => statusRumah(rumah) === status).length;

  const jumlahPerTab: Record<TabStatus, number> = {
    semua: dasar.length,
    belum: hitung("belum"),
    sebagian: hitung("sebagian"),
    lunas: hitung("lunas"),
  };

  const daftarTersaring = dasar
    .filter((rumah) => tab === "semua" || statusRumah(rumah) === tab)
    .sort(urutkan);

  const rumahTampil = daftarTersaring.slice(0, jumlahTampil);
  const sisaTersembunyi = daftarTersaring.length - rumahTampil.length;

  // ---------- Ekspor laporan (PDF) ----------
  const [membagikan, setMembagikan] = useState(false);

  const tampilkanError = (e: unknown) =>
    peringatan("Gagal Membuat PDF", e instanceof Error ? e.message : String(e));

  const pdfBulanan = async () => {
    setMembagikan(true);

    const belumLunas = daftarRumah
      .filter((r) => statusRumah(r) !== "lunas")
      .sort(urutkan);

    const html = bangunHtml(
      "Laporan Iuran Sampah Bulanan",
      `Periode ${periode}`,
      [
        ["Jumlah rumah", String(daftarRumah.length)],
        ["Total tagihan", rupiah(totalTagihan)],
        ["Total pembayaran", `${rupiah(totalPembayaran)} (${persen}%)`],
        ["Total tunggakan", rupiah(totalTunggakan)],
        ["Lunas", String(jumlahStatus.lunas)],
        ["Sebagian", String(jumlahStatus.sebagian)],
        ["Belum bayar", String(jumlahStatus.belum)],
      ],
      [
        {
          judul: `Rumah Belum Lunas (${belumLunas.length})`,
          kolom: ["No", "Nama", "RT/RW", "Status", "Sisa"],
          baris: belumLunas.map((r, i) => [
            String(i + 1),
            r.nama,
            r.rt,
            labelStatus[statusRumah(r)],
            rupiah(Math.max(0, r.tagihan - r.dibayar)),
          ]),
        },
        {
          judul: `Riwayat Pembayaran (${transaksi.length})`,
          kolom: ["No", "Nama", "Tanggal", "Nominal"],
          baris: transaksi.map((t, i) => [
            String(i + 1),
            t.nama,
            t.tanggal,
            rupiah(t.nominal),
          ]),
        },
      ],
    );

    await bagikanPdf(html, `Laporan Bulanan ${periode}`).catch(tampilkanError);
    setMembagikan(false);
  };

  const pdfMingguan = async () => {
    setMembagikan(true);

    const iso = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const pendek = (d: Date) =>
      d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });

    // Minggu berjalan: Senin sampai Minggu, pengangkutan hari Rabu
    const hari = new Date();
    const hariKe = hari.getDay() === 0 ? 7 : hari.getDay();
    const geser = (n: number) =>
      new Date(
        hari.getFullYear(),
        hari.getMonth(),
        hari.getDate() - (hariKe - 1) + n,
      );

    const senin = geser(0);
    const rabu = geser(2);
    const minggu = geser(6);
    const seninDepan = geser(7);

    const [bayarRes, angkutRes] = await Promise.all([
      supabase
        .from("payments")
        .select("id, household_id, paid_on, amount_idr")
        .gte("paid_on", iso(senin))
        .lt("paid_on", iso(seninDepan))
        .order("paid_on", { ascending: false }),
      supabase
        .from("pickups")
        .select("household_id, status")
        .eq("picked_on", iso(rabu)),
    ]);

    const error = bayarRes.error || angkutRes.error;
    if (error) {
      setMembagikan(false);
      peringatan("Gagal Mengambil Data", error.message);
      return;
    }

    const namaAktif = new Map(daftarRumah.map((r) => [r.id, r.nama]));

    const bayarMinggu = (bayarRes.data ?? []).filter((b) =>
      namaAktif.has(b.household_id),
    );
    const masuk = bayarMinggu.reduce((total, b) => total + b.amount_idr, 0);

    const sudahDiangkut = new Set(
      (angkutRes.data ?? [])
        .filter((p) => p.status === "sudah" && namaAktif.has(p.household_id))
        .map((p) => p.household_id),
    );

    const belumDiangkut = daftarRumah
      .filter((r) => !sudahDiangkut.has(r.id))
      .sort(urutkan);

    const persenAngkut =
      daftarRumah.length > 0
        ? Math.round((sudahDiangkut.size / daftarRumah.length) * 100)
        : 0;

    const html = bangunHtml(
      "Laporan Iuran Sampah Mingguan",
      `${pendek(senin)} – ${pendek(minggu)} ${minggu.getFullYear()}`,
      [
        ["Jumlah rumah", String(daftarRumah.length)],
        [
          `Diangkut (Rabu, ${pendek(rabu)})`,
          `${sudahDiangkut.size}/${daftarRumah.length} rumah (${persenAngkut}%)`,
        ],
        ["Pembayaran masuk minggu ini", rupiah(masuk)],
        ["Jumlah transaksi", String(bayarMinggu.length)],
      ],
      [
        {
          judul: `Rumah Belum Diangkut (${belumDiangkut.length})`,
          kolom: ["No", "Nama", "RT/RW"],
          baris: belumDiangkut.map((r, i) => [String(i + 1), r.nama, r.rt]),
        },
        {
          judul: `Pembayaran Minggu Ini (${bayarMinggu.length})`,
          kolom: ["No", "Nama", "Tanggal", "Nominal"],
          baris: bayarMinggu.map((b, i) => [
            String(i + 1),
            namaAktif.get(b.household_id) ?? "-",
            formatTanggal(b.paid_on),
            rupiah(b.amount_idr),
          ]),
        },
      ],
    );

    await bagikanPdf(
      html,
      `Laporan Mingguan ${pendek(senin)} - ${pendek(minggu)}`,
    ).catch(tampilkanError);
    setMembagikan(false);
  };

  const resetTampil = () => {
    setJumlahTampil(JUMLAH_AWAL);
    setTerbuka(null);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={baru.judulBaris}>
          <View style={styles.periodIconBox}>
            <Text style={styles.periodIcon}>🗓️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>Rekap {periode}</Text>
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        {/* Satu kartu ringkasan: tagihan, progres, terbayar, tunggakan */}
        <View style={baru.kartu}>
          <View style={baru.lingkaranBesar} />
          <View style={baru.lingkaranKecil} />

          <Text style={baru.kartuLabel}>Total Tagihan</Text>
          <Text style={baru.kartuNilai}>{rupiah(totalTagihan)}</Text>
          <Text style={baru.kartuDesk}>
            {daftarRumah.length} rumah × Rp12.000
          </Text>

          <View style={baru.barBaris}>
            <View style={baru.barLatar}>
              <View
                style={[
                  baru.barIsi,
                  { width: `${persen}%`, backgroundColor: warnaProgres },
                ]}
              />
            </View>
            <Text style={baru.barPersen}>{persen}%</Text>
          </View>

          <View style={baru.duaKolom}>
            <View style={baru.kotak}>
              <Text style={baru.kotakLabel}>Terbayar</Text>
              <Text style={baru.kotakNilai}>{rupiah(totalPembayaran)}</Text>
            </View>
            <View style={baru.kotak}>
              <Text style={baru.kotakLabel}>Tunggakan</Text>
              <Text style={baru.kotakNilai}>{rupiah(totalTunggakan)}</Text>
            </View>
          </View>
        </View>

        {/* Ekspor laporan, dua tombol berdampingan */}
        <View style={baru.tombolBaris}>
          <TouchableOpacity
            style={baru.tombol}
            activeOpacity={0.7}
            disabled={membagikan}
            onPress={pdfBulanan}
          >
            <Text style={baru.tombolTeks}>
              {membagikan ? "Menyiapkan..." : "PDF Bulanan"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={baru.tombol}
            activeOpacity={0.7}
            disabled={membagikan}
            onPress={pdfMingguan}
          >
            <Text style={baru.tombolTeks}>
              {membagikan ? "Menyiapkan..." : "PDF Mingguan"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Filter status sekaligus jadi ringkasan jumlah lunas/sebagian/belum */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {daftarTab.map((item) => (
            <Chip
              key={item.kunci}
              label={`${item.label} ${jumlahPerTab[item.kunci]}`}
              warna={item.warna}
              aktif={tab === item.kunci}
              onPress={() => {
                setTab(item.kunci);
                resetTampil();
              }}
            />
          ))}
        </ScrollView>

        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama kepala keluarga atau RT..."
          placeholderTextColor={tema.placeholder}
          value={pencarian}
          onChangeText={(teks) => {
            setPencarian(teks);
            resetTampil();
          }}
        />

        {daftarTersaring.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Data rumah tidak ditemukan.</Text>
          </View>
        ) : (
          rumahTampil.map((rumah) => {
            const sisa = Math.max(0, rumah.tagihan - rumah.dibayar);
            const status = statusRumah(rumah);
            const warna = warnaStatus[status];
            const dibuka = terbuka === rumah.id;

            return (
              <TouchableOpacity
                key={rumah.id}
                style={[styles.rowCard, { borderLeftColor: warna.utama }]}
                activeOpacity={0.7}
                onPress={() => setTerbuka(dibuka ? null : rumah.id)}
              >
                <View style={styles.rowMain}>
                  <View
                    style={[styles.avatar, { backgroundColor: warna.latar }]}
                  >
                    <Text style={[styles.avatarText, { color: warna.utama }]}>
                      {inisial(rumah.nama)}
                    </Text>
                  </View>

                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.houseName} numberOfLines={1}>
                      {rumah.nama}
                    </Text>
                    <Text style={styles.houseRT}>{rumah.rt}</Text>
                  </View>

                  <View style={styles.rowRight}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: warna.latar },
                      ]}
                    >
                      <Text style={[styles.badgeText, { color: warna.utama }]}>
                        {labelStatus[status]}
                      </Text>
                    </View>

                    <Text style={[styles.rowAmount, { color: warna.utama }]}>
                      {sisa > 0
                        ? `Sisa ${rupiah(sisa)}`
                        : rupiah(rumah.dibayar)}
                    </Text>
                  </View>
                </View>

                {dibuka && (
                  <View style={styles.rowDetail}>
                    <View style={styles.housePaymentRow}>
                      <Text style={styles.housePaymentLabel}>Tagihan</Text>
                      <Text style={styles.housePaymentValue}>
                        {rupiah(rumah.tagihan)}
                      </Text>
                    </View>

                    <View style={styles.housePaymentRow}>
                      <Text style={styles.housePaymentLabel}>
                        Sudah dibayar
                      </Text>
                      <Text style={styles.housePaidValue}>
                        {rupiah(rumah.dibayar)}
                      </Text>
                    </View>

                    <View style={styles.housePaymentRow}>
                      <Text style={styles.housePaymentLabel}>Tunggakan</Text>
                      <Text style={styles.houseDebtValue}>{rupiah(sisa)}</Text>
                    </View>

                    <Text style={baru.riwayatJudul}>Riwayat Pembayaran</Text>

                    {transaksi.filter((t) => t.rumahId === rumah.id).length ===
                    0 ? (
                      <View style={styles.housePaymentRow}>
                        <Text style={styles.housePaymentLabel}>
                          Belum ada pembayaran bulan ini
                        </Text>
                      </View>
                    ) : (
                      transaksi
                        .filter((t) => t.rumahId === rumah.id)
                        .map((t) => (
                          <View key={t.id} style={styles.housePaymentRow}>
                            <Text style={styles.housePaymentLabel}>
                              {t.tanggal}
                            </Text>
                            <Text style={styles.housePaidValue}>
                              +{rupiah(t.nominal)}
                            </Text>
                          </View>
                        ))
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}

        {sisaTersembunyi > 0 && (
          <TouchableOpacity
            style={baru.tombolLagi}
            activeOpacity={0.7}
            onPress={() => setJumlahTampil(jumlahTampil + JUMLAH_AWAL)}
          >
            <Text style={baru.tombolLagiTeks}>
              Tampilkan lagi ({sisaTersembunyi} rumah tersisa)
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}
