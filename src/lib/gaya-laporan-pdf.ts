// Gaya (CSS) untuk PDF laporan iuran. Dipakai oleh lib/laporan-pdf.ts
export const gayaLaporanPdf = `
  body { font-family: Arial, sans-serif; color: #111827; padding: 24px; }
  h1 { font-size: 20px; margin: 0 0 4px; color: #166534; }
  h2 { font-size: 14px; margin: 18px 0 8px; }
  table { width: 100%; border-collapse: collapse; }
  .sub { color: #6B7280; font-size: 12px; margin-bottom: 16px; }
  .ringkas { margin-bottom: 20px; }
  .ringkas td { padding: 8px 10px; border: 1px solid #E5E7EB; font-size: 13px; }
  .ringkas td:first-child { background: #F0FDF4; width: 45%; }
  .daftar th, .daftar td { border: 1px solid #E5E7EB; padding: 6px 8px; font-size: 12px; text-align: left; }
  .daftar th { background: #166534; color: #FFFFFF; }
  .kosong { color: #6B7280; font-size: 12px; }
  .foot { margin-top: 24px; font-size: 10px; color: #9CA3AF; }
`;