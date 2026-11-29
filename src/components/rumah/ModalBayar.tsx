import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { rupiah } from "../../lib/format";
import type { Rumah } from "../../types/rumah";
import { gayaBersama } from "./gaya-bersama";

type Props = {
  visible: boolean;
  rumah: Rumah | null;
  tunggakan: number;
  nominal: string;
  setNominal: (nilai: string) => void;
  menyimpan: boolean;
  onSimpan: () => void;
  onBatal: () => void;
};

export default function ModalBayar({
  visible,
  rumah,
  tunggakan,
  nominal,
  setNominal,
  menyimpan,
  onSimpan,
  onBatal,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onBatal}
    >
      <View style={gayaBersama.modalBackground}>
        <View style={gayaBersama.modalCard}>
          <Text style={gayaBersama.modalTitle}>Catat Pembayaran</Text>
          <Text style={gayaBersama.modalDescription}>{rumah?.nama}</Text>

          <Text style={gayaBersama.inputLabel}>Sisa Tagihan</Text>
          <Text style={styles.remainingAmount}>{rupiah(tunggakan)}</Text>

          <Text style={gayaBersama.inputLabel}>Nominal Pembayaran (Rp)</Text>
          <TextInput
            style={gayaBersama.input}
            placeholder="Contoh: 12000"
            keyboardType="numeric"
            value={nominal}
            onChangeText={setNominal}
          />

          <TouchableOpacity
            style={gayaBersama.saveButton}
            onPress={onSimpan}
            disabled={menyimpan}
          >
            <Text style={gayaBersama.buttonText}>
              {menyimpan ? "Menyimpan..." : "Simpan Pembayaran"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={gayaBersama.cancelButton}
            onPress={onBatal}
          >
            <Text style={gayaBersama.cancelText}>Batal</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  remainingAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#DC5555",
    marginBottom: 15,
  },
});