"use client";

import { useEffect, useState } from "react";
import {
  Bookmark,
  Download,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";
import { CASH_FLOOR, DEFAULT_SCENARIO, forecast, OPENING_CASH, type Scenario } from "@/lib/finance";
import { useWorkspace } from "@/lib/workspace";
import { exportForecast } from "@/lib/reports";
import { Badge, Money, SectionHeading } from "./ui";
import { ForecastChart } from "./charts";

const presets = [
  { name: "Balanced", value: DEFAULT_SCENARIO },
  { name: "Growth", value: { revenueGrowth: 5, expenseGrowth: 2, collectionDays: 25 } },
  { name: "Conservative", value: { revenueGrowth: -2, expenseGrowth: 3, collectionDays: 45 } },
];
export function Forecasting() {
  const workspace = useWorkspace();
  const [draft, setDraft] = useState<Scenario>(workspace.scenario);
  useEffect(() => {
    if (workspace.hydrated) setDraft(workspace.scenario);
  }, [workspace.hydrated, workspace.scenario]);
  const points = forecast(draft);
  const baseline = forecast(DEFAULT_SCENARIO);
  const end = points.at(-1)!.cash;
  const lowest = Math.min(OPENING_CASH, ...points.map((p) => p.cash));
  const delta = end - baseline.at(-1)!.cash;
  const below = points.filter((p) => p.cash < CASH_FLOOR).length;
  const dirty = JSON.stringify(draft) !== JSON.stringify(workspace.scenario);
  return (
    <>
      <SectionHeading
        eyebrow="SPACE TO THINK AHEAD"
        title="What if becomes what’s next."
        description="Explore the possibilities. Understand the trade-offs."
        action={
          <>
            <button
              className="button secondary"
              onClick={() => {
                exportForecast(draft);
                workspace.toast("Current forecast exported in GBP.");
              }}
            >
              <Download size={16} />
              Export forecast
            </button>
            <button
              className="button primary"
              disabled={!workspace.hydrated || !dirty}
              onClick={() => workspace.saveScenario(draft)}
            >
              <Bookmark size={16} />
              Save scenario
            </button>
          </>
        }
      />
      <div className="forecast-layout">
        <aside className="panel assumptions-panel">
          <div className="panel-header">
            <h2>Your assumptions</h2>
            <SlidersHorizontal size={18} className="muted" />
          </div>
          <p className="assumptions-intro">Small changes. A different perspective.</p>
          <div className="preset-list" aria-label="Scenario presets">
            {presets.map((p) => (
              <button
                key={p.name}
                aria-pressed={JSON.stringify(draft) === JSON.stringify(p.value)}
                onClick={() => setDraft(p.value)}
              >
                {p.name}
              </button>
            ))}
          </div>
          <Slider
            label="Monthly revenue growth"
            id="revenue-growth"
            value={draft.revenueGrowth}
            min={-10}
            max={15}
            step={0.5}
            suffix="%"
            onChange={(v) => setDraft((d) => ({ ...d, revenueGrowth: v }))}
            description="Compounded monthly from £468,000."
          />
          <Slider
            label="Monthly expense growth"
            id="expense-growth"
            value={draft.expenseGrowth}
            min={-5}
            max={10}
            step={0.5}
            suffix="%"
            onChange={(v) => setDraft((d) => ({ ...d, expenseGrowth: v }))}
            description="Compounded monthly from £312,500."
          />
          <Slider
            label="Collection period"
            id="collection-days"
            value={draft.collectionDays}
            min={15}
            max={60}
            step={1}
            suffix=" days"
            onChange={(v) => setDraft((d) => ({ ...d, collectionDays: v }))}
            description="One-off cash timing adjustment vs. 30 days."
          />
          <button className="reset-assumptions" onClick={() => setDraft(DEFAULT_SCENARIO)}>
            <RotateCcw size={14} />
            Reset to balanced
          </button>
          <div className="assumption-status">
            <Badge tone={dirty ? "warning" : "positive"}>
              {dirty ? "Unsaved changes" : "Saved scenario"}
            </Badge>
            <span>Stored in this browser</span>
          </div>
        </aside>
        <div className="forecast-results">
          <div className="forecast-stats">
            <section className="panel">
              <span>Cash in December 2027</span>
              <strong>
                <Money value={end} compact />
              </strong>
              <small>
                From <Money value={OPENING_CASH} compact /> today
              </small>
            </section>
            <section className="panel">
              <span>Compared with balanced</span>
              <strong className={delta >= 0 ? "incoming" : "negative-text"}>
                {delta >= 0 ? "+" : "−"}
                <Money value={Math.abs(delta)} compact />
              </strong>
              <small>Same starting cash position</small>
            </section>
            <section className="panel">
              <span>Lowest cash position</span>
              <strong>
                <Money value={lowest} compact />
              </strong>
              <small>
                {below ? `${below} projected months below buffer` : "Above your cash buffer"}
              </small>
            </section>
          </div>
          <section className="panel forecast-chart-panel">
            <div className="panel-header">
              <div>
                <h2>A view of the year ahead</h2>
                <p>Projected closing cash · January–December 2027</p>
              </div>
              <Badge tone="purple">12 months</Badge>
            </div>
            <ForecastChart projected={points} baseline={baseline} />
            <div className="forecast-legend">
              <span>
                <i className="legend-dot purple" />
                Your scenario
              </span>
              <span>
                <i className="legend-line" />
                Balanced baseline
              </span>
              <span>
                <i className="legend-line amber" />
                Cash buffer <Money value={CASH_FLOOR} compact />
              </span>
            </div>
          </section>
          <div className={`forecast-insight ${below ? "warning" : ""}`}>
            <span>{below ? <CircleHelp size={22} /> : <ShieldCheck size={22} />}</span>
            <div>
              <h3>{below ? "A closer look at your buffer." : "Room to move, room to grow."}</h3>
              <p>
                {below
                  ? `Your cash falls below the reserve in ${below} projected month${below > 1 ? "s" : ""}. Try shorter collection periods or lower expense growth to compare the effect.`
                  : "Your projected cash stays above the reserve throughout the year. Adjust the assumptions to explore how resilient that position could be."}
              </p>
            </div>
            <Sparkles size={20} className="insight-decoration" />
          </div>
        </div>
      </div>
      <section className="panel monthly-forecast">
        <div className="panel-header">
          <div>
            <h2>The numbers behind the picture</h2>
            <p>Monthly projections in your selected display currency.</p>
          </div>
        </div>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Monthly forecast data">
          <table className="data-table">
            <caption className="sr-only">
              Forecast for 2027. Money values use the selected display currency.
            </caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="text-right">
                  Revenue
                </th>
                <th scope="col" className="text-right">
                  Expenses
                </th>
                <th scope="col" className="text-right">
                  Net cash movement
                </th>
                <th scope="col" className="text-right">
                  Closing cash
                </th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.month}>
                  <td>
                    <strong>{p.month} 2027</strong>
                  </td>
                  <td className="text-right">
                    <Money value={p.revenue} />
                  </td>
                  <td className="text-right">
                    <Money value={p.expense} />
                  </td>
                  <td className={`text-right ${p.net >= 0 ? "incoming" : "negative-text"}`}>
                    {p.net >= 0 ? "+" : ""}
                    <Money value={p.net} />
                  </td>
                  <td className="text-right">
                    <strong>
                      <Money value={p.cash} />
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <details className="model-notes">
        <summary>Understand this model and its assumptions</summary>
        <p>
          This deterministic model starts with £2,438,920. Each month compounds revenue and expenses
          separately, rounds to integer pence, and adds the difference to cash. Collection timing
          adjusts January cash by £468,000 × (collection days − 30) ÷ 30. Later months assume a
          stable collection cycle.
        </p>
        <p>
          Revenue and expense growth are monthly rates, not annual rates. The model excludes tax,
          financing, interest, FX changes, seasonality, and payment-review decisions. The grey
          baseline uses 2% monthly revenue growth, 1% expense growth, and 30-day collections. This
          is an illustrative planning tool, not a prediction or financial recommendation.
        </p>
      </details>
    </>
  );
}
function Slider({
  label,
  id,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
  description,
}: {
  label: string;
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (v: number) => void;
  description: string;
}) {
  return (
    <div className="slider-field">
      <div>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          {value > 0 && suffix === "%" ? "+" : ""}
          {value}
          {suffix}
        </output>
      </div>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={`${value}${suffix}`}
        onChange={(e) => onChange(Number(e.target.value))}
        style={
          { "--range-progress": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties
        }
      />
      <div className="range-limits">
        <span>
          {min}
          {suffix}
        </span>
        <span>
          {max}
          {suffix}
        </span>
      </div>
      <p>{description}</p>
    </div>
  );
}
