/** All ledger values are integer GBP pence. Conversion is presentation-only. */
export type Currency = "GBP" | "USD" | "EUR";
export const DEMO_RATES: Record<Currency, number> = { GBP: 1, USD: 1.27, EUR: 1.18 };
export const OPENING_CASH = 243_892_000;
export const MONTHLY_REVENUE = 46_800_000;
export const MONTHLY_EXPENSE = 31_250_000;
export const CASH_FLOOR = 75_000_000;
export const SNAPSHOT_DATE = "2026-12-05";

export function money(pence: number, currency: Currency = "GBP", compact = false) {
  const amount = (pence / 100) * DEMO_RATES[currency];
  // Explicit suffixes avoid CLDR differences between server and browser ICU versions.
  const magnitude = Math.abs(amount);
  const divisor = compact ? (magnitude >= 1_000_000 ? 1_000_000 : magnitude >= 1000 ? 1000 : 1) : 1;
  const suffix = divisor === 1_000_000 ? "m" : divisor === 1000 ? "k" : "";
  return (
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency,
      maximumFractionDigits: compact ? 1 : 0,
      minimumFractionDigits: 0,
    }).format(amount / divisor) + suffix
  );
}

export type Scenario = { revenueGrowth: number; expenseGrowth: number; collectionDays: number };
export const DEFAULT_SCENARIO: Scenario = {
  revenueGrowth: 2,
  expenseGrowth: 1,
  collectionDays: 30,
};
export type ForecastPoint = {
  month: string;
  cash: number;
  revenue: number;
  expense: number;
  net: number;
};

export function validScenario(value: unknown): value is Scenario {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.revenueGrowth === "number" &&
    Number.isFinite(v.revenueGrowth) &&
    v.revenueGrowth >= -10 &&
    v.revenueGrowth <= 15 &&
    typeof v.expenseGrowth === "number" &&
    Number.isFinite(v.expenseGrowth) &&
    v.expenseGrowth >= -5 &&
    v.expenseGrowth <= 10 &&
    typeof v.collectionDays === "number" &&
    Number.isInteger(v.collectionDays) &&
    v.collectionDays >= 15 &&
    v.collectionDays <= 60
  );
}

/** Monthly cash model; collection timing creates a one-off working capital adjustment. */
export function forecast(scenario: Scenario, months = 12): ForecastPoint[] {
  if (!validScenario(scenario) || !Number.isInteger(months) || months < 1 || months > 36)
    throw new Error("Invalid forecast assumptions");
  let cash = OPENING_CASH;
  return Array.from({ length: months }, (_, i) => {
    const revenue = Math.round(MONTHLY_REVENUE * (1 + scenario.revenueGrowth / 100) ** (i + 1));
    const expense = Math.round(MONTHLY_EXPENSE * (1 + scenario.expenseGrowth / 100) ** (i + 1));
    const timing =
      i === 0 ? Math.round((MONTHLY_REVENUE * (scenario.collectionDays - 30)) / 30) : 0;
    const net = revenue - expense - timing;
    cash += net;
    return {
      month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(
        new Date(Date.UTC(2027, i, 1)),
      ),
      cash,
      revenue,
      expense,
      net,
    };
  });
}

export type Transaction = {
  id: string;
  name: string;
  initials: string;
  category: string;
  date: string;
  amount: number;
  status: "Completed" | "Pending" | "Scheduled";
  account: string;
  reference: string;
  color: string;
};
export type TransactionFilter = {
  search: string;
  status: string;
  direction: string;
  account: string;
};
export function filterTransactions(rows: Transaction[], filters: TransactionFilter): Transaction[] {
  const query = filters.search.trim().toLowerCase();
  return rows.filter(
    (t) =>
      (!query || `${t.name} ${t.category} ${t.reference}`.toLowerCase().includes(query)) &&
      (filters.status === "All statuses" || t.status === filters.status) &&
      (filters.direction === "All cash flows" ||
        (filters.direction === "Money in" ? t.amount > 0 : t.amount < 0)) &&
      (filters.account === "All accounts" || t.account === filters.account),
  );
}

/** Neutralises formula injection in text cells; numeric cells remain numeric. */
export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    let str = String(value);
    if (typeof value === "string" && /^[=+@\-\t\r\n]/.test(str.trimStart())) str = `'${str}`;
    return `"${str.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}
export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
