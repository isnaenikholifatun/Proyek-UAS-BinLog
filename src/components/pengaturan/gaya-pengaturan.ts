import { StyleSheet } from "react-native";
import { tema } from "../../constants/tema-binlog";

const UKURAN_FOTO = 96;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F6",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },

  // Kartu profil
  profileCard: {
    backgroundColor: tema.hijau,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 26,
  },
  circleBesar: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.1)",
    top: -60,
    right: -50,
  },
  circleKecil: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: -30,
    left: -20,
  },
  avatarWrap: {
    width: UKURAN_FOTO,
    height: UKURAN_FOTO,
    marginBottom: 14,
  },
  avatar: {
    width: UKURAN_FOTO,
    height: UKURAN_FOTO,
    borderRadius: UKURAN_FOTO / 2,
    backgroundColor: tema.putih,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: UKURAN_FOTO,
    height: UKURAN_FOTO,
    borderRadius: UKURAN_FOTO / 2,
    borderWidth: 3,
    borderColor: tema.putih,
    backgroundColor: tema.hijauMuda,
  },
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#0F5F34",
    borderWidth: 2,
    borderColor: tema.putih,
    justifyContent: "center",
    alignItems: "center",
  },
  profileName: {
    fontSize: 19,
    fontWeight: "bold",
    color: tema.putih,
  },
  profileEmail: {
    fontSize: 13,
    color: "#D1FAE5",
    marginTop: 5,
  },
  profileHint: {
    fontSize: 11,
    color: "#A7F3D0",
    marginTop: 10,
  },

  // Informasi aplikasi
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: tema.teks,
    borderLeftWidth: 4,
    borderLeftColor: tema.hijau,
    paddingLeft: 10,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: tema.putih,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 14,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: tema.teksRedup,
    marginBottom: 3,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: tema.teks,
  },
  divider: {
    height: 1,
    backgroundColor: tema.garisHalus,
  },

  // Keluar
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 15,
    borderRadius: 14,
    marginTop: 28,
    gap: 8,
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "bold",
  },
  footer: {
    textAlign: "center",
    color: tema.teksRedup,
    fontSize: 12,
    marginTop: 28,
  },
});