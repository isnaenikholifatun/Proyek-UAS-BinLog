import { StyleSheet } from "react-native";

// Style yang dipakai lebih dari satu komponen rumah (nilai sama persis dengan aslinya)
export const gayaBersama = StyleSheet.create({
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 12,
    alignItems: "center",
  },
  emptyText: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
  mapNote: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 17,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 16,
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#183B2A",
    marginBottom: 18,
  },
  modalDescription: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#183B2A",
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 9,
    padding: 12,
    marginBottom: 14,
    color: "#183B2A",
  },
  saveButton: {
    backgroundColor: "#16834A",
    padding: 14,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 5,
  },
  cancelButton: {
    padding: 13,
    alignItems: "center",
    marginTop: 5,
  },
  cancelText: {
    color: "#64748B",
    fontWeight: "600",
  },
});