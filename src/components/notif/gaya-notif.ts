import { StyleSheet } from "react-native";
import { tema } from "../../constants/tema-binlog";

export const styles = StyleSheet.create({
  pembungkus: { position: "absolute", left: 16, right: 16 },
  kartu: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: tema.putih,
    borderRadius: 16,
    borderLeftWidth: 5,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  ikon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  teks: { flex: 1 },
  judul: { fontSize: 14, fontWeight: "bold", color: tema.teks },
  pesan: { fontSize: 12, color: tema.teksRedup, marginTop: 3, lineHeight: 17 },
});