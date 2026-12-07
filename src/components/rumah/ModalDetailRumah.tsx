import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { rupiah } from "../../lib/format";
import type { Pembayaran, Rumah } from "../../types/rumah";
import MapPicker from "../MapPicker";
import { gayaBersama } from "./gaya-bersama";

type Props = {
  visible: boolean;
  rumah: Rumah | null;
  tagihan: number;
  totalBayar: number;
  tunggakan: number;
  riwayat: Pembayaran[];
  onTutup: () => void;
  onEdit: (rumah: Rumah) => void;
  onCatatBayar: () => void;
  onLihatBukti: (item: Pembayaran) => void;
};

export default function ModalDetailRumah({
  visible,
  rumah,
  tagihan,
  totalBayar,
  tunggakan,
  riwayat,
  onTutup,
  onEdit,
  onCatatBayar,
  onLihatBukti,
}: Props) {
  const insets = useSafeAreaInsets();

  // Di iOS modal digambar sampai bawah status bar, di Android tidak
  const jarakAtas = Platform.OS === "ios" ? insets.top + 8 : 16;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onTutup}>
      <ScrollView style={styles.detailPage}>
        <View style={[styles.detailHeader, { paddingTop: jarakAtas }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onTutup}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backText}>‹ Kembali</Text>
          </TouchableOpacity>
        </View>

        {rumah && (
          <View style={styles.detailContent}>
            <View style={styles.detailIdentity}>
              <View style={styles.largeHouseIcon}>
                <Text style={styles.largeHouseIconText}>⌂</Text>
              </View>
              <Text style={styles.detailName}>{rumah.nama}</Text>
              <Text style={styles.detailRT}>{rumah.rt}</Text>
              <Text style={styles.detailAddress}>{rumah.alamat}</Text>

              <TouchableOpacity
                style={styles.detailEditButton}
                onPress={() => onEdit(rumah)}
              >
                <Text style={styles.detailEditText}>Edit Data Rumah</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.detailSectionTitle}>Lokasi Rumah</Text>
            {rumah.latitude !== null && rumah.longitude !== null ? (
              <MapPicker
                initialLat={rumah.latitude}
                initialLng={rumah.longitude}
                onLocationSelect={() => {}}
              />
            ) : (
              <View style={styles.mapPlaceholder}>
                <Text style={styles.mapIcon}>📍</Text>
                <Text style={styles.mapTitle}>Lokasi belum ditentukan</Text>
                <Text style={styles.mapDescription}>{rumah.alamat}</Text>
                <Text style={gayaBersama.mapNote}>
                  Edit data rumah untuk memilih titik lokasi pada peta.
                </Text>
              </View>
            )}

            <Text style={styles.detailSectionTitle}>Informasi Tagihan</Text>
            <View style={styles.billingCard}>
              <Text style={styles.billingLabel}>Tagihan 4 Minggu</Text>
              <Text style={styles.billingTotal}>{rupiah(tagihan)}</Text>

              <View style={styles.billingRow}>
                <Text style={styles.billingText}>Sudah dibayar</Text>
                <Text style={styles.paidValue}>{rupiah(totalBayar)}</Text>
              </View>

              <View style={styles.billingRow}>
                <Text style={styles.billingText}>Sisa tunggakan</Text>
                <Text style={styles.debtValue}>{rupiah(tunggakan)}</Text>
              </View>

              <View style={styles.billingStatus}>
                <Text
                  style={[
                    styles.billingStatusText,
                    tunggakan === 0 ? styles.paidStatus : styles.unpaidStatus,
                  ]}
                >
                  {tunggakan === 0 ? "LUNAS" : "BELUM LUNAS"}
                </Text>
              </View>

              {tunggakan > 0 && (
                <TouchableOpacity
                  style={styles.payButton}
                  onPress={onCatatBayar}
                >
                  <Text style={gayaBersama.buttonText}>+ Catat Pembayaran</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.historyHeader}>
              <Text style={styles.detailSectionTitle}>Riwayat Pembayaran</Text>
              <Text style={styles.historyCount}>
                {riwayat.length} transaksi
              </Text>
            </View>

            {riwayat.length === 0 ? (
              <View style={gayaBersama.emptyCard}>
                <Text style={gayaBersama.emptyText}>
                  Belum ada riwayat pembayaran.
                </Text>
              </View>
            ) : (
              riwayat.map((item) => (
                <View key={item.id} style={styles.historyCard}>
                  <View style={styles.historyIcon}>
                    <Text>✓</Text>
                  </View>

                  <View style={styles.historyInfo}>
                    <Text style={styles.historyTitle}>Pembayaran Iuran</Text>
                    <Text style={styles.historyDate}>{item.tanggal}</Text>
                    <Text style={styles.historyAmount}>
                      {rupiah(item.nominal)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.receiptButton}
                    onPress={() => onLihatBukti(item)}
                  >
                    <Text style={styles.receiptButtonText}>Bukti</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  detailPage: {
    flex: 1,
    backgroundColor: "#F4F8F5",
  },
  // Header polos tanpa latar hijau, isinya hanya tombol Kembali
  detailHeader: {
    paddingHorizontal: 18,
    paddingBottom: 4,
  },
  // Tombol Kembali berbentuk kartu hijau kecil
  backButton: {
    alignSelf: "flex-start",
    backgroundColor: "#16834A",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  detailContent: {
    padding: 18,
    paddingBottom: 35,
  },
  detailIdentity: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 22,
  },
  largeHouseIcon: {
    width: 65,
    height: 65,
    borderRadius: 18,
    backgroundColor: "#E1F2E6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  largeHouseIconText: {
    fontSize: 42,
    color: "#16834A",
  },
  detailName: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#183B2A",
  },
  detailRT: {
    color: "#16834A",
    marginTop: 5,
  },
  detailAddress: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
  },
  detailEditButton: {
    marginTop: 15,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#E1F2E6",
  },
  detailEditText: {
    color: "#16834A",
    fontWeight: "bold",
    fontSize: 12,
  },
  detailSectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#183B2A",
    marginBottom: 12,
    marginTop: 5,
  },
  mapPlaceholder: {
    backgroundColor: "#E5EFE7",
    minHeight: 150,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    marginBottom: 22,
  },
  mapIcon: {
    fontSize: 30,
  },
  mapTitle: {
    color: "#183B2A",
    fontWeight: "bold",
    marginTop: 8,
  },
  mapDescription: {
    color: "#42634E",
    fontSize: 12,
    marginTop: 5,
  },
  billingCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 22,
  },
  billingLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  billingTotal: {
    fontSize: 26,
    color: "#16834A",
    fontWeight: "bold",
    marginVertical: 12,
  },
  billingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  billingText: {
    fontSize: 13,
    color: "#64748B",
  },
  paidValue: {
    color: "#16834A",
    fontWeight: "bold",
  },
  debtValue: {
    color: "#DC5555",
    fontWeight: "bold",
  },
  billingStatus: {
    alignSelf: "flex-start",
    marginTop: 15,
    backgroundColor: "#E1F2E6",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 7,
  },
  billingStatusText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  paidStatus: {
    color: "#16834A",
  },
  unpaidStatus: {
    color: "#D97706",
  },
  payButton: {
    backgroundColor: "#16834A",
    padding: 13,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 17,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyCount: {
    color: "#64748B",
    fontSize: 11,
  },
  historyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  historyIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: "#E1F2E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#183B2A",
  },
  historyDate: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  historyAmount: {
    fontSize: 13,
    color: "#16834A",
    fontWeight: "bold",
    marginTop: 5,
  },
  receiptButton: {
    backgroundColor: "#E1F2E6",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  receiptButtonText: {
    color: "#16834A",
    fontSize: 11,
    fontWeight: "bold",
  },
});