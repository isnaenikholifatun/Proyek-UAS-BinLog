import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { tema } from "../../constants/tema-binlog";
import { inisial, uraiRtRw } from "../../lib/rt-rw";
import type { Rumah } from "../../types/rumah";

type Props = {
  rumah: Rumah;
  onBuka: () => void;
  onEdit: () => void;
  onHapus: () => void;
};

export default function KartuRumah({ rumah, onBuka, onEdit, onHapus }: Props) {
  const { rtNo, rwNo } = uraiRtRw(rumah.rt);
  const terbaca = rtNo !== "-" || rwNo !== "-";

  return (
    <TouchableOpacity style={styles.kartu} activeOpacity={0.8} onPress={onBuka}>
      <View style={styles.baris}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{inisial(rumah.nama)}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.nama} numberOfLines={1}>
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

          <Text style={styles.alamat} numberOfLines={2}>
            📍 {rumah.alamat}
          </Text>
        </View>
      </View>

      <View style={styles.garis} />

      <View style={styles.aksi}>
        <Text style={styles.lihat}>Lihat detail rumah →</Text>

        <View style={styles.tombolRow}>
          <TouchableOpacity
            style={[styles.tombol, { backgroundColor: tema.kuningMuda }]}
            activeOpacity={0.7}
            onPress={onEdit}
          >
            <Text style={[styles.tombolText, { color: tema.kuning }]}>
              Edit
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tombol, { backgroundColor: tema.merahMuda }]}
            activeOpacity={0.7}
            onPress={onHapus}
          >
            <Text style={[styles.tombolText, { color: tema.merah }]}>
              Hapus
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  kartu: {
    backgroundColor: tema.putih,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: tema.hijau,
    padding: 14,
    marginBottom: 12,
  },
  baris: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tema.hijauMuda,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: tema.hijau,
  },
  nama: {
    fontSize: 15,
    fontWeight: "bold",
    color: tema.teks,
  },
  tagRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 6,
  },
  tag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagRw: {
    backgroundColor: tema.ungu + "1F",
  },
  tagRt: {
    backgroundColor: tema.tosca + "1F",
  },
  tagText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  alamat: {
    fontSize: 11,
    color: tema.teksRedup,
    marginTop: 7,
    lineHeight: 16,
  },
  garis: {
    height: 1,
    backgroundColor: tema.garisHalus,
    marginTop: 12,
    marginBottom: 10,
  },
  aksi: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lihat: {
    fontSize: 12,
    fontWeight: "bold",
    color: tema.biru,
  },
  tombolRow: {
    flexDirection: "row",
    gap: 8,
  },
  tombol: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  tombolText: {
    fontSize: 11,
    fontWeight: "bold",
  },
});
