"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
  ComposedChart,
  ReferenceLine,
  Bar,
  BarChart,
} from "recharts";
import { CASH_FLOOR, money, type ForecastPoint } from "@/lib/finance";
import { useWorkspace } from "@/lib/workspace";
import { cashHistoryForPeriod, history } from "@/lib/data";

const chartColor = "#7765d8";
export function CashChart({ period }: { period: string }) {
  const { currency } = useWorkspace();
  const points = cashHistoryForPeriod(period);
  return (
    <div
      className="chart-frame"
      role="img"
      aria-label={`Cash balance in ${currency} over ${period}. Closing balance ${money(243_892_000, currency)}. A data table is available below.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 15, right: 12, left: 0, bottom: 0 }}
          accessibilityLayer
        >
          <defs>
            <linearGradient id="cash-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartColor} stopOpacity={0.18} />
              <stop offset="100%" stopColor={chartColor} stopOpacity={0.015} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#eceef2" strokeDasharray="4 4" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#7c8190", fontSize: 12 }}
            dy={12}
          />
          <YAxis
            tickFormatter={(v) => money(Number(v), currency, true)}
            domain={["dataMin - 25000000", "dataMax + 10000000"]}
            axisLine={false}
            tickLine={false}
            width={70}
            tick={{ fill: "#7c8190", fontSize: 12 }}
            tickCount={4}
          />
          <Tooltip
            formatter={(v) => [money(Number(v), currency), "Cash balance"]}
            contentStyle={{
              border: "1px solid #e9eaf0",
              borderRadius: 12,
              fontSize: 13,
              boxShadow: "0 8px 28px #23223b12",
            }}
          />
          <Area
            type="monotone"
            dataKey="balance"
            stroke={chartColor}
            strokeWidth={2.8}
            fill="url(#cash-gradient)"
            activeDot={{ r: 5, stroke: "white", strokeWidth: 3 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function ForecastChart({
  projected,
  baseline,
}: {
  projected: ForecastPoint[];
  baseline: ForecastPoint[];
}) {
  const { currency } = useWorkspace();
  const data = projected.map((p, i) => ({ ...p, baseline: baseline[i]?.cash }));
  return (
    <div
      className="forecast-chart"
      role="img"
      aria-label={`12-month projected cash. Final balance ${money(projected.at(-1)?.cash ?? 0, currency)}. Exact monthly values appear in the table below.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 20, right: 15, bottom: 0, left: 0 }}
          accessibilityLayer
        >
          <defs>
            <linearGradient id="forecast-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartColor} stopOpacity={0.18} />
              <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#eceef2" strokeDasharray="4 4" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#777d8b", fontSize: 12 }}
            dy={10}
            minTickGap={20}
          />
          <YAxis
            tickFormatter={(v) => money(Number(v), currency, true)}
            axisLine={false}
            tickLine={false}
            width={72}
            tick={{ fill: "#777d8b", fontSize: 12 }}
          />
          <Tooltip
            formatter={(v, name) => [
              money(Number(v), currency),
              name === "cash" ? "Your scenario" : "Baseline",
            ]}
            contentStyle={{ borderRadius: 12, border: "1px solid #e9eaf0", fontSize: 13 }}
          />
          <ReferenceLine y={CASH_FLOOR} stroke="#be8941" strokeDasharray="4 4" />
          <Area
            type="monotone"
            dataKey="cash"
            stroke={chartColor}
            strokeWidth={3}
            fill="url(#forecast-gradient)"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="baseline"
            stroke="#9da5b7"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
export function FlowChart() {
  const { currency } = useWorkspace();
  return (
    <div
      className="flow-chart"
      role="img"
      aria-label="Monthly inflows and outflows, July to December 2026"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={history} barGap={5} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="#eceef2" strokeDasharray="4 4" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#777d8b", fontSize: 12 }}
          />
          <YAxis
            width={65}
            tickFormatter={(v) => money(Number(v), currency, true)}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#777d8b", fontSize: 12 }}
          />
          <Tooltip
            formatter={(v, name) => [
              money(Number(v), currency),
              name === "inflow" ? "Money in" : "Money out",
            ]}
            contentStyle={{ borderRadius: 12, fontSize: 13 }}
          />
          <Bar
            dataKey="inflow"
            fill="#8777dd"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
          <Bar
            dataKey="outflow"
            fill="#ddd8f3"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
