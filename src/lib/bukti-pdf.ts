import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import type { Pembayaran, Rumah } from "../types/rumah";
import { rupiah } from "./format";

type DataBukti = {
  rumah: Rumah;
  pembayaran: Pembayaran;
  totalBayar: number;
  tunggakan: number;
};

// Supaya nama atau alamat yang mengandung simbol seperti < atau & tidak merusak PDF
const aman = (teks: string) =>
  teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const buatHtml = ({
  rumah,
  pembayaran,
  totalBayar,
  tunggakan,
}: DataBukti) => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      body {
        font-family: Helvetica, Arial, sans-serif;
        color: #183B2A;
        padding: 24px;
      }
      .brand {
        font-size: 28px;
        font-weight: bold;
        color: #16834A;
        text-align: center;
        margin: 0;
      }
      .subtitle {
        font-size: 12px;
        color: #64748B;
        text-align: center;
        margin: 5px 0 0 0;
      }
      .divider {
        border-bottom: 1px dashed #DCE7DE;
        margin: 16px 0;
      }
      .label {
        font-size: 11px;
        color: #64748B;
        margin: 10px 0 0 0;
      }
      .value {
        font-size: 13px;
        font-weight: 600;
        margin: 4px 0 0 0;
      }
      .total {
        font-size: 25px;
        font-weight: bold;
        color: #16834A;
        margin: 7px 0 0 0;
      }
      .footer {
        font-size: 11px;
        color: #64748B;
        text-align: center;
        margin-top: 17px;
      }
    </style>
  </head>
  <body>
    <p class="brand">BINLOG</p>
    <p class="subtitle">Bukti Pembayaran Iuran Sampah</p>

    <div class="divider"></div>

    <p class="label">Nama Kepala Keluarga</p>
    <p class="value">${aman(rumah.nama)}</p>

    <p class="label">Alamat</p>
    <p class="value">${aman(rumah.alamat)}, ${aman(rumah.rt)}</p>

    <p class="label">Tanggal Pembayaran</p>
    <p class="value">${aman(pembayaran.tanggal)}</p>

    <div class="divider"></div>

    <p class="label">Nominal Pembayaran</p>
    <p class="total">${rupiah(pembayaran.nominal)}</p>

    <div class="divider"></div>

    <p class="label">Total Sudah Dibayar Bulan Ini</p>
    <p class="value">${rupiah(totalBayar)}</p>

    <p class="label">Sisa Tagihan</p>
    <p class="value">${rupiah(tunggakan)}</p>

    <p class="footer">Terima kasih telah membayar iuran sampah.</p>
  </body>
</html>
`;

// HP: membuat file PDF lalu membuka menu bagikan.
// Web: membuka jendela cetak browser (pilih "Save as PDF").
export async function bagikanBuktiPdf(data: DataBukti) {
  const html = buatHtml(data);

  if (Platform.OS === "web") {
    await Print.printAsync({ html });
    return;
  }

  // Ukuran halaman (dalam poin) dibuat pendek seperti struk, supaya tidak
  // banyak ruang kosong. Kalau isi terpotong ke halaman 2, naikkan height.
  const { base64 } = await Print.printToFileAsync({
    html,
    width: 420,
    height: 400,
    base64: true,
  });

  if (!base64) {
    throw new Error("PDF gagal dibuat.");
  }

  // File hasil printToFileAsync di Android (Expo Go) tidak boleh dibaca,
  // jadi PDF ditulis ulang dari isinya (base64) ke folder dokumen aplikasi,
  // lalu salinan itu yang dibagikan.
  const isi = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const tujuan = new File(Paths.document, "bukti-pembayaran.pdf");
  if (tujuan.exists) tujuan.delete();
  tujuan.create();
  tujuan.write(isi);

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Fitur berbagi tidak tersedia di perangkat ini.");
  }

  await Sharing.shareAsync(tujuan.uri, {
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
    dialogTitle: "Bagikan Bukti Pembayaran",
  });
}