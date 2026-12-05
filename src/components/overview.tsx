"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Download,
  CalendarDays,
  Landmark,
  Sparkles,
  ChartNoAxesCombined,
  ShieldCheck,
  ChevronRight,
  Info,
} from "lucide-react";
import { accounts, cashHistoryForPeriod, payments, transactions } from "@/lib/data";
import {
  forecast,
  type Transaction,
  OPENING_CASH,
  MONTHLY_REVENUE,
  MONTHLY_EXPENSE,
} from "@/lib/finance";
import { useWorkspace } from "@/lib/workspace";
import { exportSnapshot } from "@/lib/reports";
import { Badge, Modal, Money, SectionHeading, Trend } from "./ui";
import { CashChart } from "./charts";
import { TransactionTable, TransactionDetail } from "./transaction-table";

export function Overview() {
  const [period, setPeriod] = useState("6M");
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const { decisions, scenario, toast } = useWorkspace();
  const account = accounts.find((a) => a.id === accountId);
  const pending = payments.filter((p) => !decisions.some((d) => d.paymentId === p.id));
  const accountTotal = accounts.reduce((sum, a) => sum + a.balance, 0);
  const projected = forecast(scenario, 3).at(-1)!.cash;
  const chartData = cashHistoryForPeriod(period);
  const startBalance = chartData[0]!.balance;
  let angle = 0;
  const allocation = accounts
    .map((a) => {
      const start = angle;
      angle += (a.balance / accountTotal) * 100;
      return `${a.color} ${start}% ${angle - 0.5}%, white ${angle - 0.5}% ${angle}%`;
    })
    .join(", ");
  const growth = (((OPENING_CASH - startBalance) / startBalance) * 100).toFixed(1);
  return (
    <>
      <SectionHeading
        eyebrow="YOUR FINANCIAL PULSE"
        title="Clarity for what comes next."
        description="A little perspective. A lot more possibility."
        action={
          <>
            <span className="date-pill">
              <CalendarDays size={16} />
              December 2026
            </span>
            <button
              className="button primary"
              onClick={() => {
                exportSnapshot();
                toast("Cash snapshot exported in GBP.");
              }}
            >
              <Download size={16} />
              Export report
            </button>
          </>
        }
      />
      <div className="summary-grid">
        <Metric
          title="Total cash balance"
          value={OPENING_CASH}
          icon={<Wallet size={19} />}
          trend="6.8%"
          note="vs. previous month"
          featured
        />
        <Metric
          title="Money in"
          value={MONTHLY_REVENUE}
          icon={<ArrowDownLeft size={19} />}
          trend="8.8%"
          note="vs. October inflow"
        />
        <Metric
          title="Money out"
          value={MONTHLY_EXPENSE}
          icon={<ArrowUpRight size={19} />}
          trend="0.5%"
          note="vs. previous month"
          down
        />
        <Metric
          title="Net cash flow"
          value={MONTHLY_REVENUE - MONTHLY_EXPENSE}
          icon={<ArrowLeftRight size={19} />}
          trend="Positive"
          note="for 6 consecutive months"
        />
      </div>
      <div className="overview-main-grid">
        <section className="panel cash-panel">
          <div className="panel-header">
            <div>
              <h2>Cash at a glance</h2>
              <p>Your cash position, moving in the right direction.</p>
            </div>
            <div className="segmented" aria-label="Chart period">
              {["1M", "3M", "6M"].map((p) => (
                <button key={p} aria-pressed={p === period} onClick={() => setPeriod(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-summary">
            <strong>
              <Money value={OPENING_CASH} />
            </strong>
            <Trend>{growth}%</Trend>
            <span>
              over {period === "1M" ? "the last month" : period === "3M" ? "3 months" : "6 months"}
            </span>
          </div>
          <CashChart period={period} />
          <div className="chart-bottom">
            <span>
              <i className="legend-dot purple" />
              Total cash balance
            </span>
            <span>
              Across {accounts.length} accounts{" "}
              <Info size={13} aria-label="Illustrative monthly snapshots" />
            </span>
          </div>
          <details className="chart-data">
            <summary>View chart data</summary>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>2026</th>
                    <th className="text-right">Closing balance</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((h) => (
                    <tr key={h.month}>
                      <td>{h.month}</td>
                      <td className="text-right">
                        <Money value={h.balance} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
        <div className="overview-right">
          <section className="panel allocation-panel">
            <div className="panel-header">
              <h2>Cash allocation</h2>
              <Landmark size={18} className="muted" />
            </div>
            <div className="allocation-content">
              <div
                className="donut"
                role="img"
                style={{ background: `conic-gradient(${allocation})` }}
                aria-label={`Cash allocation: ${accounts.map((a) => `${((a.balance / accountTotal) * 100).toFixed(1)} percent ${a.name}`).join(", ")}`}
              >
                <div>
                  <span>{accounts.length}</span>
                  <small>accounts</small>
                </div>
              </div>
              <div className="allocation-legend">
                {accounts.map((a) => (
                  <div key={a.id}>
                    <span>
                      <i className="legend-dot" style={{ background: a.color }} />
                      {a.name.split(" ")[0]}
                    </span>
                    <strong>{((a.balance / accountTotal) * 100).toFixed(1)}%</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="allocation-footer">
              <span>Available to put to work</span>
              <strong>
                <Money value={OPENING_CASH - 75_000_000} compact />
              </strong>
            </div>
          </section>
          <section className="foresight-card">
            <div className="foresight-art" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="foresight-label">
              <Sparkles size={15} />A LITTLE FORESIGHT
            </div>
            <h2>
              Make your next move
              <br />
              with confidence.
            </h2>
            <p>
              Your saved scenario projects{" "}
              <strong>
                <Money value={projected} compact />
              </strong>{" "}
              in cash by March 2027.
            </p>
            <Link href="/forecast/">
              Explore your forecast <ChartNoAxesCombined size={16} />
            </Link>
          </section>
        </div>
      </div>
      <section className="accounts-section">
        <div className="section-title">
          <h2>
            Your accounts <span className="count-pill">3</span>
          </h2>
          <span className="subtle-label">A connected view of your capital</span>
        </div>
        <div className="accounts-grid">
          {accounts.map((a, i) => (
            <button className="account-card" key={a.id} onClick={() => setAccountId(a.id)}>
              <div className="account-card-top">
                <span
                  className="bank-symbol"
                  style={{ color: a.color, background: `${a.color}12` }}
                >
                  {i === 0 ? (
                    <Landmark size={21} />
                  ) : i === 1 ? (
                    <span className="meridian-mark">m</span>
                  ) : (
                    <ShieldCheck size={21} />
                  )}
                </span>
                <div>
                  <strong>{a.bank}</strong>
                  <small>
                    {a.name} <span>·· {a.last4}</span>
                  </small>
                </div>
                <ChevronRight size={16} className="muted" />
              </div>
              <div className="account-card-bottom">
                <strong>
                  <Money value={a.balance} />
                </strong>
                <svg width="86" height="28" viewBox="0 0 86 28" aria-hidden="true">
                  <path
                    d={
                      i === 0
                        ? "M1 25L12 19L20 22L30 12L40 17L49 8L59 12L70 4L85 1"
                        : i === 1
                          ? "M1 24L12 21L23 24L35 15L45 17L56 9L66 12L76 4L85 7"
                          : "M1 25L14 25L14 20L29 20L29 15L43 15L43 11L58 11L58 6L73 6L73 2L85 2"
                    }
                    fill="none"
                    stroke={a.color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </section>
      <div className="overview-bottom-grid">
        <section className="panel recent-panel">
          <div className="panel-header">
            <div>
              <h2>Recent transactions</h2>
              <p>The latest movements across your accounts.</p>
            </div>
            <Link className="text-link" href="/transactions/">
              View all transactions
            </Link>
          </div>
          <TransactionTable rows={transactions.slice(0, 5)} onSelect={setSelected} compact />
        </section>
        <section className="panel reviews-card">
          <div className="panel-header">
            <h2>A moment of your attention</h2>
            <span className="review-icon">
              <ShieldCheck size={19} />
            </span>
          </div>
          <div className="review-count">
            {pending.length}
            <span>payments to review</span>
          </div>
          <p>
            {pending.length
              ? "A few quick reviews to keep business moving."
              : "Everything is reviewed. You’re all caught up."}
          </p>
          <div className="review-avatars">
            <span>JT</span>
            <span>AM</span>
            <span>SP</span>
            <small>From your team</small>
          </div>
          <div className="review-total">
            <span>Total awaiting review</span>
            <strong>
              <Money value={pending.reduce((s, p) => s + p.amount, 0)} />
            </strong>
          </div>
          <Link href="/approvals/" className="button secondary full-width">
            Review payments <ShieldCheck size={16} />
          </Link>
          <p className="review-note">Thoughtful checks. Smoother operations.</p>
        </section>
      </div>
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Transaction details">
        {selected && <TransactionDetail transaction={selected} />}
      </Modal>
      <Modal
        open={!!account}
        onClose={() => setAccountId(null)}
        title={account ? account.name : "Account details"}
      >
        {account && (
          <>
            <div className="account-modal-balance">
              <p>
                {account.bank} · ending {account.last4}
              </p>
              <h3>
                <Money value={account.balance} />
              </h3>
              <Badge tone="positive">Available balance</Badge>
            </div>
            <dl className="detail-list">
              <div>
                <dt>Account type</dt>
                <dd>{account.name}</dd>
              </div>
              <div>
                <dt>Ledger currency</dt>
                <dd>GBP</dd>
              </div>
              <div>
                <dt>Data source</dt>
                <dd>Illustrative snapshot</dd>
              </div>
              <div>
                <dt>As of</dt>
                <dd>5 December 2026</dd>
              </div>
            </dl>
            <Link
              className="button secondary full-width"
              href={`/transactions/?account=${account.id}`}
            >
              View account transactions
            </Link>
          </>
        )}
      </Modal>
    </>
  );
}
function Metric({
  title,
  value,
  icon,
  trend,
  note,
  featured = false,
  down = false,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  trend: string;
  note: string;
  featured?: boolean;
  down?: boolean;
}) {
  return (
    <section className={`metric-card ${featured ? "featured" : ""}`}>
      <div className="metric-top">
        <h2>{title}</h2>
        <span className="metric-icon">{icon}</span>
      </div>
      <p className="metric-value">
        <Money value={value} />
      </p>
      <div className="metric-foot">
        <Trend down={down}>{trend}</Trend>
        <span>{note}</span>
      </div>
    </section>
  );
}
