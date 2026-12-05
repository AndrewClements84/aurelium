"use client";

import { useState } from "react";
import { Check, ShieldCheck, Clock3, X, FileText, LockKeyhole } from "lucide-react";
import { accounts, payments, type Payment } from "@/lib/data";
import { useWorkspace, type Decision } from "@/lib/workspace";
import { Badge, Empty, Modal, Money, SectionHeading } from "./ui";

const tabs = ["Awaiting review", "Approved", "Rejected"] as const;
export function Approvals() {
  const { decisions, decide, hydrated } = useWorkspace();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Awaiting review");
  const [selected, setSelected] = useState<Payment | null>(null);
  const [action, setAction] = useState<Decision["status"] | null>(null);
  const [reason, setReason] = useState("");
  const getStatus = (id: string) =>
    decisions.find((d) => d.paymentId === id)?.status ?? "Awaiting review";
  const rows = payments.filter((p) => getStatus(p.id) === tab);
  const pending = payments.filter((p) => getStatus(p.id) === "Awaiting review");
  const selectedDecision = decisions.find((d) => d.paymentId === selected?.id);
  function close() {
    setSelected(null);
    setAction(null);
    setReason("");
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !action) return;
    decide(selected.id, action, reason);
    close();
  }
  return (
    <>
      <SectionHeading
        eyebrow="CONFIDENCE IN EVERY DECISION"
        title="A thoughtful second look."
        description="Review the details. Keep your team moving."
        action={
          <span className="permission-pill">
            <LockKeyhole size={15} />
            Admin review access
          </span>
        }
      />
      <div className="approval-summary">
        <div>
          <span className="approval-summary-icon">
            <Clock3 size={23} />
          </span>
          <div>
            <span>Awaiting your review</span>
            <strong>{pending.length} payments</strong>
          </div>
        </div>
        <div>
          <span>Total payment value</span>
          <strong>
            <Money value={pending.reduce((s, p) => s + p.amount, 0)} />
          </strong>
        </div>
        <div>
          <span>Review policy</span>
          <strong>One admin review</strong>
          <small>Illustrative workflow</small>
        </div>
        <ShieldCheck className="summary-watermark" size={82} strokeWidth={1} />
      </div>
      <section className="panel approvals-panel">
        <div className="tabs" role="tablist" aria-label="Payment status">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              id={`tab-${t.replaceAll(" ", "-")}`}
              aria-selected={tab === t}
              aria-controls="payment-panel"
              tabIndex={tab === t ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const idx = (tabs.indexOf(t) + (e.key === "ArrowRight" ? 1 : 2)) % 3;
                  const next = tabs[idx]!;
                  setTab(next);
                  document.getElementById(`tab-${next.replaceAll(" ", "-")}`)?.focus();
                }
              }}
              onClick={() => setTab(t)}
            >
              {t}
              <span>{payments.filter((p) => getStatus(p.id) === t).length}</span>
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id="payment-panel"
          aria-labelledby={`tab-${tab.replaceAll(" ", "-")}`}
          tabIndex={0}
        >
          {rows.length ? (
            <div className="payment-list">
              {rows.map((p) => {
                const d = decisions.find((d) => d.paymentId === p.id);
                return (
                  <article className="payment-row" key={p.id}>
                    <span className="vendor-icon">{p.initials}</span>
                    <div className="payment-vendor">
                      <h2>{p.vendor}</h2>
                      <p>
                        {p.category} <span>·</span> {p.reference}
                      </p>
                      <small>Requested by {p.requester}</small>
                    </div>
                    <div className="payment-due">
                      <span>{d ? "Reviewed" : "Due date"}</span>
                      <strong>
                        {new Date(d?.at ?? `${p.due}T12:00:00Z`).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </strong>
                    </div>
                    <div className="payment-amount">
                      <strong>
                        <Money value={p.amount} />
                      </strong>
                      <Badge
                        tone={
                          d?.status === "Approved"
                            ? "positive"
                            : d?.status === "Rejected"
                              ? "negative"
                              : "warning"
                        }
                      >
                        {d?.status ?? "Awaiting review"}
                      </Badge>
                    </div>
                    <button
                      className="button secondary"
                      disabled={!hydrated}
                      aria-label={`${d ? "View" : "Review"} ${p.vendor}`}
                      onClick={() => {
                        setSelected(p);
                        setReason("");
                        setAction(null);
                      }}
                    >
                      {d ? "View details" : "Review"}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <Empty
              title={
                tab === "Awaiting review"
                  ? "All clear. Nicely done."
                  : `No ${tab.toLowerCase()} payments yet.`
              }
              description={
                tab === "Awaiting review"
                  ? "Your team’s payments have all been reviewed. Find the decisions in the other tabs."
                  : "Reviewed payments will appear here, together with their decision details."
              }
            />
          )}
        </div>
      </section>
      <div className="workflow-note">
        <ShieldCheck size={21} />
        <div>
          <h3>A clear record of every review.</h3>
          <p>
            Decisions are saved with a timestamp and visible in Reports & activity. This sample
            workflow records a review only; no payments are executed and cash balances stay at the
            snapshot value.
          </p>
        </div>
      </div>
      <Modal
        open={!!selected}
        onClose={close}
        title={
          action
            ? action === "Approved"
              ? "Confirm payment approval"
              : "Record a rejection"
            : "Payment review"
        }
      >
        {selected && (
          <>
            <div className="payment-modal-hero">
              <span className="vendor-icon large">{selected.initials}</span>
              <div>
                <h3>{selected.vendor}</h3>
                <p>
                  {selected.category} · {selected.reference}
                </p>
              </div>
              <strong>
                <Money value={selected.amount} />
              </strong>
            </div>
            {!action && (
              <>
                <dl className="detail-list">
                  <div>
                    <dt>Requested by</dt>
                    <dd>{selected.requester}</dd>
                  </div>
                  <div>
                    <dt>Payment reference</dt>
                    <dd>{selected.reference}</dd>
                  </div>
                  <div>
                    <dt>Due date</dt>
                    <dd>
                      {new Date(`${selected.due}T12:00:00Z`).toLocaleDateString("en-GB", {
                        dateStyle: "long",
                        timeZone: "UTC",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt>Source account</dt>
                    <dd>{accounts.find((a) => a.id === selected.account)?.name}</dd>
                  </div>
                  <div>
                    <dt>Ledger currency</dt>
                    <dd>GBP</dd>
                  </div>
                </dl>
                {selectedDecision ? (
                  <div className="decision-record">
                    <Badge tone={selectedDecision.status === "Approved" ? "positive" : "negative"}>
                      {selectedDecision.status}
                    </Badge>
                    <p>
                      Reviewed by Alex Morgan on{" "}
                      {new Date(selectedDecision.at).toLocaleString("en-GB", { timeZone: "UTC" })}{" "}
                      UTC.
                    </p>
                    {selectedDecision.reason && <blockquote>{selectedDecision.reason}</blockquote>}
                  </div>
                ) : (
                  <>
                    <div className="review-checklist">
                      <FileText size={18} />
                      <p>
                        Check the counterparty, reference and amount before recording your decision.
                      </p>
                    </div>
                    <div className="modal-actions">
                      <button className="button danger-ghost" onClick={() => setAction("Rejected")}>
                        <X size={16} />
                        Reject payment
                      </button>
                      <button className="button primary" onClick={() => setAction("Approved")}>
                        <Check size={16} />
                        Approve payment
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
            {action && (
              <form onSubmit={submit}>
                <p className="confirmation-copy">
                  {action === "Approved"
                    ? "Record approval for this payment? The decision becomes part of your demo audit trail."
                    : "Please give the requester a clear reason for this decision."}
                </p>
                <label className="field-label">
                  {action === "Rejected" ? "Reason for rejection" : "Review note (optional)"}
                  <textarea
                    autoFocus
                    value={reason}
                    maxLength={300}
                    required={action === "Rejected"}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={
                      action === "Rejected"
                        ? "For example: the invoice reference needs updating."
                        : "Add context for your team…"
                    }
                    rows={3}
                  />
                </label>
                <p className="helper-text">{reason.length}/300 characters · No money will move.</p>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setAction(null)}
                  >
                    Back to review
                  </button>
                  <button
                    type="submit"
                    className={`button ${action === "Approved" ? "primary" : "danger"}`}
                    disabled={!hydrated || !!selectedDecision}
                  >
                    {action === "Approved" ? "Confirm approval" : "Confirm rejection"}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
