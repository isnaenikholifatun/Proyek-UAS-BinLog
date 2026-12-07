import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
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
  nama: string;
  tanggal: string;
  nominal: number;
};

type Status = "lunas" | "sebagian" | "belum";
type TabStatus = "semua" | Status;

const JUMLAH_AWAL = 20; // rumah yang tampil di awal, tiap "Tampilkan lagi" nambah segini
const JUMLAH_RIWAYAT = 5; // riwayat yang tampil sebelum "Lihat semua"

// Gaya tombol "Tampilkan lagi", disamakan dengan menu Hari Ini dan Rumah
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
});

const labelStatus: Record<Status, string> = {
  lunas: "LUNAS",
  sebagian: "SEBAGIAN",
  belum: "BELUM BAYAR",
};

const namaStatus: Record<Status, string> = {
  lunas: "Sudah Lunas",
  sebagian: "Sebagian",
  belum: "Belum Bayar",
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
  (nama.replace(/^(pak|bapak|bu|ibu|mie)\s+/i, "").trim()[0] ?? "?").toUpperCase();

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
  const [filterRw, setFilterRw] = useState("semua");
  const [filterRt, setFilterRt] = useState("semua");
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_AWAL);
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const [semuaRiwayat, setSemuaRiwayat] = useState(false);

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

    setTransaksi(
      pembayaran.map((b) => ({
        id: b.id,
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

  // Di bawah 50% berwarna kuning, 50% ke atas berwarna hijau
  const warnaProgres = persen >= 50 ? tema.hijau : tema.kuningTerang;

  const jumlahStatus: Record<Status, number> = {
    lunas: daftarRumah.filter((r) => statusRumah(r) === "lunas").length,
    sebagian: daftarRumah.filter((r) => statusRumah(r) === "sebagian").length,
    belum: daftarRumah.filter((r) => statusRumah(r) === "belum").length,
  };

  // Pilihan filter RW dan RT diambil dari data yang ada
  const daftarRw = Array.from(new Set(daftarRumah.map((r) => r.rwNo))).sort();
  const daftarRt = Array.from(new Set(daftarRumah.map((r) => r.rtNo))).sort();

  const kata = pencarian.toLowerCase();

  // Hasil pencarian + filter RW/RT (belum disaring status, dipakai untuk angka di tab)
  const dasar = daftarRumah.filter(
    (rumah) =>
      `${rumah.nama} ${rumah.rt}`.toLowerCase().includes(kata) &&
      (filterRw === "semua" || rumah.rwNo === filterRw) &&
      (filterRt === "semua" || rumah.rtNo === filterRt),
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

  const transaksiTersaring = transaksi.filter((item) =>
    item.nama.toLowerCase().includes(kata),
  );

  const transaksiTampil = semuaRiwayat
    ? transaksiTersaring
    : transaksiTersaring.slice(0, JUMLAH_RIWAYAT);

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
        <Text style={styles.heading}>Ringkasan Bulan Ini</Text>
        <Text style={styles.subtitle}>
          Ringkasan pembayaran dan tunggakan iuran sampah.
        </Text>
      </View>

      <View style={styles.mainContent}>
        <Text style={styles.sectionTitle}>Periode Rekap</Text>

        <View style={styles.periodCard}>
          <View style={styles.periodIconBox}>
            <Text style={styles.periodIcon}>🗓️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.periodLabel}>Periode pembayaran</Text>
            <Text style={styles.periodValue}>{periode}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Ringkasan Iuran</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryCircleBesar} />
          <View style={styles.summaryCircleKecil} />

          <Text style={styles.summaryLabel}>Total Tagihan</Text>
          <Text style={styles.summaryValue}>{rupiah(totalTagihan)}</Text>
          <Text style={styles.summaryDescription}>
            {daftarRumah.length} rumah × Rp12.000
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.smallSummaryCard, styles.cardPaid]}>
            <View style={[styles.miniIcon, { backgroundColor: tema.hijau }]}>
              <Text style={styles.miniIconText}>✓</Text>
            </View>
            <Text style={styles.smallSummaryLabel}>Total Pembayaran</Text>
            <Text style={styles.paidAmount}>{rupiah(totalPembayaran)}</Text>
          </View>

          <View style={[styles.smallSummaryCard, styles.cardDebt]}>
            <View style={[styles.miniIcon, { backgroundColor: tema.merah }]}>
              <Text style={styles.miniIconText}>!</Text>
            </View>
            <Text style={styles.smallSummaryLabel}>Total Tunggakan</Text>
            <Text style={styles.debtAmount}>{rupiah(totalTunggakan)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Status Pembayaran</Text>

        <View style={styles.statusRow}>
          {(["lunas", "sebagian", "belum"] as Status[]).map((s) => (
            <View
              key={s}
              style={[
                styles.statusTile,
                { backgroundColor: warnaStatus[s].latar },
              ]}
            >
              <Text style={[styles.statusNumber, { color: warnaStatus[s].utama }]}>
                {jumlahStatus[s]}
              </Text>
              <Text style={[styles.statusLabel, { color: warnaStatus[s].utama }]}>
                {namaStatus[s]}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Progres Pembayaran</Text>
          <Text style={[styles.progressPercentage, { color: warnaProgres }]}>
            {persen}%
          </Text>
        </View>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${persen}%`, backgroundColor: warnaProgres },
            ]}
          />
        </View>

        <Text style={styles.sectionTitle}>Rincian Pembayaran Rumah</Text>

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

        {/* Filter status */}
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

        {/* Filter RW */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <Chip
            label="Semua RW"
            warna={tema.ungu}
            aktif={filterRw === "semua"}
            onPress={() => {
              setFilterRw("semua");
              resetTampil();
            }}
          />
          {daftarRw.map((rw) => (
            <Chip
              key={rw}
              label={`RW ${rw}`}
              warna={tema.ungu}
              aktif={filterRw === rw}
              onPress={() => {
                setFilterRw(rw);
                resetTampil();
              }}
            />
          ))}
        </ScrollView>

        {/* Filter RT */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <Chip
            label="Semua RT"
            warna={tema.tosca}
            aktif={filterRt === "semua"}
            onPress={() => {
              setFilterRt("semua");
              resetTampil();
            }}
          />
          {daftarRt.map((rt) => (
            <Chip
              key={rt}
              label={`RT ${rt}`}
              warna={tema.tosca}
              aktif={filterRt === rt}
              onPress={() => {
                setFilterRt(rt);
                resetTampil();
              }}
            />
          ))}
        </ScrollView>

        <Text style={styles.listInfo}>
          Menampilkan {rumahTampil.length} dari {daftarTersaring.length} rumah.
          Ketuk satu rumah untuk melihat rinciannya.
        </Text>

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
                  <View style={[styles.avatar, { backgroundColor: warna.latar }]}>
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
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}

        {sisaTersembunyi > 0 && (
          <TouchableOpacity
            style={gayaLagi.tombol}
            activeOpacity={0.7}
            onPress={() => setJumlahTampil(jumlahTampil + JUMLAH_AWAL)}
          >
            <Text style={gayaLagi.teks}>
              Tampilkan lagi ({sisaTersembunyi} rumah tersisa)
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>Riwayat Pembayaran</Text>

        {transaksiTersaring.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Belum ada transaksi pembayaran.
            </Text>
          </View>
        ) : (
          transaksiTampil.map((item) => (
            <View key={item.id} style={styles.transactionCard}>
              <View style={styles.transactionIcon}>
                <Text style={styles.checkIcon}>✓</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.transactionName}>{item.nama}</Text>
                <Text style={styles.transactionDate}>{item.tanggal}</Text>
              </View>

              <View style={styles.amountPill}>
                <Text style={styles.transactionAmount}>
                  +{rupiah(item.nominal)}
                </Text>
              </View>
            </View>
          ))
        )}

        {transaksiTersaring.length > JUMLAH_RIWAYAT && (
          <TouchableOpacity
            style={gayaLagi.tombol}
            activeOpacity={0.7}
            onPress={() => setSemuaRiwayat(!semuaRiwayat)}
          >
            <Text style={gayaLagi.teks}>
              {semuaRiwayat
                ? "Tampilkan lebih sedikit"
                : `Lihat semua (${transaksiTersaring.length} transaksi)`}
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>Ekspor Laporan</Text>

        <TouchableOpacity
          style={gayaLagi.tombol}
          activeOpacity={0.7}
          disabled={membagikan}
          onPress={pdfBulanan}
        >
          <Text style={gayaLagi.teks}>
            {membagikan
              ? "Menyiapkan PDF..."
              : `Unduh PDF Laporan Bulanan (${periode})`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={gayaLagi.tombol}
          activeOpacity={0.7}
          disabled={membagikan}
          onPress={pdfMingguan}
        >
          <Text style={gayaLagi.teks}>
            {membagikan ? "Menyiapkan PDF..." : "Unduh PDF Laporan Minggu Ini"}
          </Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}