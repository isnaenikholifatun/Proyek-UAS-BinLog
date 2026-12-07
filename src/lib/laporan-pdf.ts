import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { gayaLaporanPdf } from "./gaya-laporan-pdf";

export type BagianPdf = {
  judul: string;
  kolom: string[];
  baris: string[][];
};

// Supaya nama atau alamat yang mengandung simbol seperti < atau & tidak merusak PDF
const aman = (teks: string) =>
  teks.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const tabelBagian = (b: BagianPdf) => {
  if (b.baris.length === 0) {
    return `<h2>${aman(b.judul)}</h2><div class="kosong">Tidak ada data.</div>`;
  }

  const kepala = b.kolom.map((k) => `<th>${aman(k)}</th>`).join("");
  const isi = b.baris
    .map((r) => `<tr>${r.map((c) => `<td>${aman(c)}</td>`).join("")}</tr>`)
    .join("");

  return `<h2>${aman(b.judul)}</h2>
    <table class="daftar"><tr>${kepala}</tr>${isi}</table>`;
};

export const bangunHtml = (
  judul: string,
  subjudul: string,
  ringkasan: [string, string][],
  bagian: BagianPdf[],
) => `<html>
<head>
  <meta charset="utf-8" />
  <style>${gayaLaporanPdf}</style>
</head>
<body>
  <h1>${aman(judul)}</h1>
  <div class="sub">${aman(subjudul)}</div>
  <table class="ringkas">
    ${ringkasan
      .map(([k, v]) => `<tr><td>${aman(k)}</td><td><b>${aman(v)}</b></td></tr>`)
      .join("")}
  </table>
  ${bagian.map(tabelBagian).join("")}
  <div class="foot">Dibuat dengan BinLog pada ${aman(new Date().toLocaleString("id-ID"))}</div>
</body>
</html>`;

// HP: membuat PDF lalu membuka menu bagikan (caranya sama dengan lib/bukti-pdf.ts).
// Web: membuka jendela cetak browser (pilih "Save as PDF").
export async function bagikanPdf(html: string, judulDialog: string) {
  if (Platform.OS === "web") {
    await Print.printAsync({ html });
    return;
  }

  const { base64 } = await Print.printToFileAsync({ html, base64: true });

  if (!base64) {
    throw new Error("PDF gagal dibuat.");
  }

  // File hasil printToFileAsync di Android (Expo Go) tidak boleh dibaca,
  // jadi PDF ditulis ulang ke folder dokumen aplikasi lalu salinan itu dibagikan.
  const isi = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const tujuan = new File(Paths.document, "laporan-iuran.pdf");
  if (tujuan.exists) tujuan.delete();
  tujuan.create();
  tujuan.write(isi);

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Fitur berbagi tidak tersedia di perangkat ini.");
  }

  await Sharing.shareAsync(tujuan.uri, {
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
    dialogTitle: judulDialog,
  });
}