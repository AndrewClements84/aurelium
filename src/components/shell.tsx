"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  ShieldCheck,
  FileChartColumn,
  Settings2,
  Bell,
  Search,
  ChevronDown,
  Menu,
  X,
  Command,
  CircleHelp,
  Sparkles,
  Check,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { Logo, Modal, Badge } from "./ui";
import { useWorkspace } from "@/lib/workspace";
import { payments } from "@/lib/data";
import type { Currency } from "@/lib/finance";

const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/transactions/", label: "Transactions", icon: ArrowLeftRight },
  { href: "/forecast/", label: "Forecasting", icon: ChartNoAxesCombined },
  { href: "/approvals/", label: "Approvals", icon: ShieldCheck },
  { href: "/reports/", label: "Reports & activity", icon: FileChartColumn },
];
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const workspace = useWorkspace();
  const [mobile, setMobile] = useState(false);
  const [command, setCommand] = useState(false);
  const [query, setQuery] = useState("");
  const [settings, setSettings] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [help, setHelp] = useState(false);
  const pending = payments.length - workspace.decisions.length;
  const current = navigation.find((n) => n.href === pathname)?.label ?? "Workspace";
  useEffect(() => {
    setMobile(false);
  }, [pathname]);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommand((v) => !v);
      }
      if (e.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {mobile && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <Link href="/" aria-label="Aurelium overview">
            <Logo />
          </Link>
          <button
            className="icon-button mobile-only"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>
        <button className="workspace-switch" onClick={() => setSettings(true)}>
          <span className="workspace-avatar">N</span>
          <span>
            <strong>Northstar</strong>
            <small>Finance workspace</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <p className="nav-section-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-link ${pathname === href ? "active" : ""}`}
              aria-current={pathname === href ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.7} />
              <span>{label}</span>
              {label === "Approvals" && pending > 0 && <span className="nav-count">{pending}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-insight">
            <span className="insight-star">
              <Sparkles size={18} />
            </span>
            <h3>A little more foresight.</h3>
            <p>Explore the possibilities before you make a move.</p>
            <Link href="/forecast/">
              Build a scenario <ChartNoAxesCombined size={15} />
            </Link>
          </div>
          <button className="nav-link" onClick={() => setHelp(true)}>
            <CircleHelp size={19} />
            <span>Help & resources</span>
          </button>
          <button className="nav-link" onClick={() => setSettings(true)}>
            <Settings2 size={19} />
            <span>Workspace settings</span>
          </button>
          <button className="profile" onClick={() => setSettings(true)}>
            <span className="avatar">AM</span>
            <span>
              <strong>Alex Morgan</strong>
              <small>Workspace admin</small>
            </span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>
      <div className="app-content">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-only"
              aria-label="Open navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(true)}
            >
              <Menu size={22} />
            </button>
            <span className="breadcrumb-parent">
              Workspace <span>/</span>
            </span>
            <strong>{current}</strong>
          </div>
          <div className="topbar-actions">
            <button
              className="search-trigger"
              aria-label="Search workspace"
              onClick={() => {
                setQuery("");
                setCommand(true);
              }}
            >
              <Search size={16} />
              <span>Search anything…</span>
              <kbd>⌘ K</kbd>
            </button>
            <Badge tone="purple">Demo workspace</Badge>
            <button
              className="notification-button icon-button"
              onClick={() => setNotifications(true)}
              aria-label={`Notifications, ${pending} payments to review`}
            >
              <Bell size={19} />
              {pending > 0 && <span />}
            </button>
            <span className="topbar-divider" />
            <label className="currency-select">
              <span className="sr-only">Display currency</span>
              <select
                value={workspace.currency}
                onChange={(e) => workspace.setCurrency(e.target.value as Currency)}
              >
                <option>GBP</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
              <ChevronDown size={13} />
            </label>
            <button
              className="avatar small"
              aria-label="Open profile settings"
              onClick={() => setSettings(true)}
            >
              AM
            </button>
          </div>
        </header>
        {!workspace.storageAvailable && (
          <div className="storage-warning" role="status">
            Browser storage is unavailable. Changes last for this session only.
          </div>
        )}
        <main id="main" className="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="app-footer">
          <span>
            <span className="footer-dot" /> Demo environment ready{" "}
            <span className="footer-dot-separator">·</span> Illustrative data as of 5 Dec 2026
          </span>
          <Link href="/platform/">
            Meet Aurelium <ExternalLink size={12} />
          </Link>
        </footer>
      </div>
      <Modal open={command} onClose={() => setCommand(false)} title="Find your next move">
        <div className="command-search">
          <Search size={20} />
          <input
            autoFocus
            placeholder="Search pages, transactions, forecasts…"
            aria-label="Search commands"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const match = navigation.find(
                  (n) =>
                    n.label.toLowerCase().includes(query.toLowerCase()) ||
                    "workspace".includes(query.toLowerCase()),
                );
                setCommand(false);
                router.push(match?.href ?? `/transactions/?search=${encodeURIComponent(query)}`);
              }
            }}
          />
        </div>
        <div className="command-results">
          {navigation
            .filter(
              (n) =>
                n.label.toLowerCase().includes(query.toLowerCase()) ||
                "workspace".includes(query.toLowerCase()),
            )
            .map(({ href, label, icon: Icon }) => (
              <button
                key={href}
                onClick={() => {
                  setCommand(false);
                  router.push(href);
                }}
              >
                <Icon size={20} />
                <span>{label}</span>
                <kbd>↵</kbd>
              </button>
            ))}
          {query &&
            !navigation.some((n) => n.label.toLowerCase().includes(query.toLowerCase())) && (
              <button
                onClick={() => {
                  setCommand(false);
                  router.push(`/transactions/?search=${encodeURIComponent(query)}`);
                }}
              >
                <Search size={20} />
                <span>Search transactions for “{query}”</span>
                <kbd>↵</kbd>
              </button>
            )}
        </div>
        <p className="dialog-footnote">
          <Command size={13} /> Ctrl / ⌘ K to open · Escape to close
        </p>
      </Modal>
      <Modal
        open={settings}
        onClose={() => {
          setSettings(false);
          setResetConfirm(false);
        }}
        title="Workspace settings"
      >
        <div className="settings-identity">
          <span className="workspace-avatar">N</span>
          <div>
            <h3>Northstar</h3>
            <p>Financial operations · Demo workspace</p>
          </div>
          <Badge tone="positive">Admin</Badge>
        </div>
        <label className="field-label">
          Reporting currency
          <select
            className="select"
            value={workspace.currency}
            onChange={(e) => workspace.setCurrency(e.target.value as Currency)}
          >
            <option>GBP</option>
            <option>USD</option>
            <option>EUR</option>
          </select>
        </label>
        <p className="helper-text">
          The ledger is held in GBP. Display conversions use fixed illustrative rates: £1 = $1.27 =
          €1.18. Exports retain GBP.
        </p>
        <div className="settings-divider" />
        <h3>Your demo data</h3>
        <p className="helper-text">
          Saved scenarios and payment decisions stay in this browser. Reset restores the original
          sample workspace.
        </p>
        {!resetConfirm ? (
          <button className="button secondary" onClick={() => setResetConfirm(true)}>
            <RotateCcw size={16} />
            Reset demo workspace
          </button>
        ) : (
          <div className="reset-confirm">
            <p>Restore all sample data and remove your saved decisions?</p>
            <button
              className="button danger"
              onClick={() => {
                workspace.reset();
                setSettings(false);
                setResetConfirm(false);
              }}
            >
              Confirm reset
            </button>
            <button className="button ghost" onClick={() => setResetConfirm(false)}>
              Cancel
            </button>
          </div>
        )}
      </Modal>
      <Modal
        open={notifications}
        onClose={() => setNotifications(false)}
        title="Your workspace, up to date"
      >
        <div className="notification-item">
          <span className="notification-icon">
            <ShieldCheck size={22} />
          </span>
          <div>
            <h3>{pending ? `${pending} payments need your review` : "You’re all caught up"}</h3>
            <p>
              {pending
                ? "Review the details and keep things moving."
                : "Every payment in this snapshot has been reviewed."}
            </p>
            <Link className="text-link" href="/approvals/" onClick={() => setNotifications(false)}>
              Open payment reviews
            </Link>
          </div>
        </div>
        <div className="notification-item">
          <span className="notification-icon mint">
            <Check size={22} />
          </span>
          <div>
            <h3>Your December snapshot is ready</h3>
            <p>Explore cash positions, forecasts and activity in one place.</p>
          </div>
        </div>
        <p className="dialog-footnote">
          Notifications reflect the illustrative workspace snapshot.
        </p>
      </Modal>
      <Modal open={help} onClose={() => setHelp(false)} title="Make yourself at home">
        <div className="help-content">
          <p>
            Aurelium brings your cash position, forecasts and payment reviews into one calm
            workspace.
          </p>
          <h3>A few things to try</h3>
          <ul>
            <li>Adjust revenue growth in Forecasting and compare the cash trajectory.</li>
            <li>Search, filter and export the transaction ledger.</li>
            <li>Review a payment and inspect the resulting audit entry.</li>
            <li>Use Ctrl / ⌘ K to move around with your keyboard.</li>
          </ul>
          <p className="helper-text">
            All balances, counterparties, accounts and rates are illustrative. Payment decisions
            update the demo workflow only; they do not move money or change the snapshot ledger.
          </p>
          <Link className="button secondary" href="/platform/" onClick={() => setHelp(false)}>
            Explore the platform <ExternalLink size={16} />
          </Link>
        </div>
      </Modal>
    </div>
  );
}
