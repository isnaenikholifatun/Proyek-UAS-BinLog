import { StyleSheet } from "react-native";
import { tema } from "../../constants/tema-binlog";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tema.latar,
  },
  content: {
    paddingBottom: 25,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 17,
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    color: tema.teks,
  },
  subtitle: {
    fontSize: 13,
    color: tema.teksRedup,
    marginTop: 6,
  },
  summaryCard: {
    marginHorizontal: 18,
    padding: 20,
    backgroundColor: tema.hijau,
    borderRadius: 16,
    overflow: "hidden",
  },
  summaryCircleBesar: {
    position: "absolute",
    top: -40,
    right: -30,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  summaryCircleKecil: {
    position: "absolute",
    bottom: -35,
    right: 55,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  summaryLabel: {
    color: tema.hijauPucat,
    fontSize: 11,
    fontWeight: "bold",
  },
  summaryNumber: {
    color: tema.putih,
    fontSize: 34,
    fontWeight: "bold",
    marginVertical: 5,
  },
  summaryDescription: {
    color: tema.hijauPucat2,
    fontSize: 12,
  },
  rwRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  rwPill: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  rwPillText: {
    color: tema.putih,
    fontSize: 11,
    fontWeight: "bold",
  },
  mainContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  searchInput: {
    backgroundColor: tema.putih,
    borderWidth: 1,
    borderColor: tema.garis,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    color: tema.teks,
    fontSize: 13,
  },
  addButton: {
    backgroundColor: tema.hijau,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  addButtonText: {
    color: tema.putih,
    fontWeight: "bold",
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: tema.teks,
    borderLeftWidth: 4,
    borderLeftColor: tema.hijau,
    paddingLeft: 10,
  },
  totalPill: {
    backgroundColor: tema.biruMuda,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 12,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: tema.biru,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: tema.teks,
  },
});