"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_SCENARIO, validScenario, type Currency, type Scenario } from "./finance";
import { payments } from "./data";

export type Decision = {
  paymentId: string;
  status: "Approved" | "Rejected";
  reason: string;
  at: string;
};
type StoredState = { version: 1; decisions: Decision[]; scenario: Scenario; currency: Currency };
const STORAGE_KEY = "aurelium.workspace.v1";
const initial: StoredState = {
  version: 1,
  decisions: [],
  scenario: DEFAULT_SCENARIO,
  currency: "GBP",
};

export function parseWorkspace(raw: string | null): StoredState | null {
  try {
    if (!raw || raw.length > 50_000) return null;
    const v = JSON.parse(raw) as Partial<StoredState>;
    if (
      v.version !== 1 ||
      !validScenario(v.scenario) ||
      !["GBP", "USD", "EUR"].includes(v.currency ?? "") ||
      !Array.isArray(v.decisions) ||
      v.decisions.length > payments.length
    )
      return null;
    const ids = new Set<string>();
    for (const d of v.decisions) {
      if (
        !d ||
        !payments.some((p) => p.id === d.paymentId) ||
        ids.has(d.paymentId) ||
        !["Approved", "Rejected"].includes(d.status) ||
        typeof d.reason !== "string" ||
        d.reason.length > 300 ||
        (d.status === "Rejected" && !d.reason.trim()) ||
        typeof d.at !== "string" ||
        Number.isNaN(Date.parse(d.at))
      )
        return null;
      ids.add(d.paymentId);
    }
    return {
      version: 1,
      decisions: v.decisions,
      scenario: v.scenario,
      currency: v.currency as Currency,
    };
  } catch {
    return null;
  }
}

type Workspace = StoredState & {
  hydrated: boolean;
  storageAvailable: boolean;
  decide: (paymentId: string, status: Decision["status"], reason: string) => void;
  saveScenario: (scenario: Scenario) => void;
  setCurrency: (currency: Currency) => void;
  reset: () => void;
  toast: (message: string) => void;
};
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredState>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const saved = parseWorkspace(localStorage.getItem(STORAGE_KEY));
      if (saved) setState(saved);
    } catch {
      setStorageAvailable(false);
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setStorageAvailable(false);
    }
  }, [state, hydrated]);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 4500);
    return () => clearTimeout(t);
  }, [message]);
  const toast = useCallback((value: string) => setMessage(value), []);
  const decide = (paymentId: string, status: Decision["status"], reason: string) => {
    if (
      !hydrated ||
      !payments.some((p) => p.id === paymentId) ||
      (status === "Rejected" && !reason.trim())
    )
      return;
    setState((prev) =>
      prev.decisions.some((d) => d.paymentId === paymentId)
        ? prev
        : {
            ...prev,
            decisions: [
              ...prev.decisions,
              {
                paymentId,
                status,
                reason: reason.trim().slice(0, 300),
                at: new Date().toISOString(),
              },
            ],
          },
    );
    toast(`Payment ${status.toLowerCase()}. Demo audit trail updated.`);
  };
  return (
    <Context.Provider
      value={{
        ...state,
        hydrated,
        storageAvailable,
        toast,
        decide,
        saveScenario: (scenario) => {
          if (validScenario(scenario)) {
            setState((prev) => ({ ...prev, scenario }));
            toast("Scenario saved to this browser.");
          }
        },
        setCurrency: (currency) => setState((prev) => ({ ...prev, currency })),
        reset: () => {
          setState(initial);
          toast("Demo workspace restored.");
        },
      }}
    >
      {children}
      <div className={`toast ${message ? "visible" : ""}`} role="status" aria-live="polite">
        {message}
      </div>
    </Context.Provider>
  );
}
export function useWorkspace() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("WorkspaceProvider missing");
  return ctx;
}
