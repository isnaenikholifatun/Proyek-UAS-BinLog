import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Rumah } from "../../types/rumah";
import { gayaBersama } from "./gaya-bersama";

type Props = {
  rumah: Rumah | null; // null = modal tertutup
  onKonfirmasi: () => void;
  onBatal: () => void;
};

export default function ModalHapus({ rumah, onKonfirmasi, onBatal }: Props) {
  return (
    <Modal
      visible={rumah !== null}
      transparent
      animationType="fade"
      onRequestClose={onBatal}
    >
      <View style={gayaBersama.modalBackground}>
        <View style={gayaBersama.modalCard}>
          <Text style={gayaBersama.modalTitle}>Hapus Data Rumah?</Text>
          <Text style={gayaBersama.modalDescription}>
            Apakah kamu yakin ingin menghapus data {rumah?.nama}?
          </Text>

          <TouchableOpacity
            style={styles.deleteConfirmButton}
            onPress={onKonfirmasi}
          >
            <Text style={gayaBersama.buttonText}>Ya, Hapus</Text>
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
  deleteConfirmButton: {
    backgroundColor: "#DC5555",
    padding: 14,
    borderRadius: 9,
    alignItems: "center",
  },
});