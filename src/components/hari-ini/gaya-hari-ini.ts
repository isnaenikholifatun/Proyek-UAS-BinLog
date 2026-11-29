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
  welcome: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "bold",
    color: tema.teks,
  },
  description: {
    fontSize: 13,
    color: tema.teksRedup,
    marginTop: 7,
  },

  // Kartu jadwal
  schedule: {
    backgroundColor: tema.hijau,
    marginHorizontal: 18,
    padding: 20,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  scheduleCircleBesar: {
    position: "absolute",
    top: -45,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  scheduleCircleKecil: {
    position: "absolute",
    bottom: -40,
    right: 70,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  scheduleLabel: {
    color: tema.hijauPucat,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  scheduleDay: {
    color: tema.putih,
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 9,
  },
  scheduleInfo: {
    color: tema.hijauPucat2,
    fontSize: 12,
    marginTop: 5,
  },
  scheduleIconBox: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleIcon: {
    fontSize: 34,
  },

  // Progres pengangkutan
  progressCard: {
    backgroundColor: tema.putih,
    marginHorizontal: 18,
    marginTop: 16,
    padding: 17,
    borderRadius: 16,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: tema.teks,
    borderLeftWidth: 4,
    borderLeftColor: tema.hijau,
    paddingLeft: 10,
  },
  progressPill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressNumber: {
    fontSize: 13,
    fontWeight: "bold",
  },
  progressBackground: {
    height: 12,
    backgroundColor: tema.garis,
    borderRadius: 10,
    marginTop: 14,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  progressInfo: {
    fontSize: 12,
    color: tema.teksRedup,
    marginTop: 9,
  },

  // Empat kotak statistik
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    marginTop: 12,
  },
  card: {
    width: "46%",
    margin: "2%",
    padding: 15,
    borderRadius: 16,
  },
  cardIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  cardIconText: {
    color: tema.putih,
    fontSize: 12,
    fontWeight: "bold",
  },
  cardLabel: {
    fontSize: 12,
    color: tema.teksAbu,
  },
  cardNumber: {
    fontSize: 21,
    fontWeight: "bold",
    marginTop: 6,
  },
  cardInfo: {
    fontSize: 11,
    color: tema.teksRedup,
    marginTop: 4,
  },

  // Daftar pengangkutan
  houseSection: {
    marginHorizontal: 18,
    marginTop: 22,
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
  countPill: {
    backgroundColor: tema.biruMuda,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 12,
  },
  houseCount: {
    fontSize: 12,
    fontWeight: "bold",
    color: tema.biru,
  },
  houseCard: {
    backgroundColor: tema.putih,
    borderRadius: 13,
    borderLeftWidth: 4,
    paddingVertical: 13,
    paddingHorizontal: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  houseInfo: {
    flex: 1,
  },
  houseName: {
    fontSize: 15,
    fontWeight: "bold",
    color: tema.teks,
  },
  houseRT: {
    fontSize: 12,
    color: tema.teksRedup,
    marginTop: 4,
  },
  tagRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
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
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  actionButton: {
    backgroundColor: tema.hijau,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    marginLeft: 10,
  },
  actionButtonDone: {
    backgroundColor: tema.garisHalus,
  },
  actionButtonText: {
    color: tema.putih,
    fontSize: 12,
    fontWeight: "bold",
  },
  actionButtonTextDone: {
    color: tema.teksRedup,
  },
  emptyText: {
    fontSize: 12,
    color: tema.teksRedup,
  },

  // Informasi iuran
  feeCard: {
    backgroundColor: tema.kuningMuda,
    margin: 18,
    padding: 18,
    borderRadius: 16,
  },
  feeTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: tema.teks,
  },
  feeAmount: {
    fontSize: 24,
    fontWeight: "bold",
    color: tema.kuning,
    marginTop: 10,
  },
  feeInfo: {
    color: tema.teksAbu,
    fontSize: 12,
    marginTop: 5,
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: tema.placeholder,
    marginTop: 5,
  },
});