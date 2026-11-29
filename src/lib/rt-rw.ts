// Alat bantu kecil untuk membaca RT/RW dan inisial nama rumah.

// Mengambil nomor RT dan RW dari teks seperti "RT 05 / RW 01" atau "RT 01/RW 02"
export const uraiRtRw = (teks: string) => {
  const rt = teks.match(/RT\s*0*(\d+)/i)?.[1];
  const rw = teks.match(/RW\s*0*(\d+)/i)?.[1];

  return {
    rtNo: rt ? String(Number(rt)).padStart(2, "0") : "-",
    rwNo: rw ? String(Number(rw)).padStart(2, "0") : "-",
  };
};

// Huruf pertama nama (tanpa awalan Pak/Bapak/Bu/Ibu) untuk lingkaran avatar
export const inisial = (nama: string) =>
  (nama.replace(/^(pak|bapak|bu|ibu|mie)\s+/i, "").trim()[0] ?? "?").toUpperCase();