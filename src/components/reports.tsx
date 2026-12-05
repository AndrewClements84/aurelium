"use client";

import {
  Download,
  FileChartColumn,
  ArrowLeftRight,
  ChartNoAxesCombined,
  ShieldCheck,
  Clock3,
  Check,
  X,
  Activity,
} from "lucide-react";
import { baselineActivity, history, payments } from "@/lib/data";
import { useWorkspace } from "@/lib/workspace";
import { downloadCsv, toCsv } from "@/lib/finance";
import { exportForecast, exportSnapshot, exportTransactions } from "@/lib/reports";
import { Badge, Money, SectionHeading } from "./ui";
import { FlowChart } from "./charts";

export function Reports() {
  const { decisions, scenario, toast } = useWorkspace();
  function exportAudit() {
    downloadCsv(
      "aurelium-review-audit.csv",
      toCsv(
        ["Payment ID", "Vendor", "Decision", "Reviewer", "Reason", "Timestamp UTC"],
        decisions.map((d) => [
          d.paymentId,
          payments.find((p) => p.id === d.paymentId)?.vendor ?? "",
          d.status,
          "Alex Morgan",
          d.reason,
          d.at,
        ]),
      ),
    );
    toast("Payment review audit exported.");
  }
  const reports = [
    {
      title: "Cash position",
      detail: "Account balances and monthly cash snapshots.",
      icon: FileChartColumn,
      tag: "6 months",
      run: exportSnapshot,
    },
    {
      title: "Transaction ledger",
      detail: "Every sample transaction, ready to reconcile.",
      icon: ArrowLeftRight,
      tag: "36 records",
      run: () => exportTransactions(),
    },
    {
      title: "Scenario forecast",
      detail: "Your saved assumptions and monthly projections.",
      icon: ChartNoAxesCombined,
      tag: "12 months",
      run: () => exportForecast(scenario),
    },
    {
      title: "Payment review audit",
      detail: "Decisions, notes and timestamps in one record.",
      icon: ShieldCheck,
      tag: `${decisions.length} decisions`,
      run: exportAudit,
    },
  ];
  return (
    <>
      <SectionHeading
        eyebrow="THE WHOLE STORY"
        title="Insight. With a paper trail."
        description="Useful reports and a clear record of what changed."
        action={<Badge tone="purple">December 2026 snapshot</Badge>}
      />
      <div className="report-grid">
        {reports.map(({ title, detail, icon: Icon, tag, run }) => (
          <section className="panel report-card" key={title}>
            <div className="report-card-top">
              <span className="report-icon">
                <Icon size={22} />
              </span>
              <Badge>{tag}</Badge>
            </div>
            <h2>{title}</h2>
            <p>{detail}</p>
            <button
              className="report-download"
              onClick={() => {
                run();
                if (title !== "Payment review audit") toast(`${title} exported in GBP.`);
              }}
            >
              <Download size={16} />
              Download CSV<span>GBP</span>
            </button>
          </section>
        ))}
      </div>
      <div className="reports-layout">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Money in. Money out.</h2>
              <p>Six months of financial rhythm.</p>
            </div>
          </div>
          <div className="flow-legend">
            <span>
              <i className="legend-dot purple" />
              Money in
            </span>
            <span>
              <i className="legend-dot light-purple" />
              Money out
            </span>
          </div>
          <FlowChart />
          <details className="chart-data">
            <summary>View cash-flow data</summary>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Month 2026</th>
                    <th className="text-right">Money in</th>
                    <th className="text-right">Money out</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.month}>
                      <td>{h.month}</td>
                      <td className="text-right">
                        <Money value={h.inflow} />
                      </td>
                      <td className="text-right">
                        <Money value={h.outflow} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
        <section className="panel activity-panel">
          <div className="panel-header">
            <div>
              <h2>Workspace activity</h2>
              <p>A record of the moments that matter.</p>
            </div>
            <Activity size={19} className="muted" />
          </div>
          <ol className="activity-list">
            {[...decisions].reverse().map((d) => {
              const payment = payments.find((p) => p.id === d.paymentId)!;
              return (
                <li key={d.paymentId}>
                  <span className={`activity-icon ${d.status === "Rejected" ? "rejected" : ""}`}>
                    {d.status === "Approved" ? <Check size={15} /> : <X size={15} />}
                  </span>
                  <div>
                    <h3>
                      {payment.vendor} {d.status.toLowerCase()}
                    </h3>
                    <p>Alex Morgan · {payment.reference}</p>
                    {d.reason && <blockquote>{d.reason}</blockquote>}
                    <time dateTime={d.at}>
                      {new Date(d.at).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "UTC",
                      })}{" "}
                      UTC
                    </time>
                  </div>
                </li>
              );
            })}
            {baselineActivity.map((item) => (
              <li key={item.id}>
                <span className="activity-icon neutral">
                  <Clock3 size={15} />
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                  <time dateTime={`2026-12-05T${item.time}:00Z`}>5 Dec 2026 · {item.time} UTC</time>
                </div>
              </li>
            ))}
          </ol>
          <p className="activity-footnote">
            Sample events plus reviews saved in this browser. This demo log is editable through
            workspace reset.
          </p>
        </section>
      </div>
      <p className="page-note">
        CSV exports use the GBP source ledger and ISO dates where available. Display currency
        conversion does not change exported values. Aggregate reports and the sample transaction
        subset cover different scopes.
      </p>
    </>
  );
}
