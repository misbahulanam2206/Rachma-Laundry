// Metode pembayaran / pengiriman (sesuaikan dengan kebutuhan aplikasi kamu)
export const METODE = [
  { value: "antar-jemput", label: "Antar Jemput" },
  { value: "ambil-sendiri", label: "Ambil Sendiri" },
  { value: "tunai", label: "Tunai" },
  { value: "transfer", label: "Transfer / E-Wallet" },
];

// Langkah status progres pesanan laundry (sesuaikan dengan status di sistem kamu)
export const STATUS_STEPS = [
  "Diterima",
  "Dicuci",
  "Disetrika",
  "Siap Diambil",
  "Selesai",
];

// Daftar nama bulan untuk laporan
export const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];