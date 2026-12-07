import { StyleSheet } from "react-native";
import { tema } from "../../constants/tema-binlog";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F5",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  // Bagian atas hijau
  hero: {
    backgroundColor: tema.hijau,
    alignItems: "center",
    paddingTop: 122,
    paddingBottom: 100, // atur ini untuk naik/turunnya kartu
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
    overflow: "hidden",
  },
  circleBesar: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(255,255,255,0.1)",
    top: -70,
    right: -60,
  },
  circleKecil: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: -40,
    left: -30,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 26,
    backgroundColor: tema.putih,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  logoIcon: {
    fontSize: 46,
    color: tema.hijau,
  },
  appName: {
    fontSize: 34,
    fontWeight: "bold",
    color: tema.putih,
    marginTop: 16,
    letterSpacing: 0.5,
  },
  tagline: {
    color: "#D1FAE5",
    fontSize: 13,
    marginTop: 4,
  },

  // Kartu login, menimpa bagian hijau
  card: {
    backgroundColor: tema.putih,
    marginHorizontal: 22,
    marginTop: -42,
    padding: 24,
    borderRadius: 22,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  title: {
    fontSize: 23,
    fontWeight: "bold",
    color: tema.teks,
  },
  subtitle: {
    fontSize: 13,
    color: tema.teksRedup,
    marginTop: 7,
    marginBottom: 22,
    lineHeight: 19,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: tema.teks,
    marginBottom: 8,
  },
  kotak: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 17,
  },
  kotakFokus: {
    borderColor: tema.hijau,
    backgroundColor: tema.putih,
  },
  kotakError: {
    borderColor: tema.merah,
  },
  ikonInput: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    color: tema.teks,
  },
  errorText: {
    color: tema.merah,
    fontSize: 12,
    marginTop: -12,
    marginBottom: 14,
  },
  loginButton: {
    flexDirection: "row",
    backgroundColor: tema.hijau,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 6,
    shadowColor: tema.hijau,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  loginButtonOff: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: tema.putih,
    fontWeight: "bold",
    fontSize: 15,
  },
  footer: {
    color: tema.teksRedup,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 20,
  },
  version: {
    textAlign: "center",
    color: tema.teksRedup,
    fontSize: 11,
    marginTop: 22,
  },
});