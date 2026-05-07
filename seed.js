export const seedStores = [
  { id: "sabin", name: "Sabin_Kosmetikalari", short: "SK" },
  { id: "laroche", name: "MK_La Roche Posay", short: "MK" },
  { id: "cerave", name: "MK_CeraVE", short: "MK" },
  { id: "bioderma", name: "MK_Bioderma", short: "MK" },
  { id: "madin", name: "MADIN_KOSMETIKA_UZ", short: "MK" },
  { id: "dermalux", name: "DermaLux Market", short: "DM" },
  { id: "dermalux-laroche", name: "DermaLux_La Roche Posay", short: "DM" },
  { id: "dermacol", name: "DERMACOL by ILDAN", short: "DI" },
  { id: "domkomfort", name: "Дом&Комфорт", short: "DK" },
  { id: "beautyhouse", name: "Beauty_House", short: "BH" },
  { id: "dior", name: "Dior COSMETICS", short: "DC" }
];

export const seedUsers = [
  { id: "boss", name: "Boss", username: "boss", password: "2026", role: "boss" },
  { id: "manager-ildana", name: "Ildana", username: "ildana", password: "1111", role: "manager" },
  { id: "manager-feruza", name: "Feruza", username: "feruza", password: "2222", role: "manager" }
];

export const seedAccess = [
  { user_id: "manager-ildana", store_id: "sabin" },
  { user_id: "manager-ildana", store_id: "cerave" },
  { user_id: "manager-ildana", store_id: "madin" },
  { user_id: "manager-ildana", store_id: "dermacol" },
  { user_id: "manager-ildana", store_id: "beautyhouse" },
  { user_id: "manager-feruza", store_id: "laroche" },
  { user_id: "manager-feruza", store_id: "bioderma" },
  { user_id: "manager-feruza", store_id: "dermalux" },
  { user_id: "manager-feruza", store_id: "dermalux-laroche" },
  { user_id: "manager-feruza", store_id: "domkomfort" },
  { user_id: "manager-feruza", store_id: "dior" }
];
