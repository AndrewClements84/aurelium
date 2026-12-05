import { accounts, history, transactions } from "./data";
import { downloadCsv, forecast, toCsv, type Scenario, type Transaction } from "./finance";

export function exportTransactions(rows: Transaction[] = transactions) {
  downloadCsv(
    "aurelium-transactions-gbp.csv",
    toCsv(
      ["ID", "Date", "Counterparty", "Category", "Amount GBP", "Status", "Account", "Reference"],
      rows.map((t) => [
        t.id,
        t.date,
        t.name,
        t.category,
        t.amount / 100,
        t.status,
        t.account,
        t.reference,
      ]),
    ),
  );
}
export function exportForecast(scenario: Scenario) {
  downloadCsv(
    "aurelium-forecast-gbp.csv",
    toCsv(
      [
        "Month 2027",
        "Revenue GBP",
        "Expenses GBP",
        "Net cash GBP",
        "Closing cash GBP",
        "Revenue growth %",
        "Expense growth %",
        "Collection days",
      ],
      forecast(scenario).map((p) => [
        p.month,
        p.revenue / 100,
        p.expense / 100,
        p.net / 100,
        p.cash / 100,
        scenario.revenueGrowth,
        scenario.expenseGrowth,
        scenario.collectionDays,
      ]),
    ),
  );
}
export function exportSnapshot() {
  downloadCsv(
    "aurelium-cash-snapshot-gbp.csv",
    toCsv(
      ["Section", "Period or account", "Cash balance GBP", "Inflow GBP", "Outflow GBP"],
      [
        ...accounts.map((a) => ["Account", `${a.bank} / ${a.name}`, a.balance / 100, "", ""]),
        ...history.map((h) => [
          "Monthly snapshot 2026",
          h.month,
          h.balance / 100,
          h.inflow / 100,
          h.outflow / 100,
        ]),
      ],
    ),
  );
}
