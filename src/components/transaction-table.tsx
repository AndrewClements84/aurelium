"use client";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { accounts } from "@/lib/data";
import type { Transaction } from "@/lib/finance";
import { Badge, Money } from "./ui";

export function TransactionTable({
  rows,
  onSelect,
  compact = false,
}: {
  rows: Transaction[];
  onSelect: (row: Transaction) => void;
  compact?: boolean;
}) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <caption className="sr-only">
          {compact ? "Recent transactions" : "Transaction ledger"}. Select a counterparty to view
          details.
        </caption>
        <thead>
          <tr>
            <th scope="col">Counterparty</th>
            <th scope="col">Status</th>
            <th scope="col">Date</th>
            {!compact && <th scope="col">Account</th>}
            <th scope="col" className="text-right">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <button
                  className="counterparty"
                  onClick={() => onSelect(row)}
                  aria-label={`View ${row.name}, ${row.id}`}
                >
                  <span className="vendor-icon" style={{ background: row.color }}>
                    {row.initials}
                  </span>
                  <span>
                    <strong>{row.name}</strong>
                    <small>{row.category}</small>
                  </span>
                </button>
              </td>
              <td>
                <Badge
                  tone={
                    row.status === "Completed"
                      ? "positive"
                      : row.status === "Pending"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {row.status}
                </Badge>
              </td>
              <td className="date-cell">
                {new Date(`${row.date}T12:00:00Z`).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  timeZone: "UTC",
                })}
              </td>
              {!compact && (
                <td className="date-cell">{accounts.find((a) => a.id === row.account)?.bank}</td>
              )}
              <td className={`amount-cell ${row.amount > 0 ? "incoming" : ""}`}>
                <span className="amount-direction" aria-hidden="true">
                  {row.amount > 0 ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                </span>
                {row.amount > 0 ? "+" : "−"}
                <Money value={Math.abs(row.amount)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function TransactionDetail({ transaction: t }: { transaction: Transaction }) {
  return (
    <>
      <div className="transaction-summary">
        <span className="vendor-icon large" style={{ background: t.color }}>
          {t.initials}
        </span>
        <h3>{t.name}</h3>
        <p className={t.amount > 0 ? "incoming" : ""}>
          {t.amount > 0 ? "+" : "−"}
          <Money value={Math.abs(t.amount)} />
        </p>
        <Badge
          tone={
            t.status === "Completed" ? "positive" : t.status === "Pending" ? "warning" : "neutral"
          }
        >
          {t.status}
        </Badge>
      </div>
      <dl className="detail-list">
        <div>
          <dt>Transaction ID</dt>
          <dd>{t.id}</dd>
        </div>
        <div>
          <dt>Reference</dt>
          <dd>{t.reference}</dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>
            {new Date(`${t.date}T12:00:00Z`).toLocaleDateString("en-GB", {
              dateStyle: "long",
              timeZone: "UTC",
            })}
          </dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{t.category}</dd>
        </div>
        <div>
          <dt>Account</dt>
          <dd>{accounts.find((a) => a.id === t.account)?.name}</dd>
        </div>
        <div>
          <dt>Ledger currency</dt>
          <dd>GBP</dd>
        </div>
      </dl>
      <p className="dialog-footnote">
        Illustrative transaction. No bank connection or money movement.
      </p>
    </>
  );
}
