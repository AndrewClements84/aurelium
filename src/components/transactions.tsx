"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Search, SlidersHorizontal, ChevronLeft, ChevronRight, X } from "lucide-react";
import { accounts, transactions } from "@/lib/data";
import { filterTransactions, type Transaction } from "@/lib/finance";
import { exportTransactions } from "@/lib/reports";
import { useWorkspace } from "@/lib/workspace";
import { Empty, Modal, Money, SectionHeading } from "./ui";
import { TransactionDetail, TransactionTable } from "./transaction-table";

export function Transactions() {
  const params = useSearchParams();
  const { toast } = useWorkspace();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [account, setAccount] = useState(
    accounts.some((a) => a.id === params.get("account")) ? params.get("account")! : "All accounts",
  );
  const [status, setStatus] = useState("All statuses");
  const [direction, setDirection] = useState("All cash flows");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Transaction | null>(null);
  useEffect(() => {
    setSearch(params.get("search") ?? "");
    setAccount(
      accounts.some((a) => a.id === params.get("account"))
        ? params.get("account")!
        : "All accounts",
    );
  }, [params]);
  const rows = useMemo(
    () =>
      [...filterTransactions(transactions, { search, account, status, direction })].sort((a, b) =>
        sort === "largest"
          ? Math.abs(b.amount) - Math.abs(a.amount)
          : sort === "oldest"
            ? a.date.localeCompare(b.date)
            : b.date.localeCompare(a.date),
      ),
    [search, account, status, direction, sort],
  );
  useEffect(() => {
    setPage(1);
  }, [search, account, status, direction, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / 8));
  const safePage = Math.min(page, pages);
  const incoming = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outgoing = rows.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const hasFilters =
    search ||
    account !== "All accounts" ||
    status !== "All statuses" ||
    direction !== "All cash flows";
  function clear() {
    setSearch("");
    setAccount("All accounts");
    setStatus("All statuses");
    setDirection("All cash flows");
  }
  return (
    <>
      <SectionHeading
        eyebrow="EVERY MOVEMENT, IN VIEW"
        title="Follow the flow."
        description="The detail behind every financial decision."
        action={
          <button
            className="button primary"
            disabled={!rows.length}
            onClick={() => {
              exportTransactions(rows);
              toast(`${rows.length} matching transactions exported in GBP.`);
            }}
          >
            <Download size={16} />
            Export transactions
          </button>
        }
      />
      <div className="ledger-stats">
        <div>
          <span>Matching transactions</span>
          <strong>
            {rows.length}
            <small>of {transactions.length}</small>
          </strong>
        </div>
        <div>
          <span>Money in · matching rows</span>
          <strong className="incoming">
            <Money value={incoming} />
          </strong>
        </div>
        <div>
          <span>Money out · matching rows</span>
          <strong>
            <Money value={outgoing} />
          </strong>
        </div>
      </div>
      <section className="panel ledger-panel">
        <div className="filter-toolbar">
          <div className="search-field">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, category or reference…"
              aria-label="Search transactions"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-selects">
            <SlidersHorizontal size={17} className="muted" />
            <label>
              <span className="sr-only">Filter by status</span>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                {["All statuses", "Completed", "Pending", "Scheduled"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by cash flow</span>
              <select
                className="select"
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
              >
                {["All cash flows", "Money in", "Money out"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by account</span>
              <select
                className="select"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
              >
                <option>All accounts</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.bank}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="ledger-subtoolbar">
          <span>
            {hasFilters ? "Filtered ledger" : "All transactions"}
            {hasFilters && (
              <button className="clear-filter" onClick={clear}>
                <X size={13} />
                Clear filters
              </button>
            )}
          </span>
          <label className="sort-label">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="largest">Largest amount</option>
            </select>
          </label>
        </div>
        {rows.length ? (
          <TransactionTable
            rows={rows.slice((safePage - 1) * 8, safePage * 8)}
            onSelect={setSelected}
          />
        ) : (
          <Empty
            title="No movements match just yet."
            description="Try another name, reference, or combination of filters."
            action={
              <button className="button secondary" onClick={clear}>
                Clear filters
              </button>
            }
          />
        )}
        <div className="pagination">
          <span>
            {rows.length
              ? `${(safePage - 1) * 8 + 1}–${Math.min(safePage * 8, rows.length)} of ${rows.length} transactions`
              : "0 transactions"}
          </span>
          <div>
            <button
              className="icon-button"
              disabled={safePage === 1}
              onClick={() => setPage((p) => p - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>
            <span>
              Page {safePage} of {pages}
            </span>
            <button
              className="icon-button"
              disabled={safePage === pages}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
      <p className="page-note">
        Sample ledger for 18 November–5 December 2026. Matching totals include all displayed
        statuses. The ledger is a representative subset of the aggregate cash snapshot.
      </p>
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Transaction details">
        {selected && <TransactionDetail transaction={selected} />}
      </Modal>
    </>
  );
}
