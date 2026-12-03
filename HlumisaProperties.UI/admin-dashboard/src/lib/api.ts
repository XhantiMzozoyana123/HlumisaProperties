// Hardcoded production API base URL — intentionally NOT read from an env var,
// so a stale build-time value can never make a deployed UI talk to the wrong API.
// For local development against a local API, temporarily change this constant.
const apiBaseUrl = "https://api.hlumisaproperties.online";

export function apiUrl(path: string) {
  return `${apiBaseUrl}${path}`;
}

function authHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("hlumisa_auth_token");
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

function mergeHeaders(extra?: Record<string, string>): Record<string, string> {
  return { ...authHeaders(), ...extra };
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount).replace(/,/g, " ");
}

export function formatArea(sizeInSqm: number) {
  return new Intl.NumberFormat("en-ZA", {
    maximumFractionDigits: 0,
  }).format(sizeInSqm).replace(/,/g, " ");
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-ZA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export type Buyer = {
  id: number;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  location: string;
  budget: string;
  propertyType: string;
  isContacted: boolean;
  isDiscarded: boolean;
  createdAt?: string;
};

export type Seller = {
  id: number;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  location: string;
  propertyType: string;
  estimatedValue: string;
  isContacted: boolean;
  isDiscarded: boolean;
  statusColor: string;
  createdAt?: string;
};

export type Lead = {
  id: number;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phoneNumber: string;
  isContacted: boolean;
  createdAt?: string;
};

export type Referral = {
  id: number;
  referrerName: string;
  referrerPhone: string;
  intent: "buy" | "sell";
  note: string;
  date: string;
  isDiscarded: boolean;
  createdAt?: string;
};

export type Agent = {
  id: number;
  fullName: string;
  phoneNumber: string;
  email: string;
  area: string;
  isDiscarded: boolean;
  createdAt?: string;
};

export type PropertyListing = {
  id: number;
  title: string;
  description: string;
  propertyType: string;
  listingType: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  sizeInSqm: number;
  isAvailable: boolean;
  imageBase64: string;
  images: string[];
  dateAdded: string;
  status: string;
  sellerName: string;
  createdAt?: string;
};

// Leads
export async function fetchLeads(): Promise<Lead[]> {
  const response = await fetch(apiUrl("/api/leads"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load leads (${response.status})`);
  return response.json();
}

export async function updateLeadContacted(id: number, isContacted: boolean): Promise<Lead> {
  const response = await fetch(apiUrl(`/api/leads/${id}/mark-contacted`), {
    method: "PATCH",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ isContacted }),
  });
  if (!response.ok) throw new Error(`Failed to update lead (${response.status})`);
  return response.json();
}

// Buyers
export async function fetchBuyers(): Promise<Buyer[]> {
  const response = await fetch(apiUrl("/api/buyers"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load buyers (${response.status})`);
  return response.json();
}

export async function createBuyer(data: Partial<Buyer>): Promise<Buyer> {
  const response = await fetch(apiUrl("/api/buyers"), {
    method: "POST",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to create buyer (${response.status})`);
  return response.json();
}

export async function updateBuyer(id: number, data: Partial<Buyer>): Promise<Buyer> {
  const response = await fetch(apiUrl(`/api/buyers/${id}`), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to update buyer (${response.status})`);
  return response.json();
}

export async function deleteBuyer(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/api/buyers/${id}`), { method: "DELETE", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to delete buyer (${response.status})`);
}

export async function toggleBuyerDiscarded(id: number): Promise<Buyer> {
  const response = await fetch(apiUrl(`/api/buyers/${id}/discard`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to toggle buyer discard (${response.status})`);
  return response.json();
}

export async function markBuyerContacted(id: number): Promise<Buyer> {
  const response = await fetch(apiUrl(`/api/buyers/${id}/mark-contacted`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to mark buyer contacted (${response.status})`);
  return response.json();
}

// Sellers
export async function fetchSellers(): Promise<Seller[]> {
  const response = await fetch(apiUrl("/api/sellers"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load sellers (${response.status})`);
  return response.json();
}

export async function createSeller(data: Partial<Seller>): Promise<Seller> {
  const response = await fetch(apiUrl("/api/sellers"), {
    method: "POST",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to create seller (${response.status})`);
  return response.json();
}

export async function updateSeller(id: number, data: Partial<Seller>): Promise<Seller> {
  const response = await fetch(apiUrl(`/api/sellers/${id}`), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to update seller (${response.status})`);
  return response.json();
}

export async function deleteSeller(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/api/sellers/${id}`), { method: "DELETE", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to delete seller (${response.status})`);
}

export async function toggleSellerDiscarded(id: number): Promise<Seller> {
  const response = await fetch(apiUrl(`/api/sellers/${id}/discard`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to toggle seller discard (${response.status})`);
  return response.json();
}

export async function markSellerContacted(id: number): Promise<Seller> {
  const response = await fetch(apiUrl(`/api/sellers/${id}/mark-contacted`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to mark seller contacted (${response.status})`);
  return response.json();
}

export async function cycleSellerStatusColor(id: number): Promise<Seller> {
  const response = await fetch(apiUrl(`/api/sellers/${id}/cycle-status`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to cycle seller status (${response.status})`);
  return response.json();
}

// Referrals
export async function fetchReferrals(): Promise<Referral[]> {
  const response = await fetch(apiUrl("/api/referrals"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load referrals (${response.status})`);
  return response.json();
}

export async function createReferral(data: Partial<Referral>): Promise<Referral> {
  const response = await fetch(apiUrl("/api/referrals"), {
    method: "POST",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to create referral (${response.status})`);
  return response.json();
}

export async function updateReferral(id: number, data: Partial<Referral>): Promise<Referral> {
  const response = await fetch(apiUrl(`/api/referrals/${id}`), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to update referral (${response.status})`);
  return response.json();
}

export async function deleteReferral(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/api/referrals/${id}`), { method: "DELETE", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to delete referral (${response.status})`);
}

export async function toggleReferralDiscarded(id: number): Promise<Referral> {
  const response = await fetch(apiUrl(`/api/referrals/${id}/toggle-discard`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to toggle referral discard (${response.status})`);
  return response.json();
}

// Agents
export async function fetchAgents(): Promise<Agent[]> {
  const response = await fetch(apiUrl("/api/agents"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load agents (${response.status})`);
  return response.json();
}

export async function createAgent(data: Partial<Agent>): Promise<Agent> {
  const response = await fetch(apiUrl("/api/agents"), {
    method: "POST",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to create agent (${response.status})`);
  return response.json();
}

export async function updateAgent(id: number, data: Partial<Agent>): Promise<Agent> {
  const response = await fetch(apiUrl(`/api/agents/${id}`), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to update agent (${response.status})`);
  return response.json();
}

export async function deleteAgent(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/api/agents/${id}`), { method: "DELETE", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to delete agent (${response.status})`);
}

export async function toggleAgentDiscarded(id: number): Promise<Agent> {
  const response = await fetch(apiUrl(`/api/agents/${id}/toggle-discard`), { method: "PATCH", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to toggle agent discard (${response.status})`);
  return response.json();
}

// Properties
export async function fetchProperties(): Promise<PropertyListing[]> {
  const response = await fetch(apiUrl("/api/property-listings"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load properties (${response.status})`);
  return response.json();
}

export async function createProperty(data: Partial<PropertyListing>): Promise<PropertyListing> {
  const response = await fetch(apiUrl("/api/property-listings"), {
    method: "POST",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to create property (${response.status})`);
  return response.json();
}

export async function updateProperty(id: number, data: Partial<PropertyListing>): Promise<PropertyListing> {
  const response = await fetch(apiUrl(`/api/property-listings/${id}`), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Failed to update property (${response.status})`);
  return response.json();
}

export async function deleteProperty(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/api/property-listings/${id}`), { method: "DELETE", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to delete property (${response.status})`);
}

// Books (transaction ledger) — JSON only over the wire. CSV is only ever sent as a
// multipart file upload (see importBooksCsvFile) and parsed server-side.
export async function saveBooksBulk(
  rows: Array<Partial<TransactionLedger>>
): Promise<number> {
  const response = await fetch(apiUrl("/api/transaction-ledger/bulk"), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(rows),
  });
  if (!response.ok) throw new Error(`Failed to save books (${response.status})`);
  const json = await response.json();
  return json.count ?? 0;
}

export async function importBooksCsvFile(file: File): Promise<number> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(apiUrl("/api/transaction-ledger/import-csv"), {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });
  if (!response.ok) throw new Error(`Failed to import CSV (${response.status})`);
  const json = await response.json();
  return json.imported ?? 0;
}

// Transaction Ledger (Books)
export type TransactionLedger = {
  id: number;
  date: string;
  month: string;
  buyer: string;
  seller: string;
  originalAmount: number;
  dueToSeller: number;
  deposit: number;
  lostDeed: number;
  commission: number;
  transferCosts: number;
  masterFees: number;
  elecCert: number;
  waterAccount: number;
  section118: number;
  balance: number;
  erfNumber: string;
  area: string;
  status: string;
  cellColors: string;
  createdAt?: string;
  updatedAt?: string;
};

export async function fetchTransactionLedger(): Promise<TransactionLedger[]> {
  const response = await fetch(apiUrl("/api/transaction-ledger"), { cache: "no-store", headers: authHeaders() });
  if (!response.ok) throw new Error(`Failed to load transaction ledger (${response.status})`);
  return response.json();
}

export async function createTransactionLedgerEntry(data: Partial<TransactionLedger>, keepalive = false): Promise<TransactionLedger> {
  const response = await fetch(apiUrl("/api/transaction-ledger"), {
    method: "POST",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
    ...(keepalive ? { keepalive: true } : {}),
  });
  if (!response.ok) throw new Error(`Failed to create entry (${response.status})`);
  return response.json();
}

export async function updateTransactionLedgerEntry(id: number, data: Partial<TransactionLedger>, keepalive = false): Promise<TransactionLedger> {
  const response = await fetch(apiUrl(`/api/transaction-ledger/${id}`), {
    method: "PUT",
    headers: mergeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
    ...(keepalive ? { keepalive: true } : {}),
  });
  if (!response.ok) throw new Error(`Failed to update entry (${response.status})`);
  return response.json();
}

export async function deleteTransactionLedgerEntry(id: number, keepalive = false): Promise<void> {
  const response = await fetch(apiUrl(`/api/transaction-ledger/${id}`), {
    method: "DELETE",
    headers: authHeaders(),
    ...(keepalive ? { keepalive: true } : {}),
  });
  if (!response.ok) throw new Error(`Failed to delete entry (${response.status})`);
}

// Delete ALL transaction ledger (Books) entries from the database (irreversible).
export async function clearAllTransactionLedger(): Promise<number> {
  const response = await fetch(apiUrl("/api/transaction-ledger/clear-all"), {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(`Failed to clear books (${response.status})`);
  const json = await response.json();
  return json.deleted ?? 0;
}
