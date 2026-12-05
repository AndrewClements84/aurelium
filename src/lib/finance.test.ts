import { describe, expect, it } from "vitest";
import { accounts, transactions } from "./data";
import {
  DEFAULT_SCENARIO,
  filterTransactions,
  forecast,
  MONTHLY_EXPENSE,
  MONTHLY_REVENUE,
  OPENING_CASH,
  toCsv,
} from "./finance";
import { parseWorkspace } from "./workspace";

describe("cash model", () => {
  it("reconciles the opening balance to all accounts", () => {
    expect(accounts.reduce((s, a) => s + a.balance, 0)).toBe(OPENING_CASH);
  });
  it("conserves cash with constant revenue and expenses", () => {
    const result = forecast({ revenueGrowth: 0, expenseGrowth: 0, collectionDays: 30 });
    expect(result.at(-1)!.cash).toBe(OPENING_CASH + 12 * (MONTHLY_REVENUE - MONTHLY_EXPENSE));
    let previous = OPENING_CASH;
    result.forEach((point) => {
      expect(point.cash).toBe(previous + point.net);
      expect(Number.isSafeInteger(point.cash)).toBe(true);
      previous = point.cash;
    });
  });
  it("applies collection timing once, rather than losing revenue each month", () => {
    const normal = forecast({ ...DEFAULT_SCENARIO, collectionDays: 30 });
    const late = forecast({ ...DEFAULT_SCENARIO, collectionDays: 60 });
    normal.forEach((point, i) => expect(point.cash - late[i]!.cash).toBe(MONTHLY_REVENUE));
  });
  it("responds to growth and expense sensitivity", () => {
    const baseline = forecast(DEFAULT_SCENARIO).at(-1)!.cash;
    expect(forecast({ ...DEFAULT_SCENARIO, revenueGrowth: 5 }).at(-1)!.cash).toBeGreaterThan(
      baseline,
    );
    expect(forecast({ ...DEFAULT_SCENARIO, expenseGrowth: 5 }).at(-1)!.cash).toBeLessThan(baseline);
  });
  it("rejects out-of-range and non-finite input", () => {
    for (const scenario of [
      { ...DEFAULT_SCENARIO, revenueGrowth: NaN },
      { ...DEFAULT_SCENARIO, collectionDays: 99 },
      { ...DEFAULT_SCENARIO, expenseGrowth: Infinity },
    ])
      expect(() => forecast(scenario)).toThrow();
    expect(() => forecast(DEFAULT_SCENARIO, 0)).toThrow();
    expect(() => forecast(DEFAULT_SCENARIO, 37)).toThrow();
  });
});
describe("ledger and reports", () => {
  it("combines query, status, direction and account filters", () => {
    const result = filterTransactions(transactions, {
      search: "horizon",
      status: "Completed",
      direction: "Money in",
      account: "treasury",
    });
    expect(result.length).toBe(3);
    expect(
      result.every(
        (t) =>
          t.name === "Horizon Partners" &&
          t.account === "treasury" &&
          t.amount > 0 &&
          t.status === "Completed",
      ),
    ).toBe(true);
  });
  it("quotes CSV cells and neutralises spreadsheet formula injection", () => {
    const csv = toCsv(
      ["Name", "Amount"],
      [
        ['=HYPERLINK("x")', -42],
        ['a,b\n"c"', 10],
        ["   @SUM(1)", 0],
      ],
    );
    expect(csv).toContain('"\'=HYPERLINK(""x"")"');
    expect(csv).toContain('"-42"');
    expect(csv).toContain('"a,b\n""c"""');
    expect(csv).toContain('"\'   @SUM(1)"');
  });
});
describe("saved workspace boundary", () => {
  const valid = {
    version: 1,
    scenario: DEFAULT_SCENARIO,
    currency: "GBP",
    decisions: [
      { paymentId: "PAY-001", status: "Approved", reason: "Checked", at: "2026-12-05T10:00:00Z" },
    ],
  };
  it("restores validated decisions and assumptions", () =>
    expect(parseWorkspace(JSON.stringify(valid))?.decisions).toHaveLength(1));
  it("recovers from invalid JSON, unknown versions and corrupt scenarios", () => {
    expect(parseWorkspace("{broken")).toBeNull();
    expect(parseWorkspace(JSON.stringify({ ...valid, version: 2 }))).toBeNull();
    expect(
      parseWorkspace(
        JSON.stringify({ ...valid, scenario: { ...DEFAULT_SCENARIO, revenueGrowth: "2" } }),
      ),
    ).toBeNull();
  });
  it("rejects unknown, duplicate, or malformed decisions", () => {
    expect(
      parseWorkspace(
        JSON.stringify({ ...valid, decisions: [...valid.decisions, ...valid.decisions] }),
      ),
    ).toBeNull();
    expect(
      parseWorkspace(
        JSON.stringify({ ...valid, decisions: [{ ...valid.decisions[0], paymentId: "PAY-999" }] }),
      ),
    ).toBeNull();
    expect(
      parseWorkspace(
        JSON.stringify({
          ...valid,
          decisions: [{ ...valid.decisions[0], status: "Rejected", reason: "" }],
        }),
      ),
    ).toBeNull();
    expect(parseWorkspace(JSON.stringify({ ...valid, decisions: [null] }))).toBeNull();
  });
});
