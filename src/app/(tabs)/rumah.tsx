import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import NotifHost from "../../components/notif/NotifHost";
import KartuRumah from "../../components/rumah/KartuRumah";
import ModalBayar from "../../components/rumah/ModalBayar";
import ModalBukti from "../../components/rumah/ModalBukti";
import ModalDetailRumah from "../../components/rumah/ModalDetailRumah";
import ModalFormRumah from "../../components/rumah/ModalFormRumah";
import ModalHapus from "../../components/rumah/ModalHapus";
import { gayaBersama } from "../../components/rumah/gaya-bersama";
import { styles } from "../../components/rumah/gaya-rumah";
import { tema } from "../../constants/tema-binlog";
import { usePembayaran } from "../../hooks/use-pembayaran";
import { useRumah } from "../../hooks/use-rumah";
import { bagikanBuktiPdf } from "../../lib/bukti-pdf";
import { bulanIni, peringatan } from "../../lib/format";
import { uraiRtRw } from "../../lib/rt-rw";
import type { Pembayaran, Rumah } from "../../types/rumah";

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
});

export default function RumahScreen() {
  const router = useRouter();
  // Dikirim dari tombol "Tandai" di tab Hari Ini
  const { rumahId } = useLocalSearchParams<{ rumahId?: string }>();

  const {
    daftarRumah,
    menyimpan: menyimpanRumah,
    simpanRumah,
    hapusRumah,
  } = useRumah();
  const {
    pembayaran,
    menyimpan: menyimpanBayar,
    simpanPembayaran,
  } = usePembayaran();

  const menyimpan = menyimpanRumah || menyimpanBayar;

  const [pencarian, setPencarian] = useState("");
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_AWAL);
  const [rumahAktif, setRumahAktif] = useState<Rumah | null>(null);
  const [rumahDipilih, setRumahDipilih] = useState<Rumah | null>(null);
  const [rumahDihapus, setRumahDihapus] = useState<Rumah | null>(null);

  const [modalForm, setModalForm] = useState(false);
  const [modalDetail, setModalDetail] = useState(false);
  const [modalBayar, setModalBayar] = useState(false);
  const [buktiAktif, setBuktiAktif] = useState<Pembayaran | null>(null);

  const [nama, setNama] = useState("");
  const [rt, setRt] = useState("");
  const [alamat, setAlamat] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [nominal, setNominal] = useState("");

  // Kalau datang dari tombol "Tandai", langsung buka detail rumah itu
  useEffect(() => {
    if (!rumahId) return;

    const target = daftarRumah.find((rumah) => rumah.id === rumahId);
    if (!target) return; // data rumah belum selesai dimuat, tunggu

    setRumahAktif(target);
    setModalDetail(true);

    // Kosongkan parameter supaya tidak terbuka lagi saat balik ke tab ini
    router.setParams({ rumahId: undefined });
  }, [rumahId, daftarRumah, router]);

  const rumahTersaring = daftarRumah
    .filter((rumah) =>
      `${rumah.nama} ${rumah.rt} ${rumah.alamat}`
        .toLowerCase()
        .includes(pencarian.toLowerCase()),
    )
    .sort(urutRtRw);

  // Jumlah rumah per RW, ditampilkan di kartu ringkasan
  const rumahPerRw = daftarRumah.reduce<Record<string, number>>(
    (hasil, rumah) => {
      const { rwNo } = uraiRtRw(rumah.rt);
      hasil[rwNo] = (hasil[rwNo] ?? 0) + 1;
      return hasil;
    },
    {},
  );

  // Tagihan sebulan = tarif mingguan x 4 minggu
  const tagihan = (rumahAktif?.tarif ?? 3000) * 4;

  const riwayatRumah = pembayaran.filter(
    (item) => item.rumahId === rumahAktif?.id,
  );

  // Total bayar dan tunggakan dihitung untuk bulan berjalan
  const totalBayar = riwayatRumah
    .filter((item) => item.paidOn.startsWith(bulanIni()))
    .reduce((total, item) => total + item.nominal, 0);

  const tunggakan = Math.max(0, tagihan - totalBayar);

  const bukaTambah = () => {
    setRumahDipilih(null);
    setNama("");
    setRt("");
    setAlamat("");
    setLatitude(null);
    setLongitude(null);
    setModalForm(true);
  };

  const bukaEdit = (rumah: Rumah) => {
    setRumahDipilih(rumah);
    setNama(rumah.nama);
    setRt(rumah.rt);
    setAlamat(rumah.alamat);
    setLatitude(rumah.latitude);
    setLongitude(rumah.longitude);
    setModalForm(true);
  };

  const bukaDetail = (rumah: Rumah) => {
    setRumahAktif(rumah);
    setModalDetail(true);
  };

  const bukaBayar = () => {
    setNominal("");
    setModalBayar(true);
  };

  const simpanForm = async () => {
    const berhasil = await simpanRumah({
      rumahDipilih,
      nama,
      rt,
      alamat,
      latitude,
      longitude,
    });

    if (!berhasil) return;

    // Kalau yang diedit sedang dibuka di halaman detail, perbarui isinya
    if (rumahDipilih && rumahAktif?.id === rumahDipilih.id) {
      setRumahAktif({
        ...rumahDipilih,
        nama: nama.trim(),
        rt: rt.trim(),
        alamat: alamat.trim(),
        latitude,
        longitude,
      });
    }

    setModalForm(false);
  };

  const konfirmasiHapus = () => {
    if (!rumahDihapus) return;
    const target = rumahDihapus;

    hapusRumah(target, () => {
      if (rumahAktif?.id === target.id) {
        setModalDetail(false);
        setRumahAktif(null);
      }
      setRumahDihapus(null);
    });
  };

  const simpanBayar = () => {
    simpanPembayaran({ rumah: rumahAktif, nominal, tunggakan }, () => {
      setNominal("");
      setModalBayar(false);
    });
  };

  const bagikanBukti = async (item: Pembayaran) => {
    if (!rumahAktif) return;

    try {
      await bagikanBuktiPdf({
        rumah: rumahAktif,
        pembayaran: item,
        totalBayar,
        tunggakan,
      });
    } catch (error) {
      peringatan(
        "Gagal",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.heading}>Data Rumah Warga</Text>
        <Text style={styles.subtitle}>
          Kelola data rumah warga Desa Wonosegoro.
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryCircleBesar} />
        <View style={styles.summaryCircleKecil} />

        <Text style={styles.summaryLabel}>TOTAL RUMAH TERDAFTAR</Text>
        <Text style={styles.summaryNumber}>{daftarRumah.length}</Text>
        <Text style={styles.summaryDescription}>Rumah warga</Text>

        <View style={styles.rwRow}>
          {Object.entries(rumahPerRw)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([rw, jumlah]) => (
              <View key={rw} style={styles.rwPill}>
                <Text style={styles.rwPillText}>
                  {rw === "-" ? "Tanpa RW" : `RW ${rw}`} · {jumlah} rumah
                </Text>
              </View>
            ))}
        </View>
      </View>

      <View style={styles.mainContent}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama kepala keluarga atau RT..."
          placeholderTextColor={tema.placeholder}
          value={pencarian}
          onChangeText={(teks) => {
            setPencarian(teks);
            setJumlahTampil(JUMLAH_AWAL);
          }}
        />

        <TouchableOpacity style={styles.addButton} onPress={bukaTambah}>
          <Text style={styles.addButtonText}>+ Tambah Rumah</Text>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daftar Rumah</Text>
          <View style={styles.totalPill}>
            <Text style={styles.totalLabel}>{rumahTersaring.length} rumah</Text>
          </View>
        </View>

        {rumahTersaring.length === 0 ? (
          <View style={gayaBersama.emptyCard}>
            <Text style={styles.emptyTitle}>Data tidak ditemukan</Text>
            <Text style={gayaBersama.emptyText}>
              Coba gunakan nama atau RT yang berbeda.
            </Text>
          </View>
        ) : (
          rumahTersaring
            .slice(0, jumlahTampil)
            .map((rumah) => (
              <KartuRumah
                key={rumah.id}
                rumah={rumah}
                onBuka={() => bukaDetail(rumah)}
                onEdit={() => bukaEdit(rumah)}
                onHapus={() => setRumahDihapus(rumah)}
              />
            ))
        )}

        {rumahTersaring.length > jumlahTampil && (
          <TouchableOpacity
            style={gayaLagi.tombol}
            activeOpacity={0.7}
            onPress={() => setJumlahTampil(jumlahTampil + JUMLAH_AWAL)}
          >
            <Text style={gayaLagi.teks}>
              Tampilkan lagi ({rumahTersaring.length - jumlahTampil} rumah
              tersisa)
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ModalDetailRumah
        visible={modalDetail}
        rumah={rumahAktif}
        tagihan={tagihan}
        totalBayar={totalBayar}
        tunggakan={tunggakan}
        riwayat={riwayatRumah}
        onTutup={() => setModalDetail(false)}
        onEdit={bukaEdit}
        onCatatBayar={bukaBayar}
        onLihatBukti={setBuktiAktif}
      />

      <ModalFormRumah
        visible={modalForm}
        modeEdit={rumahDipilih !== null}
        nama={nama}
        setNama={setNama}
        rt={rt}
        setRt={setRt}
        alamat={alamat}
        setAlamat={setAlamat}
        latitude={latitude}
        longitude={longitude}
        onLokasiDipilih={(location) => {
          setLatitude(location.latitude);
          setLongitude(location.longitude);
        }}
        menyimpan={menyimpan}
        onSimpan={simpanForm}
        onBatal={() => setModalForm(false)}
      />

      <ModalBayar
        visible={modalBayar}
        rumah={rumahAktif}
        tunggakan={tunggakan}
        nominal={nominal}
        setNominal={setNominal}
        menyimpan={menyimpan}
        onSimpan={simpanBayar}
        onBatal={() => setModalBayar(false)}
      />

      <ModalBukti
        bukti={buktiAktif}
        rumah={rumahAktif}
        onBagikan={bagikanBukti}
        onTutup={() => setBuktiAktif(null)}
      />

      <ModalHapus
        rumah={rumahDihapus}
        onKonfirmasi={konfirmasiHapus}
        onBatal={() => setRumahDihapus(null)}
      />

      {/* Supaya notifikasi pembayaran tampil sebagai kartu */}
      <NotifHost />
    </ScrollView>
  );
}
