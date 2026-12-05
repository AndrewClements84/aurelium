import type { Transaction } from "./finance";

export const accounts = [
  {
    id: "operating",
    name: "Operating account",
    bank: "Northbank",
    balance: 145_628_000,
    last4: "4821",
    color: "#7565db",
    change: "+8.2%",
  },
  {
    id: "treasury",
    name: "Treasury account",
    bank: "Meridian",
    balance: 64_264_000,
    last4: "2094",
    color: "#2b8e79",
    change: "+4.6%",
  },
  {
    id: "reserve",
    name: "Reserve account",
    bank: "Vault",
    balance: 34_000_000,
    last4: "7786",
    color: "#d69b48",
    change: "+2.1%",
  },
];

const vendors = [
  ["Acme Studio", "AS", "Client payment", 28_400_00, "#edf1ff", "operating"],
  ["Cloud infrastructure", "CL", "Infrastructure", -48_500_00, "#e9eff9", "operating"],
  ["Horizon Partners", "HP", "Client payment", 64_000_00, "#e7f4ee", "treasury"],
  ["Workspace London", "WL", "Office & facilities", -8_200_00, "#f7eddf", "operating"],
  ["Figma", "Fi", "Software", -1_240_00, "#f1ebfb", "operating"],
  ["Northstar Labs", "NL", "Client payment", 42_600_00, "#ebf1fc", "treasury"],
  ["Team payroll", "TP", "People", -112_500_00, "#e7f1ed", "operating"],
  ["Linear", "Li", "Software", -680_00, "#eeedfc", "operating"],
  ["Oak & Co", "OC", "Professional services", -6_400_00, "#f4eee7", "operating"],
  ["Vertex Digital", "VD", "Client payment", 36_800_00, "#e5f4f2", "treasury"],
  ["Reserve contribution", "RC", "Internal transfer", -15_000_00, "#f3efdf", "reserve"],
  ["Atlas Ventures", "AV", "Client payment", 58_000_00, "#ebeffb", "operating"],
] as const;
export const transactions: Transaction[] = Array.from({ length: 36 }, (_, i) => {
  const v = vendors[i % vendors.length]!;
  const date = new Date(Date.UTC(2026, 11, 5 - Math.floor(i / 2))).toISOString().slice(0, 10);
  return {
    id: `TX-${String(2048 - i)}`,
    name: v[0],
    initials: v[1],
    category: v[2],
    date,
    amount: v[3] + (i >= 12 ? (v[3] > 0 ? 120_00 : -40_00) * Math.floor(i / 12) : 0),
    status: i === 1 || i === 4 ? "Pending" : i === 3 ? "Scheduled" : "Completed",
    account: v[5],
    reference: `AUR-${20261205 - i}`,
    color: v[4],
  };
});

export const history = [
  { month: "Jul", balance: 178_240_000, inflow: 37_800_000, outflow: 30_500_000 },
  { month: "Aug", balance: 186_520_000, inflow: 39_200_000, outflow: 30_920_000 },
  { month: "Sep", balance: 198_680_000, inflow: 42_300_000, outflow: 30_140_000 },
  { month: "Oct", balance: 210_942_000, inflow: 43_000_000, outflow: 30_738_000 },
  { month: "Nov", balance: 228_342_000, inflow: 48_500_000, outflow: 31_100_000 },
  { month: "Dec", balance: 243_892_000, inflow: 46_800_000, outflow: 31_250_000 },
];
export type Payment = {
  id: string;
  vendor: string;
  initials: string;
  amount: number;
  category: string;
  due: string;
  requester: string;
  reference: string;
  account: string;
};
export const payments: Payment[] = [
  {
    id: "PAY-001",
    vendor: "Cloud infrastructure",
    initials: "CL",
    amount: 48_500_00,
    category: "Infrastructure",
    due: "2026-12-08",
    requester: "Jamie Taylor",
    reference: "INV-4820",
    account: "operating",
  },
  {
    id: "PAY-002",
    vendor: "Figma",
    initials: "Fi",
    amount: 1_240_00,
    category: "Software",
    due: "2026-12-10",
    requester: "Alex Morgan",
    reference: "FIG-1284",
    account: "operating",
  },
  {
    id: "PAY-003",
    vendor: "Oak & Co",
    initials: "OC",
    amount: 6_400_00,
    category: "Professional services",
    due: "2026-12-12",
    requester: "Sam Patel",
    reference: "OAK-326",
    account: "operating",
  },
  {
    id: "PAY-004",
    vendor: "Workspace London",
    initials: "WL",
    amount: 8_200_00,
    category: "Office & facilities",
    due: "2026-12-15",
    requester: "Jamie Taylor",
    reference: "WSP-1248",
    account: "operating",
  },
];
export const baselineActivity = [
  {
    id: "event-1",
    title: "Monthly forecast refreshed",
    detail: "December snapshot · 12-month horizon",
    time: "09:42",
    type: "forecast",
  },
  {
    id: "event-2",
    title: "Horizon Partners payment received",
    detail: "Treasury account · £64,000",
    time: "09:18",
    type: "payment",
  },
  {
    id: "event-3",
    title: "Cash buffer threshold checked",
    detail: "Combined cash above the £750,000 reserve",
    time: "08:30",
    type: "system",
  },
];

export function cashHistoryForPeriod(period: string): { month: string; balance: number }[] {
  return period === "1M"
    ? [
        { month: "5 Nov", balance: 228_342_000 },
        { month: "12 Nov", balance: 230_680_000 },
        { month: "20 Nov", balance: 236_200_000 },
        { month: "27 Nov", balance: 233_900_000 },
        { month: "5 Dec", balance: 243_892_000 },
      ]
    : history.slice(period === "3M" ? -3 : 0);
}
