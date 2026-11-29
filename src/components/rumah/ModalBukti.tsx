import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { rupiah } from "../../lib/format";
import type { Pembayaran, Rumah } from "../../types/rumah";
import { gayaBersama } from "./gaya-bersama";

type Props = {
  bukti: Pembayaran | null; // null = modal tertutup
  rumah: Rumah | null;
  onBagikan: (bukti: Pembayaran) => void;
  onTutup: () => void;
};

export default function ModalBukti({ bukti, rumah, onBagikan, onTutup }: Props) {
  return (
    <Modal
      visible={bukti !== null}
      transparent
      animationType="fade"
      onRequestClose={onTutup}
    >
      <View style={gayaBersama.modalBackground}>
        <View style={styles.receiptCard}>
          <Text style={styles.receiptBrand}>BINLOG</Text>
          <Text style={styles.receiptSubtitle}>
            Bukti Pembayaran Iuran Sampah
          </Text>

          <View style={styles.receiptDivider} />

          <Text style={styles.receiptLabel}>Nama Kepala Keluarga</Text>
          <Text style={styles.receiptValue}>{rumah?.nama}</Text>

          <Text style={styles.receiptLabel}>Alamat</Text>
          <Text style={styles.receiptValue}>
            {rumah?.alamat}, {rumah?.rt}
          </Text>

          <Text style={styles.receiptLabel}>Tanggal Pembayaran</Text>
          <Text style={styles.receiptValue}>{bukti?.tanggal}</Text>

          <View style={styles.receiptDivider} />

          <Text style={styles.receiptLabel}>Nominal Pembayaran</Text>
          <Text style={styles.receiptTotal}>
            {rupiah(bukti?.nominal ?? 0)}
          </Text>

          <Text style={styles.receiptFooter}>
            Terima kasih telah membayar iuran sampah.
          </Text>

          <TouchableOpacity
            style={gayaBersama.saveButton}
            onPress={() => {
              if (bukti) onBagikan(bukti);
            }}
          >
            <Text style={gayaBersama.buttonText}>Bagikan Bukti Pembayaran</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={gayaBersama.cancelButton}
            onPress={onTutup}
          >
            <Text style={gayaBersama.cancelText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  receiptCard: {
    backgroundColor: "#FFFFFF",
    padding: 23,
    borderRadius: 15,
  },
  receiptBrand: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#16834A",
    textAlign: "center",
  },
  receiptSubtitle: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 5,
  },
  receiptDivider: {
    borderBottomWidth: 1,
    borderColor: "#DCE7DE",
    borderStyle: "dashed",
    marginVertical: 16,
  },
  receiptLabel: {
    color: "#64748B",
    fontSize: 11,
    marginTop: 10,
  },
  receiptValue: {
    color: "#183B2A",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  receiptTotal: {
    color: "#16834A",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 7,
  },
  receiptFooter: {
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
    marginVertical: 17,
  },
});