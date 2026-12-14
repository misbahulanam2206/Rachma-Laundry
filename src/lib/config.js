export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const APP_CONFIG = {
  appName: "Rachma Laundry Management System",
  brandName: "Rachma Laundry",
  domain: "rachmalaundrymart.my.id",
  defaultCurrency: "IDR",
  roles: {
    ADMIN: "admin",
    KASIR: "kasir",
    PELANGGAN: "pelanggan",
  },
  orderStatuses: [
    "Diterima",
    "Diproses",
    "Siap Diambil",
    "Selesai",
  ],
};

const config = {
  apiUrl: API_URL,
  ...APP_CONFIG,
};

export default config;