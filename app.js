const defaultStores = [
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

const defaultProducts = {
  sabin: [],
  laroche: [],
  cerave: [],
  bioderma: [],
  madin: [],
  dermalux: [],
  "dermalux-laroche": [],
  dermacol: [],
  domkomfort: [],
  beautyhouse: [],
  dior: []
};

const defaultTransactions = [];

const defaultHistoricalMonthlyArchive = {
  sabin: {},
  laroche: {},
  cerave: {},
  bioderma: {},
  madin: {},
  dermalux: {},
  "dermalux-laroche": {},
  dermacol: {},
  domkomfort: {},
  beautyhouse: {},
  dior: {}
};

const menuItems = [
  { key: "supply", label: "Ta'minlashlar" },
  { key: "return", label: "Vozvratlar" },
  { key: "report", label: "Hisobot" },
  { key: "overallReport", label: "Umumiy hisobot" },
  { key: "managers", label: "Menejerlar" },
  { key: "products", label: "Mahsulotlar" }
];

const CASH_EDIT_CODE = "2026";
const PRODUCT_EDIT_SESSION_KEY = "uzum-product-edit-until";
const STORES_STORAGE_KEY = "uzum-stores-v7";
const PRODUCTS_STORAGE_KEY = "uzum-products-v7";
const TRANSACTIONS_STORAGE_KEY = "uzum-transactions-v7";
const CASH_STORAGE_KEY = "uzum-cash-v3";
const CASH_MONTH_STORAGE_KEY = "uzum-cash-by-store-month-v3";
const ARCHIVE_STORAGE_KEY = "uzum-historical-archive-v3";
const USERS_STORAGE_KEY = "uzum-users-v2";
const CURRENT_USER_SESSION_KEY = "uzum-current-user-v2";
const API_BASE_URL = window.location.protocol.startsWith("http")
  ? `${window.location.origin}/api`
  : "http://localhost:4000/api";
const API_TOKEN_SESSION_KEY = "uzum-api-token-v1";
const API_USER_SESSION_KEY = "uzum-api-user-v1";

const defaultUsers = [
  {
    id: "boss",
    name: "Boss",
    username: "boss",
    password: "2026",
    role: "boss",
    storeIds: []
  },
  {
    id: "manager-ildana",
    name: "Ildana",
    username: "ildana",
    password: "1111",
    role: "manager",
    storeIds: ["sabin", "cerave", "madin", "dermacol", "beautyhouse"]
  },
  {
    id: "manager-feruza",
    name: "Feruza",
    username: "feruza",
    password: "2222",
    role: "manager",
    storeIds: ["laroche", "bioderma", "dermalux", "dermalux-laroche", "domkomfort", "dior"]
  }
];

let stores = loadState(STORES_STORAGE_KEY, defaultStores);
let productsByStore = loadState(PRODUCTS_STORAGE_KEY, defaultProducts);
let transactions = loadState(TRANSACTIONS_STORAGE_KEY, defaultTransactions);
let cashByStore = loadState(CASH_STORAGE_KEY, {});
let cashByStoreMonth = loadState(CASH_MONTH_STORAGE_KEY, {});
let historicalArchiveByStore = loadState(ARCHIVE_STORAGE_KEY, defaultHistoricalMonthlyArchive);
let users = loadState(USERS_STORAGE_KEY, defaultUsers);
let currentUserId = loadSessionState(CURRENT_USER_SESSION_KEY, "boss");
let authToken = loadPersistedState(API_TOKEN_SESSION_KEY, "");
let sessionUser = loadPersistedJson(API_USER_SESSION_KEY, null);
let authReady = false;
let currentView = "supply";
let selectedStoreId = stores[0]?.id || "";
let formMessage = "";
let modalMode = "entry";
let productDraftRows = 1;
let productDraftData = [createEmptyProductRow()];
let sharedTransactionDate = todayString();
let transactionDraftRows = 1;
let transactionDraftData = [createEmptyTransactionRow()];
let selectedYearKey = "";
let selectedMonthKey = "";
let selectedDayKey = "";
let drilldownDayKey = "";
let cashEditState = {};
let editingDayKey = "";
let editingManagerName = "Ildana";
let aggregateDraft = { year: "", month: "", amount: "" };
let editingProductCode = "";
let editingUserId = "";

const menuEl = document.getElementById("menu");
const storeListEl = document.getElementById("storeList");
const addStoreBtn = document.getElementById("addStoreBtn");
const accountCard = document.getElementById("accountCard");
const sidebarTools = document.getElementById("sidebarTools");
const managerHead = document.getElementById("managerHead");
const managerListEl = document.getElementById("managerList");
const openEntryBtn = document.getElementById("openEntryBtn");
const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");
const formKicker = document.getElementById("formKicker");
const formTitle = document.getElementById("formTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const dynamicForm = document.getElementById("dynamicForm");
const formMessageEl = document.getElementById("formMessage");
const statsPanel = document.getElementById("statsPanel");
const statsTitle = document.getElementById("statsTitle");
const statsGrid = document.getElementById("statsGrid");
const tableKicker = document.getElementById("tableKicker");
const tableTitle = document.getElementById("tableTitle");
const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const listBackBtn = document.getElementById("listBackBtn");
const detailPanel = document.getElementById("detailPanel");
const detailTitle = document.getElementById("detailTitle");
const detailHead = document.getElementById("detailHead");
const detailBody = document.getElementById("detailBody");
const backToListBtn = document.getElementById("backToListBtn");
const editDayBtn = document.getElementById("editDayBtn");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeModalBtn = document.getElementById("closeModalBtn");
const listPanel = tableBody.closest(".panel");

ensureState();

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) return Array.isArray(parsed) && parsed.length ? parsed : structuredClone(fallback);
    return parsed && typeof parsed === "object" ? parsed : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function loadSessionState(key, fallback) {
  try {
    return sessionStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function loadSessionJson(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadPersistedState(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return raw;
  } catch {}
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function loadPersistedJson(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveSessionState(key, value) {
  try {
    sessionStorage.setItem(key, value);
  } catch {}
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function saveSessionJson(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Saytni http://localhost:4000 yoki server linkidan oching.");
  }

  if (!response.ok) {
    let message = "So'rovda xatolik";
    try {
      const errorBody = await response.json();
      if (errorBody?.message) message = errorBody.message;
    } catch {}
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

function managerUserByName(name) {
  return users.find((user) => user.name === name);
}

async function fetchStorePayload(storeId) {
  const [products, storeTransactions, cashRows, archiveRows] = await Promise.all([
    apiRequest(`/products/${storeId}`),
    apiRequest(`/transactions/${storeId}`),
    apiRequest(`/reports/cash/${storeId}`),
    apiRequest(`/reports/archive/${storeId}`)
  ]);

  return { products, storeTransactions, cashRows, archiveRows };
}

async function hydrateFromBackend() {
  if (!authToken || !sessionUser) return;

  const storeRows = await apiRequest("/stores");
  stores = storeRows.map((store) => ({
    id: store.id,
    name: store.name,
    short: store.short
  }));

  users = sessionUser.role === "boss"
    ? [
        sessionUser,
        ...(await apiRequest("/managers")).map((user) => ({
          ...user,
          role: "manager",
          storeIds: user.storeIds || []
        }))
      ]
    : [sessionUser];

  productsByStore = {};
  transactions = [];
  cashByStore = {};
  cashByStoreMonth = {};
  historicalArchiveByStore = {};

  const payloads = await Promise.all(stores.map(async (store) => ({
    storeId: store.id,
    ...(await fetchStorePayload(store.id))
  })));

  payloads.forEach(({ storeId, products, storeTransactions, cashRows, archiveRows }) => {
    productsByStore[storeId] = products.map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
      price: Number(item.price || 0),
      image: item.image_url || "",
      qty: Number(item.base_qty || 0)
    }));

    transactions.push(...storeTransactions.map((item) => ({
      id: item.id,
      storeId: item.store_id,
      type: item.type,
      manager: item.manager || sessionUser.name,
      date: item.date,
      code: item.product_code,
      qty: Number(item.qty || 0),
      price: Number(item.price || 0)
    })));

    cashRows.forEach((item) => {
      cashByStoreMonth[cashKey(storeId, `${item.year}-${item.month}`)] = Number(item.amount || 0);
    });

    cashByStore[storeId] = 0;
    historicalArchiveByStore[storeId] ||= {};
    archiveRows.forEach((item) => {
      historicalArchiveByStore[storeId][item.year] ||= {};
      historicalArchiveByStore[storeId][item.year][item.month] ||= { supply: 0, return: 0, cash: 0 };
      historicalArchiveByStore[storeId][item.year][item.month][item.type] = Number(item.amount || 0);
    });
  });

  currentUserId = sessionUser.id;
  saveSessionState(CURRENT_USER_SESSION_KEY, currentUserId);
  selectedStoreId = accessibleStores()[0]?.id || stores[0]?.id || "";
  authReady = true;
  saveState();
}

function getProductEditUntil() {
  try {
    return Number(sessionStorage.getItem(PRODUCT_EDIT_SESSION_KEY) || 0);
  } catch {
    return 0;
  }
}

function setProductEditUntil(timestamp) {
  try {
    sessionStorage.setItem(PRODUCT_EDIT_SESSION_KEY, String(timestamp));
  } catch {}
}

function hasProductEditAccess() {
  return Date.now() < getProductEditUntil();
}

function ensureProductEditAccess() {
  if (hasProductEditAccess()) return true;
  const enteredCode = window.prompt("Tahrirlash kodi");
  if (enteredCode !== CASH_EDIT_CODE) {
    if (enteredCode !== null) window.alert("Kod noto'g'ri");
    return false;
  }
  setProductEditUntil(Date.now() + 60 * 60 * 1000);
  return true;
}

function saveState() {
  localStorage.setItem(STORES_STORAGE_KEY, JSON.stringify(stores));
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(productsByStore));
  localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
  localStorage.setItem(CASH_STORAGE_KEY, JSON.stringify(cashByStore));
  localStorage.setItem(CASH_MONTH_STORAGE_KEY, JSON.stringify(cashByStoreMonth));
  localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(historicalArchiveByStore));
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function currentUser() {
  return sessionUser || users.find((user) => user.id === currentUserId) || users[0];
}

function isBoss() {
  return currentUser()?.role === "boss";
}

function accessibleStores() {
  if (isBoss()) return stores;
  const allowed = new Set(currentUser()?.storeIds || []);
  return stores.filter((store) => allowed.has(store.id));
}

function canEditCash() {
  return isBoss();
}

function ensureState() {
  if (!authReady && !authToken) return;
  if (!Array.isArray(stores)) stores = [];
  if (!productsByStore || typeof productsByStore !== "object") productsByStore = {};
  if (!Array.isArray(transactions)) transactions = [];
  if (!Array.isArray(users) || !users.length) users = structuredClone(defaultUsers);
  if (!cashByStore || typeof cashByStore !== "object") cashByStore = {};
  if (!cashByStoreMonth || typeof cashByStoreMonth !== "object") cashByStoreMonth = {};
  if (!historicalArchiveByStore || typeof historicalArchiveByStore !== "object") historicalArchiveByStore = {};
  stores.forEach((store) => {
    if (!Array.isArray(productsByStore[store.id])) productsByStore[store.id] = [];
    if (typeof cashByStore[store.id] !== "number") cashByStore[store.id] = 0;
    if (!historicalArchiveByStore[store.id] || typeof historicalArchiveByStore[store.id] !== "object") {
      historicalArchiveByStore[store.id] = {};
    }
  });
  users = users.map((user) => ({
    ...user,
    storeIds: Array.isArray(user.storeIds) ? user.storeIds.filter((id) => stores.some((store) => store.id === id)) : []
  }));
  if (!currentUserId || !users.some((user) => user.id === currentUserId)) currentUserId = "boss";
  saveSessionState(CURRENT_USER_SESSION_KEY, currentUserId);
  if (!isBoss() && (currentView === "report" || currentView === "overallReport" || currentView === "managers")) currentView = "supply";
  const visibleStores = accessibleStores();
  if (!selectedStoreId || !visibleStores.some((store) => store.id === selectedStoreId)) {
    selectedStoreId = visibleStores[0]?.id || (isBoss() ? stores[0]?.id || "" : "");
  }
  if (authReady) saveState();
}

function money(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value);
}

function monthKeyFromDate(date) {
  const [, month, year] = date.split(".");
  return `${year}-${month}`;
}

function monthLabelFromKey(key) {
  const labels = {
    "01": "Yanvar",
    "02": "Fevral",
    "03": "Mart",
    "04": "Aprel",
    "05": "May",
    "06": "Iyun",
    "07": "Iyul",
    "08": "Avgust",
    "09": "Sentabr",
    "10": "Oktabr",
    "11": "Noyabr",
    "12": "Dekabr"
  };
  const [year, month] = key.split("-");
  return `${labels[month] || month} ${year}`;
}

function dateValueFromString(date) {
  const [day, month, year] = date.split(".").map(Number);
  return new Date(year, month - 1, day).getTime();
}

function selectedStore() {
  return stores.find((store) => store.id === selectedStoreId) || stores[0];
}

function currentProducts() {
  return productsByStore[selectedStoreId] || [];
}

function currentTransactions() {
  return transactions.filter((item) => item.storeId === selectedStoreId);
}

function buildStoreYearMap(storeId) {
  const result = structuredClone(historicalArchiveByStore[storeId] || {});
  transactionsForStore(storeId).forEach((item) => {
    const year = item.date.split(".")[2];
    const month = item.date.split(".")[1];
    result[year] ||= {};
    result[year][month] ||= { supply: 0, return: 0, cash: 0 };
    const amount = item.qty * item.price;
    if (item.type === "supply") result[year][month].supply += amount;
    if (item.type === "return") result[year][month].return += amount;
  });
  Object.entries(cashByStoreMonth).forEach(([key, value]) => {
    const [storeKey, yearMonth] = key.split("__");
    if (storeKey !== storeId || !yearMonth) return;
    const [year, month] = yearMonth.split("-");
    result[year] ||= {};
    result[year][month] ||= { supply: 0, return: 0, cash: 0 };
    result[year][month].cash = Number(value || 0);
  });
  return result;
}

function yearSummariesForSelectedStore() {
  const map = buildStoreYearMap(selectedStoreId);
  return Object.entries(map)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, months]) => {
      const monthList = Object.values(months);
      const supply = monthList.reduce((sum, item) => sum + Number(item.supply || 0), 0);
      const returnSum = monthList.reduce((sum, item) => sum + Number(item.return || 0), 0);
      const cash = monthList.reduce((sum, item) => sum + Number(item.cash || 0), 0);
      return { year, supply, return: returnSum, cash, balance: supply - returnSum - cash };
    });
}

function monthRowsForSelectedYear() {
  const map = buildStoreYearMap(selectedStoreId);
  const months = map[selectedYearKey] || {};
  return Object.entries(months)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([month, values]) => ({
      key: `${selectedYearKey}-${month}`,
      month,
      label: monthLabelFromKey(`${selectedYearKey}-${month}`),
      supply: Number(values.supply || 0),
      return: Number(values.return || 0),
      cash: Number(values.cash || 0),
      balance: Number(values.supply || 0) - Number(values.return || 0) - Number(values.cash || 0)
    }));
}

function liveMonthTransactions() {
  return filteredTransactionsForView().filter((item) => {
    const year = item.date.split(".")[2];
    const month = item.date.split(".")[1];
    return year === selectedYearKey && month === selectedMonthKey;
  });
}

function monthlySummary(items) {
  const summaryMap = new Map();
  items.forEach((item) => {
    const key = monthKeyFromDate(item.date);
    const amount = item.qty * item.price;
    const current = summaryMap.get(key) || { supply: 0, return: 0 };
    if (item.type === "supply") current.supply += amount;
    if (item.type === "return") current.return += amount;
    summaryMap.set(key, current);
  });
  return Array.from(summaryMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, values]) => ({
      key,
      label: monthLabelFromKey(key),
      supply: values.supply,
      return: values.return,
      balance: values.supply - values.return
    }));
}

function filteredTransactionsForView() {
  if (currentView === "supply") return currentTransactions().filter((item) => item.type === "supply");
  if (currentView === "return") return currentTransactions().filter((item) => item.type === "return");
  return currentTransactions();
}

function transactionsForStore(storeId) {
  return transactions.filter((item) => item.storeId === storeId);
}

function storeSummary(storeId) {
  const storeTransactions = transactionsForStore(storeId);
  const supplySum = storeTransactions
    .filter((item) => item.type === "supply")
    .reduce((sum, item) => sum + item.qty * item.price, 0);
  const returnSum = storeTransactions
    .filter((item) => item.type === "return")
    .reduce((sum, item) => sum + item.qty * item.price, 0);
  const supplyQty = storeTransactions
    .filter((item) => item.type === "supply")
    .reduce((sum, item) => sum + item.qty, 0);
  const returnQty = storeTransactions
    .filter((item) => item.type === "return")
    .reduce((sum, item) => sum + item.qty, 0);
  return {
    supplySum,
    returnSum,
    balanceSum: supplySum - returnSum,
    balanceQty: supplyQty - returnQty
  };
}

function overallReportSummary() {
  return stores.map((store) => ({
    store,
    cash: storeCashTotal(store.id),
    ...storeSummary(store.id)
  }));
}

function cashKey(storeId, monthKey) {
  return `${storeId}__${monthKey}`;
}

function monthCashValue(storeId, monthKey) {
  return Number(cashByStoreMonth[cashKey(storeId, monthKey)] || 0);
}

function storeCashTotal(storeId) {
  return Object.entries(cashByStoreMonth).reduce((sum, [key, value]) => (
    key.startsWith(`${storeId}__`) ? sum + Number(value || 0) : sum
  ), 0);
}

function hasSavedMonthCash(storeId, monthKey) {
  return Object.prototype.hasOwnProperty.call(cashByStoreMonth, cashKey(storeId, monthKey));
}

function renderCashEditor(storeId, monthKey) {
  if (!canEditCash()) {
    return `<div>${money(monthCashValue(storeId, monthKey))}</div>`;
  }
  const key = cashKey(storeId, monthKey);
  const savedValue = monthCashValue(storeId, monthKey);
  const editable = cashEditState[key] || !hasSavedMonthCash(storeId, monthKey);
  return `
    <div class="cash-editor">
      <input class="cash-input" data-month-cash-input="${monthKey}" type="number" step="0.01" min="0" value="${savedValue}" ${editable ? "" : "disabled"}>
      <button class="${editable ? "primary-btn cash-action-btn" : "secondary-btn cash-action-btn"}" data-month-cash-action="${editable ? "save" : "edit"}" data-month-cash-key="${monthKey}" type="button">
        ${editable ? "Saqlash" : "Tahrirlash"}
      </button>
    </div>
  `;
}

function productByCode(code) {
  return currentProducts().find((item) => item.code === code);
}

function productFlowTotals(code) {
  const related = currentTransactions().filter((item) => item.code === code);
  const inQty = related.filter((item) => item.type === "supply").reduce((sum, item) => sum + item.qty, 0);
  const outQty = related.filter((item) => item.type === "return").reduce((sum, item) => sum + item.qty, 0);
  return { inQty, outQty };
}

function productDisplayQty(product) {
  const { inQty, outQty } = productFlowTotals(product.code);
  return Number(product.qty || 0) + inQty - outQty;
}

function createField(label, html, wide = false) {
  return `<div class="field ${wide ? "field-wide" : ""}"><label>${label}</label>${html}</div>`;
}

function todayString() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

function toInputDate(date) {
  if (!date || !date.includes(".")) return "";
  const [day, month, year] = date.split(".");
  return `${year}-${month}-${day}`;
}

function fromInputDate(value) {
  if (!value || !value.includes("-")) return value;
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function createEmptyTransactionRow() {
  return { search: "", code: "", qty: 1, date: sharedTransactionDate || todayString() };
}

function createEmptyProductRow() {
  return { code: "", name: "", price: "", image: "", qty: "" };
}

function findStoreProducts(query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return currentProducts().slice(0, 8);
  return currentProducts()
    .filter((item) => item.code.toLowerCase().includes(normalized) || item.name.toLowerCase().includes(normalized))
    .slice(0, 8);
}

function openModal(mode = "entry") {
  modalMode = mode;
  formMessage = "";
  if (mode === "entry" && (currentView === "supply" || currentView === "return")) {
    transactionDraftRows = 1;
    sharedTransactionDate = todayString();
    transactionDraftData = [createEmptyTransactionRow()];
  }
  if (mode === "entry" && currentView === "products") {
    productDraftRows = 1;
    productDraftData = [createEmptyProductRow()];
  }
  if (mode === "aggregateEntry") {
    aggregateDraft = { year: selectedYearKey || "2026", month: selectedMonthKey || "01", amount: "" };
  }
  renderForm();
  modalBackdrop.classList.remove("hidden");
}

function closeModal() {
  if (modalMode === "login" && (!authToken || !sessionUser || !authReady)) return;
  modalBackdrop.classList.add("hidden");
  formMessage = "";
  formMessageEl.textContent = "";
  if (modalMode === "manager") editingUserId = "";
}

function renderAccountCard() {
  const user = currentUser();
  const visibleStoreCount = accessibleStores().length;
  accountCard.innerHTML = `
    <div class="account-name">${user?.name || "Boss"}</div>
    <div class="account-role">${isBoss() ? "Boss panel" : "Manager panel"}</div>
    <div class="account-meta">${isBoss() ? `${stores.length} ta do'kon` : `${visibleStoreCount} ta biriktirilgan do'kon`}</div>
  `;
}

function renderSidebarTools() {
  const buttons = [];
  if (authToken) {
    buttons.push('<button class="sidebar-tool-btn" id="logoutBtn" type="button">Chiqish</button>');
  }
  sidebarTools.innerHTML = buttons.join("");
  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    resetApiSession();
    await initializeApp();
  });
}

function renderMenu() {
  const visibleMenuItems = isBoss()
    ? menuItems
    : menuItems.filter((item) => ["supply", "return", "products"].includes(item.key));
  menuEl.innerHTML = visibleMenuItems.map((item) => `
    <button class="menu-item ${item.key === currentView ? "active" : ""}" data-view="${item.key}" type="button">${item.label}</button>
  `).join("");
  menuEl.querySelectorAll(".menu-item").forEach((button) => {
    button.addEventListener("click", () => {
      currentView = button.dataset.view;
      selectedYearKey = "";
      selectedMonthKey = "";
      selectedDayKey = "";
      drilldownDayKey = "";
      formMessage = "";
      safeRender();
    });
  });
}

function renderStores() {
  const visibleStores = accessibleStores();
  addStoreBtn.style.display = isBoss() ? "inline-flex" : "none";
  storeListEl.innerHTML = visibleStores.map((store) => `
    <button class="store-item ${store.id === selectedStoreId ? "active" : ""}" data-store-id="${store.id}" type="button">
      <div class="store-avatar">${store.short}</div>
      <div class="store-name">${store.name}</div>
    </button>
  `).join("");
  storeListEl.querySelectorAll(".store-item").forEach((button) => {
    button.addEventListener("click", () => {
      selectedStoreId = button.dataset.storeId;
      selectedYearKey = "";
      selectedMonthKey = "";
      selectedDayKey = "";
      drilldownDayKey = "";
      formMessage = "";
      safeRender();
    });
  });
}

function renderManagers() {
  managerHead.style.display = "none";
  managerListEl.style.display = "none";
  managerListEl.innerHTML = "";
}

function renderHeader() {
  const user = currentUser();
  const prefix = isBoss() ? "Boss bo'yicha" : `${user.name} uchun`;
  const titles = {
    supply: { prefix, main: "ta'minlash" },
    return: { prefix, main: "vozvrat" },
    report: { prefix, main: "hisobot" },
    overallReport: { prefix: "Boss uchun", main: "umumiy hisobot" },
    managers: { prefix: "Boss uchun", main: "menejerlar" },
    products: { prefix, main: "mahsulotlar" }
  };
  const subtitles = {
    supply: "",
    return: "",
    report: "",
    overallReport: "",
    managers: "",
    products: ""
  };
  const title = titles[currentView];
  pageTitle.textContent = `${title.prefix} ${title.main}`;
  pageSubtitle.textContent = subtitles[currentView];
  openEntryBtn.style.display = currentView === "overallReport" ? "none" : "inline-flex";
  openEntryBtn.textContent = currentView === "managers"
    ? "Yangi menejer qo'shish"
    : currentView === "products"
    ? "Yangi mahsulot qo'shish"
    : (currentView === "supply" || currentView === "return") && !selectedMonthKey
      ? (currentView === "supply" ? "Oyga ta'minlash summasi" : "Oyga vozvrat summasi")
    : currentView === "report" || currentView === "overallReport"
      ? "Hisobot rejimi"
      : currentView === "supply"
        ? "Yangi ta'minlash"
        : "Yangi vozvrat";
  openEntryBtn.disabled = currentView === "report" || currentView === "overallReport";
}

function bindSearchRow(row) {
  const index = Number(row.dataset.index);
  const searchInput = row.querySelector(".search-input");
  const hiddenInput = row.querySelector(".hidden-code");
  const qtyInput = row.querySelector(".qty-input");
  const resultsEl = row.querySelector(".search-results");
  const totalEl = row.querySelector(".line-total");

  const recalc = () => {
    if (!totalEl || !qtyInput) return;
    const product = productByCode(hiddenInput.value);
    const qty = Number(qtyInput.value || 0);
    transactionDraftData[index].qty = qty;
    totalEl.textContent = product ? money(product.price * qty) : "$0";
  };

  const renderResults = (query = "") => {
    transactionDraftData[index].search = query;
    if (!query.trim()) {
      resultsEl.classList.add("hidden");
      resultsEl.innerHTML = "";
      return;
    }
    const matches = findStoreProducts(query);
    if (!matches.length) {
      resultsEl.innerHTML = '<div class="search-item"><span class="search-name">Mahsulot topilmadi</span></div>';
      resultsEl.classList.remove("hidden");
      return;
    }
    resultsEl.innerHTML = matches.map((item) => `
      <button class="search-item" data-code="${item.code}" type="button">
        <span class="search-code">${item.code}</span>
        <span class="search-name">${item.name}</span>
      </button>
    `).join("");
    resultsEl.classList.remove("hidden");
    resultsEl.querySelectorAll(".search-item[data-code]").forEach((button) => {
      button.addEventListener("click", () => {
        const product = productByCode(button.dataset.code);
        transactionDraftData[index] = {
          ...transactionDraftData[index],
          code: product.code,
          search: `${product.code} - ${product.name}`,
          qty: Number(qtyInput.value || 1),
          date: sharedTransactionDate || todayString()
        };
        if (index === transactionDraftData.length - 1) {
          transactionDraftData.push(createEmptyTransactionRow());
          transactionDraftRows = transactionDraftData.length;
        }
        renderForm();
      });
    });
  };

  searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim()) renderResults(searchInput.value);
  });
  searchInput.addEventListener("input", () => {
    transactionDraftData[index].code = "";
    renderResults(searchInput.value);
    recalc();
  });
  if (qtyInput) qtyInput.addEventListener("input", recalc);
}

function renderForm() {
  formMessageEl.textContent = formMessage;

  if (modalMode === "login") {
    formKicker.textContent = "Akkaunt";
    formTitle.textContent = "Tizimga kirish";
    modalSubtitle.textContent = "Boss yoki manager login orqali kiradi.";
    dynamicForm.innerHTML = `
      ${createField("Login", '<input id="fLoginUsername" required placeholder="boss yoki ildana">', true)}
      ${createField("Parol", '<input id="fLoginPassword" type="password" required placeholder="Parol">', true)}
      <div class="field field-wide"><button class="primary-btn" type="submit">Kirish</button></div>
    `;
    return;
  }

  if (modalMode === "manager") {
    formKicker.textContent = "Menejer";
    formTitle.textContent = editingUserId ? "Menejerni tahrirlash" : "Yangi menejer qo'shish";
    modalSubtitle.textContent = "Menejerga login, parol va ko'radigan do'konlarni biriktiring.";
    const editingUser = users.find((user) => user.id === editingUserId);
    dynamicForm.innerHTML = `
      ${createField("Menejer ismi", `<input id="fManagerName" required placeholder="Ildana" value="${editingUser?.name || ""}">`, true)}
      ${createField("Login", `<input id="fManagerUsername" required placeholder="ildana" value="${editingUser?.username || ""}">`)}
      ${createField("Parol", `<input id="fManagerPassword" type="${editingUserId ? "text" : "password"}" required placeholder="1111" value="${editingUser?.password || ""}">`)}
      ${createField("Do'konlar", `
        <div class="checkbox-list">
          ${stores.map((store) => `
            <label class="check-item">
              <input type="checkbox" name="managerStoreIds" value="${store.id}" ${editingUser?.storeIds?.includes(store.id) ? "checked" : ""}>
              <span>${store.name}</span>
            </label>
          `).join("")}
        </div>
      `, true)}
      <div class="field field-wide"><button class="primary-btn" type="submit">${editingUserId ? "O'zgarishni saqlash" : "Menejer qo'shish"}</button></div>
    `;
    return;
  }

  if (modalMode === "store") {
    formKicker.textContent = "Do'kon";
    formTitle.textContent = "Yangi do'kon qo'shish";
    modalSubtitle.textContent = "Yangi do'kon nomini kiriting.";
    dynamicForm.innerHTML = `
      ${createField("Do'kon nomi", '<input id="fStoreName" required placeholder="Yangi do\'kon">', true)}
      <div class="field field-wide"><button class="primary-btn" type="submit">Do'kon qo'shish</button></div>
    `;
    return;
  }

  if (currentView === "products") {
    formKicker.textContent = "Mahsulot";
    formTitle.textContent = modalMode === "editProduct" ? "Mahsulotni tahrirlash" : "Yangi mahsulot qo'shish";
    modalSubtitle.textContent = "Rasm linkini paste qiling, preview darrov ko'rinadi.";
    const rows = productDraftData.map((draft, index) => `
      <div class="multi-row">
        ${createField("Mahsulot kodi", `<input class="p-code" data-index="${index}" placeholder="111" value="${draft.code}">`)}
        ${createField("Mahsulot nomi", `<input class="p-name" data-index="${index}" placeholder="CeraVe Cream" value="${draft.name}">`)}
        ${createField("Narxi", `<input class="p-price" data-index="${index}" type="number" step="0.01" min="0" placeholder="12.99" value="${draft.price}">`)}
        ${createField("Soni", `<input class="p-qty" data-index="${index}" type="number" step="1" min="0" placeholder="10" value="${draft.qty}">`)}
        ${createField("Rasm URL", `<input class="p-image" data-index="${index}" placeholder="https://..." value="${draft.image}">`)}
        ${createField("Preview", `<div class="product-preview">${draft.image ? `<img src="${draft.image}" alt="preview" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML='Rasm ko\\'rinmadi'">` : "Rasm preview"}</div>`)}
        <button class="row-remove" data-remove-index="${index}" type="button">O'chir</button>
      </div>
    `).join("");
    dynamicForm.innerHTML = `
      <div class="multi-rows">${rows}</div>
      ${modalMode === "editProduct" ? "" : '<div class="field field-wide"><button class="secondary-btn" id="addProductRowBtn" type="button">Yana qator qo\'shish</button></div>'}
      <div class="field field-wide"><button class="primary-btn" type="submit">${modalMode === "editProduct" ? "O'zgarishni saqlash" : "Mahsulotlarni saqlash"}</button></div>
    `;
    if (modalMode !== "editProduct") {
      document.getElementById("addProductRowBtn").addEventListener("click", () => {
        productDraftData.push(createEmptyProductRow());
        productDraftRows = productDraftData.length;
        renderForm();
      });
    }
    dynamicForm.querySelectorAll("[data-remove-index]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.removeIndex);
        if (productDraftData.length > 1) {
          productDraftData.splice(index, 1);
          productDraftRows = productDraftData.length;
          renderForm();
        }
      });
    });
    dynamicForm.querySelectorAll(".p-code, .p-name, .p-price, .p-image, .p-qty").forEach((input) => {
      input.addEventListener("input", () => {
        const index = Number(input.dataset.index);
        const row = productDraftData[index];
        row.code = dynamicForm.querySelector(`.p-code[data-index="${index}"]`)?.value.trim() || "";
        row.name = dynamicForm.querySelector(`.p-name[data-index="${index}"]`)?.value.trim() || "";
        row.price = dynamicForm.querySelector(`.p-price[data-index="${index}"]`)?.value || "";
        row.qty = dynamicForm.querySelector(`.p-qty[data-index="${index}"]`)?.value || "";
        row.image = dynamicForm.querySelector(`.p-image[data-index="${index}"]`)?.value.trim() || "";
      });
    });
    return;
  }

  if (currentView === "report" || currentView === "overallReport") {
    formKicker.textContent = "Hisobot";
    formTitle.textContent = "Bu bo'limda qo'shish yo'q";
    modalSubtitle.textContent = "Yangi yozuv qo'shish uchun boshqa bo'limni tanlang.";
    dynamicForm.innerHTML = '<div class="calc-box">Bu bo\'lim faqat ko\'rish uchun.</div>';
    return;
  }

  if (modalMode === "aggregateEntry" && (currentView === "supply" || currentView === "return")) {
    formKicker.textContent = currentView === "supply" ? "Ta'minlash summasi" : "Vozvrat summasi";
    formTitle.textContent = currentView === "supply" ? "Oyga ta'minlash summasi" : "Oyga vozvrat summasi";
    modalSubtitle.textContent = "Bu yerda faqat yil, oy va umumiy summa kiritiladi.";
    dynamicForm.innerHTML = `
      ${createField("Yil", `<select id="fAggregateYear"><option ${aggregateDraft.year === "2026" ? "selected" : ""}>2026</option><option ${aggregateDraft.year === "2025" ? "selected" : ""}>2025</option><option ${aggregateDraft.year === "2024" ? "selected" : ""}>2024</option></select>`)}
      ${createField("Oy", `<select id="fAggregateMonth">
        <option value="01" ${aggregateDraft.month === "01" ? "selected" : ""}>Yanvar</option>
        <option value="02" ${aggregateDraft.month === "02" ? "selected" : ""}>Fevral</option>
        <option value="03" ${aggregateDraft.month === "03" ? "selected" : ""}>Mart</option>
        <option value="04" ${aggregateDraft.month === "04" ? "selected" : ""}>Aprel</option>
        <option value="05" ${aggregateDraft.month === "05" ? "selected" : ""}>May</option>
        <option value="06" ${aggregateDraft.month === "06" ? "selected" : ""}>Iyun</option>
        <option value="07" ${aggregateDraft.month === "07" ? "selected" : ""}>Iyul</option>
        <option value="08" ${aggregateDraft.month === "08" ? "selected" : ""}>Avgust</option>
        <option value="09" ${aggregateDraft.month === "09" ? "selected" : ""}>Sentabr</option>
        <option value="10" ${aggregateDraft.month === "10" ? "selected" : ""}>Oktabr</option>
        <option value="11" ${aggregateDraft.month === "11" ? "selected" : ""}>Noyabr</option>
        <option value="12" ${aggregateDraft.month === "12" ? "selected" : ""}>Dekabr</option>
      </select>`)}
      ${createField("Summa", `<input id="fAggregateAmount" type="number" step="0.01" min="0" placeholder="1500" value="${aggregateDraft.amount}">`)}
      <div class="field field-wide"><button class="primary-btn" type="submit">Saqlash</button></div>
    `;
    return;
  }

  formKicker.textContent = currentView === "supply" ? "Ta'minlash" : "Vozvrat";
  formTitle.textContent = modalMode === "editDay"
    ? (currentView === "supply" ? "Ta'minlashni tahrirlash" : "Vozvratni tahrirlash")
    : (currentView === "supply" ? "Yangi ta'minlash yozuvi" : "Yangi vozvrat yozuvi");
  modalSubtitle.textContent = modalMode === "editDay"
    ? "Bu sanadagi mahsulotlarni o'zgartirish, qo'shish yoki o'chirish mumkin."
    : "Bir modal ichida bir nechta mahsulot yozuvi qo'shiladi.";
  const rows = transactionDraftData.map((draft, index) => `
    <div class="multi-row search-row" data-index="${index}">
      ${createField("Mahsulot", `
        <div class="search-wrap">
          <input class="search-input" data-index="${index}" autocomplete="off" placeholder="Kod yoki nomidan yozing" value="${draft.search}">
          <input class="hidden-code" type="hidden" value="${draft.code}">
          <div class="search-results hidden"></div>
        </div>
      `)}
      ${createField("Soni", `<input class="qty-input" type="number" min="1" value="${draft.qty}">`)}
      ${createField("Avto summa", `<div class="line-total">${draft.code ? money((productByCode(draft.code)?.price || 0) * Number(draft.qty || 0)) : "$0"}</div>`)}
      <button class="row-remove" data-transaction-remove="${index}" type="button">O'chir</button>
    </div>
  `).join("");

  dynamicForm.innerHTML = `
    ${createField("Menejer", isBoss()
      ? `<select id="fManager">${users.filter((user) => user.role === "manager").map((user) => `<option value="${user.id}" ${editingManagerName === user.name ? "selected" : ""}>${user.name}</option>`).join("")}</select>`
      : `<input id="fManager" value="${currentUser().name}" disabled>`
    )}
    ${createField("Sana", `<input id="sharedDateInput" type="date" value="${toInputDate(sharedTransactionDate)}">`)}
    <div class="multi-rows">${rows}</div>
    <div class="field field-wide"><button class="primary-btn" type="submit">Saqlash</button></div>
  `;
  document.getElementById("sharedDateInput")?.addEventListener("input", (event) => {
    sharedTransactionDate = fromInputDate(event.target.value.trim());
    transactionDraftData.forEach((row) => {
      row.date = sharedTransactionDate;
    });
  });
  dynamicForm.querySelectorAll("[data-transaction-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.transactionRemove);
      if (transactionDraftData.length > 1) {
        transactionDraftData.splice(index, 1);
        if (!transactionDraftData.length || transactionDraftData[transactionDraftData.length - 1].code) {
          transactionDraftData.push(createEmptyTransactionRow());
        }
        transactionDraftRows = transactionDraftData.length;
        renderForm();
      }
    });
  });
  dynamicForm.querySelectorAll(".search-row").forEach((row) => bindSearchRow(row));
}

function renderStats() {
  const items = currentTransactions();
  const supplyQty = items.filter((item) => item.type === "supply").reduce((sum, item) => sum + item.qty, 0);
  const returnQty = items.filter((item) => item.type === "return").reduce((sum, item) => sum + item.qty, 0);
  const supplySum = items.filter((item) => item.type === "supply").reduce((sum, item) => sum + item.qty * item.price, 0);
  const returnSum = items.filter((item) => item.type === "return").reduce((sum, item) => sum + item.qty * item.price, 0);
  if (currentView === "supply" || currentView === "return" || currentView === "report") {
    const years = yearSummariesForSelectedStore();
    if (!selectedYearKey || !years.some((item) => item.year === selectedYearKey)) {
      selectedYearKey = years[0]?.year || "";
    }
    if ((currentView === "supply" || currentView === "return") && selectedMonthKey) {
      const monthRow = monthRowsForSelectedYear().find((item) => item.month === selectedMonthKey);
      const label = currentView === "supply" ? "Ta'minlash summasi" : "Vozvrat summasi";
      statsTitle.textContent = `${monthLabelFromKey(`${selectedYearKey}-${selectedMonthKey}`)} bo'yicha`;
      statsGrid.innerHTML = `
        <div class="stat-card">
          <span class="stat-label">${label}</span>
          <strong class="stat-value">${money(currentView === "supply" ? Number(monthRow?.supply || 0) : Number(monthRow?.return || 0))}</strong>
        </div>
      `;
      return;
    }
    statsTitle.textContent = "Yillar bo'yicha";
    statsGrid.innerHTML = years.length ? years.map((item) => `
      <div class="stat-card clickable ${selectedYearKey === item.year ? "active" : ""}" data-year-key="${item.year}">
        <span class="stat-label">${item.year}</span>
        <strong class="stat-value">${money(currentView === "return" ? item.return : item.supply)}</strong>
      </div>
    `).join("") : '<div class="stat-card"><span class="stat-label">Ma\'lumot yo\'q</span><strong class="stat-value">0</strong></div>';
    statsGrid.querySelectorAll("[data-year-key]").forEach((card) => {
      card.addEventListener("click", () => {
        selectedYearKey = card.dataset.yearKey;
        selectedMonthKey = "";
        selectedDayKey = "";
        drilldownDayKey = "";
        safeRender();
      });
    });
    return;
  }

  if (currentView === "overallReport") {
    const reportRows = overallReportSummary();
    const totalSupplyAmount = reportRows.reduce((sum, item) => sum + item.supplySum, 0);
    const totalReturnAmount = reportRows.reduce((sum, item) => sum + item.returnSum, 0);
    const totalCashAmount = reportRows.reduce((sum, item) => sum + item.cash, 0);
    const totalBalanceAmount = reportRows.reduce((sum, item) => sum + (item.balanceSum - item.cash), 0);
    statsTitle.textContent = "Umumiy hisobot";
    statsGrid.innerHTML = `
      <div class="stat-card"><span class="stat-label">Jami jo'natilgan</span><strong class="stat-value">${money(totalSupplyAmount)}</strong></div>
      <div class="stat-card"><span class="stat-label">Jami vozvrat</span><strong class="stat-value">${money(totalReturnAmount)}</strong></div>
      <div class="stat-card"><span class="stat-label">Jami kassa</span><strong class="stat-value">${money(totalCashAmount)}</strong></div>
      <div class="stat-card"><span class="stat-label">Jami qoldiq summa</span><strong class="stat-value">${money(totalBalanceAmount)}</strong></div>
    `;
    return;
  }

  if (currentView === "managers") {
    const managerUsers = users.filter((user) => user.role === "manager");
    const assignedCount = managerUsers.reduce((sum, user) => sum + user.storeIds.length, 0);
    statsTitle.textContent = "Menejerlar";
    statsGrid.innerHTML = `
      <div class="stat-card"><span class="stat-label">Jami menejer</span><strong class="stat-value">${managerUsers.length}</strong></div>
      <div class="stat-card"><span class="stat-label">Biriktirilgan do'konlar</span><strong class="stat-value">${assignedCount}</strong></div>
    `;
    return;
  }

  statsTitle.textContent = currentView === "products" ? "Mahsulotlar bo'yicha qoldiq" : "Umumiy ko'rinish";
  statsGrid.innerHTML = [
    { label: "Jami ta'minlash", value: supplyQty },
    { label: "Jami vozvrat", value: returnQty },
    { label: "Ta'minlash summasi", value: money(supplySum) },
    { label: "Qoldiq", value: supplyQty - returnQty }
  ].map((item) => `<div class="stat-card"><span class="stat-label">${item.label}</span><strong class="stat-value">${item.value}</strong></div>`).join("");
}

function renderTable() {
  if (currentView === "managers") return renderManagersTable();
  if (currentView === "products") return renderProductsTable();
  if (currentView === "overallReport") return renderOverallReportTable();
  if (currentView === "report") return renderReportTable();
  return renderTransactionTable(currentView);
}

function renderManagersTable() {
  tableKicker.textContent = "Menejerlar";
  tableTitle.textContent = "Menejerlar ro'yxati";
  listBackBtn.style.display = "none";
  tableHead.innerHTML = "<tr><th>Menejer</th><th>Login</th><th>Biriktirilgan do'konlar</th><th>Amal</th></tr>";
  const managerUsers = users.filter((user) => user.role === "manager");
  if (!managerUsers.length) {
    tableBody.innerHTML = '<tr><td colspan="4">Hozircha menejer yo\'q.</td></tr>';
    return;
  }
  tableBody.innerHTML = managerUsers.map((user) => {
    const storeNames = user.storeIds
      .map((id) => stores.find((store) => store.id === id)?.name)
      .filter(Boolean)
      .join(", ");
    return `
      <tr>
        <td>${user.name}</td>
        <td>${user.username}</td>
        <td>${storeNames || "Do'kon biriktirilmagan"}</td>
        <td><button class="secondary-btn table-action-btn" data-edit-manager="${user.id}" type="button">Tahrirlash</button></td>
      </tr>
    `;
  }).join("");
  tableBody.querySelectorAll("[data-edit-manager]").forEach((button) => {
    button.addEventListener("click", () => {
      editingUserId = button.dataset.editManager;
      openModal("manager");
    });
  });
}

function renderTransactionTable(type) {
  tableKicker.textContent = type === "supply" ? "Ta'minlashlar" : "Vozvratlar";
  if (!selectedMonthKey) {
    listBackBtn.style.display = "none";
    tableTitle.textContent = `${selectedYearKey || "Yil"} ichidagi oylar`;
    tableHead.innerHTML = type === "supply"
      ? "<tr><th>Oy</th><th>Jo'natilgan</th></tr>"
      : "<tr><th>Oy</th><th>Vozvrat</th></tr>";
    const rows = monthRowsForSelectedYear();
    if (!rows.length) {
      tableBody.innerHTML = `<tr><td colspan="2">Bu yilda yozuv yo'q.</td></tr>`;
      return;
    }
      tableBody.innerHTML = rows.map((item) => {
        return `
          <tr data-month-row="${item.month}" class="click-row">
            <td>${item.label}</td>
            <td>${money(type === "supply" ? item.supply : item.return)}</td>
          </tr>
        `;
      }).join("");
    tableBody.querySelectorAll("[data-month-row]").forEach((row) => {
      row.addEventListener("click", () => {
        selectedMonthKey = row.dataset.monthRow;
        drilldownDayKey = "";
        safeRender();
      });
    });
    return;
  }

  listBackBtn.style.display = "inline-flex";
  tableTitle.textContent = `${monthLabelFromKey(`${selectedYearKey}-${selectedMonthKey}`)} ichidagi sanalar`;
  tableHead.innerHTML = "<tr><th>Sana</th><th>Mahsulot soni</th><th>Umumiy summa</th></tr>";
  const rows = liveMonthTransactions();
  const groupedMap = rows.reduce((map, item) => {
    const amount = item.qty * item.price;
    const current = map.get(item.date) || { amount: 0, qty: 0 };
    current.amount += amount;
    current.qty += item.qty;
    map.set(item.date, current);
    return map;
  }, new Map());
  const grouped = Array.from(groupedMap.entries()).sort((a, b) => {
    const [da, ma, ya] = a[0].split(".").map(Number);
    const [db, mb, yb] = b[0].split(".").map(Number);
    return new Date(yb, mb - 1, db) - new Date(ya, ma - 1, da);
  });
  if (!grouped.length) {
    tableBody.innerHTML = '<tr><td colspan="3">Bu oyda sana yo\'q.</td></tr>';
    return;
  }
  tableBody.innerHTML = grouped.map(([date, meta]) => `
    <tr data-day-key="${date}" class="click-row">
      <td>${date}</td>
      <td>${meta.qty} ta</td>
      <td>${money(meta.amount)}</td>
    </tr>
  `).join("");
  tableBody.querySelectorAll("[data-day-key]").forEach((row) => {
    row.addEventListener("click", () => {
      selectedDayKey = row.dataset.dayKey;
      drilldownDayKey = row.dataset.dayKey;
      safeRender();
    });
  });
}

function renderReportTable() {
  tableKicker.textContent = "Hisobot";
  tableTitle.textContent = `${selectedYearKey || "Yil"} ichidagi oylar`;
  tableHead.innerHTML = "<tr><th>Oy</th><th>Jo'natilgan</th><th>Vozvrat</th><th>Kassa</th><th>Qoldiq</th></tr>";
  const rows = monthRowsForSelectedYear();
  if (!rows.length) {
    tableBody.innerHTML = '<tr><td colspan="5">Hozircha yozuv yo\'q.</td></tr>';
    return;
  }
  tableBody.innerHTML = rows.map((item) => `
    <tr>
      <td>${item.label}</td>
      <td>${money(item.supply)}</td>
      <td>${money(item.return)}</td>
      <td>${renderCashEditor(selectedStoreId, item.key)}</td>
      <td class="${(item.balance - monthCashValue(selectedStoreId, item.key)) >= 0 ? "qty-positive" : "qty-negative"}">${money(item.balance - monthCashValue(selectedStoreId, item.key))}</td>
    </tr>
  `).join("");
  tableBody.querySelectorAll("[data-month-cash-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const monthKey = button.dataset.monthCashKey;
      const key = cashKey(selectedStoreId, monthKey);
      if (button.dataset.monthCashAction === "edit") {
        const enteredCode = window.prompt("Tahrirlash kodi");
        if (enteredCode === CASH_EDIT_CODE) {
          cashEditState[key] = true;
          safeRender();
        } else if (enteredCode !== null) {
          window.alert("Kod noto'g'ri");
        }
        return;
      }
      const input = tableBody.querySelector(`[data-month-cash-input="${monthKey}"]`);
      const amount = Number(input?.value || 0);
      const [year, month] = monthKey.split("-");
      await apiRequest(`/reports/cash/${selectedStoreId}`, {
        method: "POST",
        body: JSON.stringify({ year, month, amount })
      });
      cashByStoreMonth[key] = amount;
      cashEditState[key] = false;
      saveState();
      safeRender();
    });
  });
  tableBody.querySelectorAll("[data-month-cash-input]").forEach((input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        input.closest(".cash-editor")?.querySelector('[data-month-cash-action="save"]')?.click();
      }
    });
  });
}

function renderOverallReportTable() {
  tableKicker.textContent = "Umumiy hisobot";
  tableTitle.textContent = "Boss uchun umumiy hisobot";
  tableHead.innerHTML = "<tr><th>Do'kon</th><th>Jo'natilgan</th><th>Vozvrat</th><th>Kassa</th><th>Astatka soni</th><th>Qoldiq summa</th></tr>";
  const rows = overallReportSummary();
  if (!rows.length) {
    tableBody.innerHTML = '<tr><td colspan="6">Hozircha do\'kon yo\'q.</td></tr>';
    return;
  }
  tableBody.innerHTML = rows.map((item) => `
    <tr>
      <td>
        <div class="report-store-cell">
          <div class="store-avatar report-avatar">${item.store.short}</div>
          <div>
            <strong>${item.store.name}</strong>
            <div class="report-subtext">Boss uchun umumiy astatka</div>
          </div>
        </div>
      </td>
      <td>${money(item.supplySum)}</td>
      <td>${money(item.returnSum)}</td>
      <td>${money(item.cash)}</td>
      <td class="${item.balanceQty >= 0 ? "qty-positive" : "qty-negative"}">${item.balanceQty} ta</td>
      <td class="${(item.balanceSum - item.cash) >= 0 ? "qty-positive" : "qty-negative"}">${money(item.balanceSum - item.cash)}</td>
    </tr>
  `).join("");
}

function renderProductsTable() {
  tableKicker.textContent = "Mahsulotlar";
  tableTitle.textContent = "Mahsulotlar ro'yxati";
  tableHead.innerHTML = "<tr><th>Rasm</th><th>Mahsulot kodi</th><th>Mahsulot nomi</th><th>Narx</th><th>Soni</th><th>Amal</th></tr>";
  const stock = currentProducts().map((product) => ({
    ...product,
    balance: productDisplayQty(product)
  }));
  if (!stock.length) {
    tableBody.innerHTML = '<tr><td colspan="6">Bu do\'konda mahsulot yo\'q.</td></tr>';
    return;
  }
  tableBody.innerHTML = stock.map((item) => `
    <tr>
      <td>${item.image ? `<div class="img-badge"><img src="${item.image}" alt="${item.name}" referrerpolicy="no-referrer"></div>` : `<div class="img-badge">${item.code.slice(0, 2)}</div>`}</td>
      <td>${item.code}</td>
      <td>${item.name}</td>
      <td>${money(item.price)}</td>
      <td class="${item.balance >= 0 ? "qty-positive" : "qty-negative"}">${item.balance}</td>
      <td>
        <div class="table-actions">
          <button class="secondary-btn table-action-btn" data-edit-product="${item.code}" type="button">Tahrirlash</button>
          <button class="delete-btn" data-delete-product="${item.code}" type="button">O'chir</button>
        </div>
      </td>
    </tr>
  `).join("");
  tableBody.querySelectorAll("[data-edit-product]").forEach((button) => {
    button.addEventListener("click", () => openProductEdit(button.dataset.editProduct));
  });
  tableBody.querySelectorAll("[data-delete-product]").forEach((button) => {
    button.addEventListener("click", () => deleteProduct(button.dataset.deleteProduct));
  });
}

function deleteProduct(code) {
  const product = currentProducts().find((item) => item.code === code);
  if (!product) return;
  if (!ensureProductEditAccess()) return;
  const confirmed = window.confirm(`${product.name} mahsulotini o'chiraymi?`);
  if (!confirmed) return;
  (async () => {
    await apiRequest(`/products/${selectedStoreId}/${product.id}`, { method: "DELETE" });
    await hydrateFromBackend();
    formMessage = `${product.name} o'chirildi.`;
    safeRender();
  })().catch((error) => {
    window.alert(error.message);
  });
}

function openProductEdit(code) {
  const product = currentProducts().find((item) => item.code === code);
  if (!product) return;
  if (!ensureProductEditAccess()) return;
  editingProductCode = code;
  productDraftData = [{
    code: product.code,
    name: product.name,
    price: product.price,
    qty: productDisplayQty(product),
    image: product.image || ""
  }];
  productDraftRows = 1;
  openModal("editProduct");
}

function renderDetailTable(items) {
  if (!(currentView === "supply" || currentView === "return")) {
    detailPanel.style.display = "none";
    return;
  }
  detailPanel.style.display = drilldownDayKey ? "block" : "none";
  editDayBtn.style.display = drilldownDayKey ? "inline-flex" : "none";
  if (!drilldownDayKey) {
    return;
  }
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  detailTitle.textContent = drilldownDayKey
    ? `${drilldownDayKey} ichidagi mahsulotlar • ${money(total)}`
    : "Tanlangan sana ichidagi mahsulotlar";
  detailHead.innerHTML = "<tr><th>Mahsulot kodi</th><th>Mahsulot nomi</th><th>Soni</th><th>Narx</th><th>Jami</th></tr>";
  if (!items.length) {
    detailBody.innerHTML = '<tr><td colspan="5">Sanani tanlang.</td></tr>';
    return;
  }
  detailBody.innerHTML = items.map((item) => {
    const product = productByCode(item.code);
    return `<tr><td>${item.code}</td><td>${product?.name || item.code}</td><td>${item.qty}</td><td>${money(item.price)}</td><td>${money(item.qty * item.price)}</td></tr>`;
  }).join("");
}

function openDayEdit() {
  if (!drilldownDayKey || !(currentView === "supply" || currentView === "return")) return;
  const enteredCode = window.prompt("Tahrirlash kodi");
  if (enteredCode !== CASH_EDIT_CODE) {
    if (enteredCode !== null) window.alert("Kod noto'g'ri");
    return;
  }
  const dayItems = filteredTransactionsForView().filter((item) => item.date === drilldownDayKey);
  editingDayKey = drilldownDayKey;
  editingManagerName = dayItems[0]?.manager || "Ildana";
  sharedTransactionDate = dayItems[0]?.date || todayString();
  transactionDraftData = dayItems.map((item) => ({
    search: `${item.code} - ${productByCode(item.code)?.name || item.code}`,
    code: item.code,
    qty: item.qty,
    date: item.date
  }));
  transactionDraftData.push(createEmptyTransactionRow());
  transactionDraftRows = transactionDraftData.length;
  openModal("editDay");
}

async function handleSubmit(event) {
  event.preventDefault();
  formMessage = "";

  if (modalMode === "login") {
    const username = document.getElementById("fLoginUsername").value.trim().toLowerCase();
    const password = document.getElementById("fLoginPassword").value;
    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });
      authToken = result.token;
      sessionUser = result.user;
      currentUserId = result.user.id;
      saveSessionState(API_TOKEN_SESSION_KEY, authToken);
      saveSessionJson(API_USER_SESSION_KEY, sessionUser);
      await hydrateFromBackend();
      closeModal();
      formMessage = `${result.user.name} akkaunti ochildi.`;
      safeRender();
      return;
    } catch (error) {
      formMessage = error.message || "Login yoki parol noto'g'ri.";
      renderForm();
      return;
    }
  }

  if (modalMode === "manager") {
    if (!isBoss()) return;
    const name = document.getElementById("fManagerName").value.trim();
    const username = document.getElementById("fManagerUsername").value.trim().toLowerCase();
    const password = document.getElementById("fManagerPassword").value.trim();
    const storeIds = Array.from(dynamicForm.querySelectorAll('input[name="managerStoreIds"]:checked')).map((input) => input.value);
    if (!name || !username || !password) {
      formMessage = "Ism, login va parol to'liq bo'lsin.";
      renderForm();
      return;
    }
    if (users.some((user) => user.username.toLowerCase() === username && user.id !== editingUserId)) {
      formMessage = "Bu login allaqachon bor.";
      renderForm();
      return;
    }
    if (editingUserId) {
      await apiRequest(`/managers/${editingUserId}`, {
        method: "PUT",
        body: JSON.stringify({ name, username, password, storeIds })
      });
    } else {
      await apiRequest("/managers", {
        method: "POST",
        body: JSON.stringify({ name, username, password, storeIds })
      });
    }
    await hydrateFromBackend();
    closeModal();
    formMessage = editingUserId ? `${name} yangilandi.` : `${name} menejer qo'shildi.`;
    editingUserId = "";
    safeRender();
    return;
  }

  if (modalMode === "store") {
    if (!isBoss()) return;
    const name = document.getElementById("fStoreName").value.trim();
    if (!name) {
      formMessage = "Do'kon nomi kerak.";
      renderForm();
      return;
    }
    const id = `store-${Date.now()}`;
    const short = name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "ST";
    await apiRequest("/stores", {
      method: "POST",
      body: JSON.stringify({ id, name, short })
    });
    await hydrateFromBackend();
    selectedStoreId = id;
    closeModal();
    formMessage = `${name} do'koni qo'shildi.`;
    safeRender();
    return;
  }

  if (currentView === "report" || currentView === "overallReport") return;
  if (currentView === "managers") return;

  if (modalMode === "aggregateEntry" && (currentView === "supply" || currentView === "return")) {
    const year = document.getElementById("fAggregateYear").value;
    const month = document.getElementById("fAggregateMonth").value;
    const rawAmount = document.getElementById("fAggregateAmount").value;
    const amount = Number(rawAmount || 0);
    if (rawAmount === "" || Number.isNaN(amount) || amount < 0) {
      formMessage = "Summani kiriting.";
      renderForm();
      return;
    }
    await apiRequest(`/reports/archive/${selectedStoreId}`, {
      method: "POST",
      body: JSON.stringify({ year, month, type: currentView, amount })
    });
    await hydrateFromBackend();
    closeModal();
    formMessage = "Oy summasi saqlandi.";
    selectedYearKey = year;
    safeRender();
    return;
  }

  if (currentView === "products") {
    const rows = productDraftData.map((row) => ({
      code: row.code.trim(),
      name: row.name.trim(),
      price: Number(row.price),
      image: row.image.trim(),
      qty: Number(row.qty || 0)
    })).filter((row) => row.code || row.name || row.price || row.image);

    if (!rows.length) {
      formMessage = "Kamida bitta mahsulot kiriting.";
      renderForm();
      return;
    }

    for (const row of rows) {
      if (!row.code || !row.name || !row.price) {
        formMessage = "Har qatorda mahsulot kodi, nomi va narxi to'liq bo'lsin.";
        renderForm();
        return;
      }
      if (modalMode !== "editProduct" && currentProducts().some((item) => item.code === row.code)) {
        formMessage = `${row.code} kodi allaqachon bor.`;
        renderForm();
        return;
      }
    }

    if (modalMode === "editProduct") {
      const row = rows[0];
      const { inQty, outQty } = productFlowTotals(editingProductCode);
      const adjustedRow = {
        ...row,
        qty: Number(row.qty || 0) - inQty + outQty
      };
      const existing = currentProducts().find((item) => item.code === editingProductCode);
      await apiRequest(`/products/${selectedStoreId}/${existing.id}`, {
        method: "PUT",
        body: JSON.stringify({
          code: adjustedRow.code,
          name: adjustedRow.name,
          price: adjustedRow.price,
          imageUrl: adjustedRow.image,
          baseQty: adjustedRow.qty
        })
      });
      if (editingProductCode !== row.code) {
        transactions = transactions.map((item) => (
          item.storeId === selectedStoreId && item.code === editingProductCode
            ? { ...item, code: row.code, price: row.price }
            : item
        ));
      } else {
        transactions = transactions.map((item) => (
          item.storeId === selectedStoreId && item.code === editingProductCode
            ? { ...item, price: row.price }
            : item
        ));
      }
    } else {
      for (const row of rows) {
        await apiRequest(`/products/${selectedStoreId}`, {
          method: "POST",
          body: JSON.stringify({
            code: row.code,
            name: row.name,
            price: row.price,
            imageUrl: row.image,
            baseQty: row.qty
          })
        });
      }
    }
    await hydrateFromBackend();
    closeModal();
    formMessage = modalMode === "editProduct" ? "Mahsulot yangilandi." : `${rows.length} ta mahsulot qo'shildi.`;
    productDraftRows = 1;
    productDraftData = [createEmptyProductRow()];
    editingProductCode = "";
    safeRender();
    return;
  }

  const managerId = isBoss() ? document.getElementById("fManager").value : currentUser().id;
  const manager = isBoss() ? (users.find((user) => user.id === managerId)?.name || editingManagerName) : currentUser().name;
  const rows = transactionDraftData.filter((row) => row.code);

  if (!rows.length && modalMode !== "editDay") {
    formMessage = "Kamida bitta mahsulot kiriting.";
    renderForm();
    return;
  }

  for (const row of rows) {
    const product = productByCode(row.code);
    if (!product || !row.qty || !row.date) {
      formMessage = "Har qatorda mahsulotni tanlang, son va sanani kiriting.";
      renderForm();
      return;
    }
  }

  if (modalMode === "editDay") {
    await apiRequest(`/transactions/${selectedStoreId}/by-day?type=${encodeURIComponent(currentView)}&date=${encodeURIComponent(editingDayKey)}`, {
      method: "DELETE"
    });
  }

  await apiRequest(`/transactions/${selectedStoreId}`, {
    method: "POST",
    body: JSON.stringify({
      type: currentView,
      managerId,
      date: rows[0]?.date || sharedTransactionDate,
      items: rows.map((row) => {
        const product = productByCode(row.code);
        return {
          productCode: product.code,
          qty: row.qty,
          price: product.price
        };
      })
    })
  });

  await hydrateFromBackend();
  closeModal();
  formMessage = modalMode === "editDay" ? "Sanadagi yozuvlar yangilandi." : `${rows.length} ta yozuv qo'shildi.`;
  transactionDraftRows = 1;
  transactionDraftData = [createEmptyTransactionRow()];
  editingDayKey = "";
  editingManagerName = "Ildana";
  safeRender();
}

function addStore() {
  openModal("store");
}

function renderAll() {
  if (!authReady) {
    accountCard.innerHTML = `
      <div class="account-name">Kirish kerak</div>
      <div class="account-role">Login qilinmagan</div>
      <div class="account-meta">Avval boss yoki manager bo'lib kiring</div>
    `;
    sidebarTools.innerHTML = "";
    menuEl.innerHTML = "";
    storeListEl.innerHTML = "";
    managerHead.style.display = "none";
    managerListEl.style.display = "none";
    managerListEl.innerHTML = "";
    pageTitle.textContent = "Tizimga kirish";
    pageSubtitle.textContent = "Boss yoki manager login bilan kiradi.";
    openEntryBtn.style.display = "none";
    statsTitle.textContent = "Kirish kutilmoqda";
    statsGrid.innerHTML = "";
    tableKicker.textContent = "Login";
    tableTitle.textContent = "Akkauntga kirish kerak";
    tableHead.innerHTML = "";
    tableBody.innerHTML = '<tr><td>Avval tizimga login qiling.</td></tr>';
    detailPanel.style.display = "none";
    statsPanel.style.display = "block";
    listPanel.style.display = "block";
    listBackBtn.style.display = "none";
    formMessageEl.textContent = formMessage;
    return;
  }
  ensureState();
  renderAccountCard();
  renderSidebarTools();
  renderMenu();
  renderStores();
  renderManagers();
  renderHeader();
  renderStats();
  renderTable();
  if (currentView === "supply" || currentView === "return") {
    const filtered = filteredTransactionsForView().filter((item) => item.date === drilldownDayKey);
    renderDetailTable(filtered);
    statsPanel.style.display = drilldownDayKey ? "none" : "block";
    listPanel.style.display = drilldownDayKey ? "none" : "block";
  } else if (currentView === "products" || currentView === "managers") {
    detailPanel.style.display = "none";
    statsPanel.style.display = "none";
    listPanel.style.display = "block";
  } else {
    detailPanel.style.display = "none";
    statsPanel.style.display = "block";
    listPanel.style.display = "block";
  }
  formMessageEl.textContent = formMessage;
}

function safeRender() {
  try {
    renderAll();
  } catch (error) {
    console.error(error);
    pageTitle.textContent = "Xatolik bo'ldi";
  }
}

function resetApiSession() {
  authToken = "";
  sessionUser = null;
  authReady = false;
  currentUserId = "boss";
  saveSessionState(CURRENT_USER_SESSION_KEY, currentUserId);
  try {
    sessionStorage.removeItem(API_TOKEN_SESSION_KEY);
    sessionStorage.removeItem(API_USER_SESSION_KEY);
  } catch {}
  try {
    localStorage.removeItem(API_TOKEN_SESSION_KEY);
    localStorage.removeItem(API_USER_SESSION_KEY);
  } catch {}
}

async function initializeApp() {
  if (authToken && sessionUser) {
    try {
      await hydrateFromBackend();
      safeRender();
      return;
    } catch (error) {
      console.error(error);
      resetApiSession();
    }
  }

  stores = [];
  productsByStore = {};
  transactions = [];
  cashByStore = {};
  cashByStoreMonth = {};
  historicalArchiveByStore = {};
  users = defaultUsers;
  selectedStoreId = "";
  authReady = false;
  safeRender();
  openModal("login");
}

dynamicForm.addEventListener("submit", handleSubmit);
addStoreBtn.addEventListener("click", addStore);
openEntryBtn.addEventListener("click", () => {
  if (currentView === "managers") {
    openModal("manager");
    return;
  }
  if ((currentView === "supply" || currentView === "return") && !selectedMonthKey) {
    openModal("aggregateEntry");
    return;
  }
  openModal("entry");
});
editDayBtn.addEventListener("click", openDayEdit);
backToListBtn.addEventListener("click", () => {
  drilldownDayKey = "";
  safeRender();
});
listBackBtn.addEventListener("click", () => {
  selectedMonthKey = "";
  drilldownDayKey = "";
  safeRender();
});
closeModalBtn.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});

initializeApp();
