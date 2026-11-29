import type { ComponentProps } from "react";
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapPicker from "../MapPicker";
import { gayaBersama } from "./gaya-bersama";

type Props = {
  visible: boolean;
  modeEdit: boolean; // true = Edit Data Rumah, false = Tambah Data Rumah
  nama: string;
  setNama: (nilai: string) => void;
  rt: string;
  setRt: (nilai: string) => void;
  alamat: string;
  setAlamat: (nilai: string) => void;
  latitude: number | null;
  longitude: number | null;
  onLokasiDipilih: ComponentProps<typeof MapPicker>["onLocationSelect"];
  menyimpan: boolean;
  onSimpan: () => void;
  onBatal: () => void;
};

export default function ModalFormRumah({
  visible,
  modeEdit,
  nama,
  setNama,
  rt,
  setRt,
  alamat,
  setAlamat,
  latitude,
  longitude,
  onLokasiDipilih,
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
        <ScrollView
          style={gayaBersama.modalCard}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={gayaBersama.modalTitle}>
            {modeEdit ? "Edit Data Rumah" : "Tambah Data Rumah"}
          </Text>

          <Text style={gayaBersama.inputLabel}>Nama Kepala Keluarga</Text>
          <TextInput
            style={gayaBersama.input}
            placeholder="Contoh: Bapak Ahmad"
            value={nama}
            onChangeText={setNama}
          />

          <Text style={gayaBersama.inputLabel}>RT/RW</Text>
          <TextInput
            style={gayaBersama.input}
            placeholder="Contoh: RT 01"
            value={rt}
            onChangeText={setRt}
          />

          <Text style={gayaBersama.inputLabel}>Alamat Rumah</Text>
          <TextInput
            style={gayaBersama.input}
            placeholder="Masukkan alamat rumah"
            value={alamat}
            onChangeText={setAlamat}
          />

          <Text style={gayaBersama.inputLabel}>Pilih Lokasi Rumah</Text>
          <Text style={gayaBersama.mapNote}>
            Ketuk peta atau geser pin merah ke lokasi rumah yang benar.
          </Text>
          <MapPicker
            initialLat={latitude}
            initialLng={longitude}
            onLocationSelect={onLokasiDipilih}
          />
          {latitude !== null && longitude !== null && (
            <Text style={gayaBersama.mapNote}>
              Koordinat: {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </Text>
          )}

          <TouchableOpacity
            style={gayaBersama.saveButton}
            onPress={onSimpan}
            disabled={menyimpan}
          >
            <Text style={gayaBersama.buttonText}>
              {menyimpan ? "Menyimpan..." : "Simpan Data"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={gayaBersama.cancelButton}
            onPress={onBatal}
          >
            <Text style={gayaBersama.cancelText}>Batal</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}