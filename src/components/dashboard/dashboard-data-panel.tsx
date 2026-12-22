"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Leaf,
  PackageCheck,
  Printer,
  UsersRound,
  Wheat,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type MouseHandlerDataParam,
} from "recharts";
import { Button } from "@/components/ui/button";
import type { DashboardPayload, DashboardRange, RecordsPayload } from "@/lib/dashboard-types";
import type { ProduceDelivery } from "@/lib/mock-agriculture-data";

type ComparisonMode = "previous" | "custom";
type DashboardFilters = DashboardRange & {
  comparisonMode: ComparisonMode;
  compareFrom: string;
  compareTo: string;
};

const initialFilters: DashboardFilters = {
  from: "2026-12-01",
  to: "2026-12-14",
  comparisonMode: "previous",
  compareFrom: "2026-11-17",
  compareTo: "2026-11-30",
};

type IconComponent = typeof Wheat;
type Trend = "up" | "down" | "same";

type Metric = {
  label: string;
  value: string;
  unit: string;
  change: string;
  detail: string;
  trend: Trend;
  icon: IconComponent;
  tone: "green" | "gold" | "blue" | "purple";
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isRange(value: unknown): value is DashboardRange {
  return isObject(value) && typeof value.from === "string" && typeof value.to === "string";
}

function isSummary(value: unknown) {
  return isObject(value)
    && isNumber(value.productionKg)
    && isNumber(value.revenueInr)
    && isNumber(value.activeFarmers)
    && isNumber(value.deliveryCount);
}

function isDailyTotals(value: unknown) {
  return Array.isArray(value) && value.every((item) =>
    isObject(item)
    && typeof item.date === "string"
    && isNumber(item.productionKg)
    && isNumber(item.revenueInr),
  );
}

function isDashboardPayload(value: unknown): value is DashboardPayload {
  if (!isObject(value) || typeof value.dataSource !== "string" || !isObject(value.current)
    || !isObject(value.comparison) || !isObject(value.changes)) {
    return false;
  }

  return isRange(value.current.range)
    && isSummary(value.current.summary)
    && isDailyTotals(value.current.dailyTotals)
    && isRange(value.comparison.range)
    && isSummary(value.comparison.summary)
    && isDailyTotals(value.comparison.dailyTotals)
    && (value.changes.productionPercent === null || isNumber(value.changes.productionPercent))
    && (value.changes.revenuePercent === null || isNumber(value.changes.revenuePercent))
    && isNumber(value.changes.activeFarmers);
}

function isProduceDelivery(value: unknown): value is ProduceDelivery {
  return isObject(value)
    && typeof value.id === "string"
    && typeof value.date === "string"
    && typeof value.farmer === "string"
    && typeof value.region === "string"
    && typeof value.crop === "string"
    && isNumber(value.quantityKg)
    && isNumber(value.revenueInr);
}

function isRecordsPayload(value: unknown): value is RecordsPayload {
  return isObject(value)
    && typeof value.dataSource === "string"
    && isRange(value.range)
    && Array.isArray(value.records)
    && value.records.every(isProduceDelivery)
    && isNumber(value.total);
}

async function fetchPayload<T>(
  url: string,
  signal: AbortSignal,
  isPayload: (value: unknown) => value is T,
): Promise<T> {
  const response = await fetch(url, { signal, cache: "no-store" });
  let body: unknown;

  try {
    body = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response. Please try again.");
  }

  if (!response.ok) {
    const message = isObject(body) && typeof body.error === "string"
      ? body.error
      : `The request failed (${response.status}). Please try again.`;
    throw new Error(message);
  }

  if (!isPayload(body)) {
    throw new Error("The server returned data in an unexpected format. Please try again.");
  }

  return body;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

function csvField(value: string | number) {
  const text = String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function formatRange(range: DashboardRange) {
  const from = new Date(`${range.from}T00:00:00.000Z`);
  const to = new Date(`${range.to}T00:00:00.000Z`);
  const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${dateFormatter.format(from)} – ${dateFormatter.format(to)}`;
}

function formatPercentChange(value: number | null) {
  if (value === null) return "No previous data";
  if (value === 0) return "No change";
  return `${value > 0 ? "+" : ""}${value}%`;
}

function isValidDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function daysBetweenInclusive(range: DashboardRange) {
  const from = new Date(`${range.from}T00:00:00.000Z`).getTime();
  const to = new Date(`${range.to}T00:00:00.000Z`).getTime();
  return Math.round((to - from) / 86_400_000) + 1;
}

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function buildComparisonChartData(data: DashboardPayload) {
  const currentRangeLength = daysBetweenInclusive(data.current.range);
  const comparisonRangeLength = daysBetweenInclusive(data.comparison.range);
  const currentTotals = new Map(data.current.dailyTotals.map((item) => [item.date, item.productionKg]));
  const comparisonTotals = new Map(data.comparison.dailyTotals.map((item) => [item.date, item.productionKg]));
  const totalDays = Math.max(currentRangeLength, comparisonRangeLength);

  return Array.from({ length: totalDays }, (_, index) => {
    const currentDate = addDays(data.current.range.from, index);
    const comparisonDate = addDays(data.comparison.range.from, index);
    return {
      day: `Day ${index + 1}`,
      currentDate,
      comparisonDate,
      productionKg: currentDate <= data.current.range.to ? currentTotals.get(currentDate) ?? 0 : null,
      comparisonProductionKg: comparisonDate <= data.comparison.range.to
        ? comparisonTotals.get(comparisonDate) ?? 0
        : null,
    };
  });
}

function DateRangeControls({
  filters,
  onFiltersChange,
  onApply,
  loading,
  error,
}: {
  filters: DashboardFilters;
  onFiltersChange: (filters: DashboardFilters) => void;
  onApply: (event: FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  error: string | null;
}) {
  return (
    <form
      onSubmit={onApply}
      aria-label="Dashboard date ranges"
      className="mb-5 rounded-2xl border border-[#e9ede6] bg-white p-4 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-5"
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-semibold text-[#465248]">Current period</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="min-w-0 text-[11px] text-[#788278]">
              From
              <input
                type="date"
                required
                value={filters.from}
                max={filters.to}
                onChange={(event) => onFiltersChange({ ...filters, from: event.target.value })}
                className="mt-1 block h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-2 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
              />
            </label>
            <label className="min-w-0 text-[11px] text-[#788278]">
              To
              <input
                type="date"
                required
                value={filters.to}
                min={filters.from}
                onChange={(event) => onFiltersChange({ ...filters, to: event.target.value })}
                className="mt-1 block h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-2 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-semibold text-[#465248]">Compare with</legend>
          <label className="sr-only" htmlFor="comparison-mode">Comparison period</label>
          <select
            id="comparison-mode"
            value={filters.comparisonMode}
            onChange={(event) => onFiltersChange({
              ...filters,
              comparisonMode: event.target.value === "custom" ? "custom" : "previous",
            })}
            className="h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-3 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
          >
            <option value="previous">Previous period</option>
            <option value="custom">Custom date range</option>
          </select>
          {filters.comparisonMode === "custom" && (
            <div className="mt-2 grid grid-cols-2 gap-3">
              <label className="min-w-0 text-[11px] text-[#788278]">
                From
                <input
                  type="date"
                  required
                  value={filters.compareFrom}
                  max={filters.compareTo}
                  onChange={(event) => onFiltersChange({ ...filters, compareFrom: event.target.value })}
                  className="mt-1 block h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-2 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
                />
              </label>
              <label className="min-w-0 text-[11px] text-[#788278]">
                To
                <input
                  type="date"
                  required
                  value={filters.compareTo}
                  min={filters.compareFrom}
                  onChange={(event) => onFiltersChange({ ...filters, compareTo: event.target.value })}
                  className="mt-1 block h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-2 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
                />
              </label>
            </div>
          )}
        </fieldset>

        <Button type="submit" disabled={loading} className="h-10 w-full bg-[#3d7149] text-white hover:bg-[#315f3c] xl:w-auto">
          {loading ? "Updating…" : "Apply date ranges"}
        </Button>
      </div>
      <p className="mt-3 text-[10px] text-[#929a90]">
        Comparison values are calculated by comparing totals from each selected period.
      </p>
      {error && <p className="mt-2 text-xs text-[#a14635]" role="alert">{error}</p>}
    </form>
  );
}

function MetricCard({ label, value, unit, change, detail, trend, icon: Icon, tone }: Metric) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  const toneClass = {
    green: "bg-[#eaf2e8] text-[#4a7c50]",
    gold: "bg-[#fbf1df] text-[#bb842c]",
    blue: "bg-[#e9f1f3] text-[#4c7b84]",
    purple: "bg-[#f0ecf7] text-[#78639c]",
  }[tone];

  return (
    <article className="rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[12px] font-medium text-[#748074]">{label}</h2>
          <p className="mt-3 flex items-baseline gap-1.5 text-[26px] font-semibold tracking-tight text-[#25372a]">
            {value}
            {unit && <span className="text-[12px] font-medium tracking-normal text-[#899187]">{unit}</span>}
          </p>
        </div>
        <span className={`flex size-9 items-center justify-center rounded-xl ${toneClass}`}>
          <Icon className="size-[17px]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
          trend === "up" ? "text-[#43824e]" : trend === "down" ? "text-[#9b7450]" : "text-[#728071]"
        }`}>
          {trend !== "same" && <TrendIcon className="size-3.5" aria-hidden="true" />}
          {change}
        </span>
        <span className="text-[11px] text-[#9aa197]">{detail}</span>
      </div>
    </article>
  );
}

function LoadingPanel() {
  return (
    <section aria-label="Loading dashboard data" aria-busy="true" className="space-y-5">
      <p role="status" className="text-xs text-[#728072]">Loading dashboard data…</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {["production", "revenue", "farmers", "deliveries"].map((item) => (
          <div key={item} className="h-[132px] animate-pulse rounded-2xl border border-[#e9ede6] bg-white p-5">
            <div className="h-3 w-28 rounded bg-[#edf0e9]" />
            <div className="mt-5 h-7 w-32 rounded bg-[#edf0e9]" />
            <div className="mt-4 h-3 w-40 rounded bg-[#f3f5f1]" />
          </div>
        ))}
      </div>
      <div className="h-[300px] animate-pulse rounded-2xl border border-[#e9ede6] bg-white" />
      <div className="h-[220px] animate-pulse rounded-2xl border border-[#e9ede6] bg-white" />
    </section>
  );
}

function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section role="alert" className="rounded-2xl border border-[#efd6cf] bg-white p-6">
      <h2 className="text-sm font-semibold text-[#8d4737]">Dashboard data couldn’t be loaded</h2>
      <p className="mt-2 text-sm text-[#725d58]">{message}</p>
      <Button type="button" onClick={onRetry} variant="outline" className="mt-4 border-[#e8d1ca] text-[#8d4737]">
        Try again
      </Button>
    </section>
  );
}

function HarvestTrend({ data }: { data: DashboardPayload }) {
  const chartData = buildComparisonChartData(data);
  const noData = data.current.dailyTotals.length === 0 && data.comparison.dailyTotals.length === 0;
  const [selectedPeriod, setSelectedPeriod] = useState<"current" | "comparison">("current");
  const [selectedDate, setSelectedDate] = useState("");
  const [drilldownRetry, setDrilldownRetry] = useState(0);
  const [drilldownSelection, setDrilldownSelection] = useState<{
    date: string;
    period: "current" | "comparison";
  } | null>(null);
  const [drilldown, setDrilldown] = useState<{
    date: string;
    period: "current" | "comparison";
    records: ProduceDelivery[];
    loading: boolean;
    error: string | null;
  } | null>(null);

  const selectedDailyTotals = selectedPeriod === "current"
    ? data.current.dailyTotals
    : data.comparison.dailyTotals;
  const availableDates = selectedDailyTotals.map((item) => item.date);
  const dateForSelection = availableDates.includes(selectedDate)
    ? selectedDate
    : availableDates[0] ?? "";

  useEffect(() => {
    if (!drilldownSelection) return;
    const controller = new AbortController();
    const { date, period } = drilldownSelection;
    const query = new URLSearchParams({ from: date, to: date });

    fetchPayload(`/api/records?${query}`, controller.signal, isRecordsPayload)
      .then((response) => {
        setDrilldown((current) => current && current.date === date && current.period === period
          ? { ...current, records: response.records, loading: false, error: null }
          : current);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setDrilldown((current) => current && current.date === date && current.period === period
          ? {
            ...current,
            loading: false,
            error: cause instanceof Error ? cause.message : "Could not load records for this chart point.",
          }
          : current);
      });

    return () => controller.abort();
  }, [drilldownRetry, drilldownSelection]);

  function chooseDate(date: string, period: "current" | "comparison") {
    setSelectedDate(date);
    setSelectedPeriod(period);
    setDrilldownSelection({ date, period });
    setDrilldown({ date, period, records: [], loading: true, error: null });
  }

  function handleChartClick(state: MouseHandlerDataParam) {
    if (typeof state.activeTooltipIndex !== "number") return;
    const point = chartData[state.activeTooltipIndex];
    if (!point) return;
    const period = state.activeDataKey === "comparisonProductionKg" ? "comparison" : "current";
    const date = period === "comparison" ? point.comparisonDate : point.currentDate;
    const range = period === "comparison" ? data.comparison.range : data.current.range;
    if (date >= range.from && date <= range.to) {
      chooseDate(date, period);
    }
  }

  return (
    <section id="harvest" className="scroll-mt-24 rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#2b3c2f]">Harvest overview</h2>
          <p className="mt-1 text-xs text-[#879187]">
            Production by day · current period vs {formatRange(data.comparison.range)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#788278]" aria-label="Chart legend">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#4d8056]" aria-hidden="true" />Current</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#d9ae63]" aria-hidden="true" />Comparison</span>
        </div>
      </div>
      {noData ? (
        <div className="mt-6 flex h-[214px] items-center justify-center rounded-lg bg-[#fafbf9] text-sm text-[#879187]" role="status">
          No production data is available for this period.
        </div>
      ) : (
        <div
          className="mt-6 h-[214px] w-full"
          role="img"
          aria-label="Daily production comparison chart."
          aria-describedby="harvest-chart-help"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: -18 }} onClick={handleChartClick}>
              <CartesianGrid stroke="#edf0e9" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#98a095", fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#98a095", fontSize: 10 }} />
              <Tooltip
                labelFormatter={(label, payload) => {
                  const point = payload?.[0]?.payload;
                  if (!isObject(point) || typeof point.currentDate !== "string") return label;
                  const comparisonDate = point.comparisonDate;
                  return typeof comparisonDate === "string"
                    ? `${formatDate(point.currentDate)} vs ${formatDate(comparisonDate)}`
                    : formatDate(point.currentDate);
                }}
                formatter={(value, name) => [
                  value === null ? "—" : `${formatNumber(Number(value))} kg`,
                  name === "Current period" ? "Current period" : "Comparison period",
                ]}
                contentStyle={{ borderRadius: 12, borderColor: "#e9ede6", fontSize: 12 }}
              />
              <Line
                type="monotone"
                dataKey="productionKg"
                name="Current period"
                stroke="#4d8056"
                strokeWidth={3}
                dot={{ r: 3, fill: "#4d8056", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="comparisonProductionKg"
                name="Comparison period"
                stroke="#d9ae63"
                strokeWidth={2.5}
                strokeDasharray="5 6"
                dot={{ r: 3, fill: "#d9ae63", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {!noData && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-[#f8faf7] p-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-[11px] font-medium text-[#68756a]">
            Or choose a date to view its records
            <select
              value={selectedPeriod}
              onChange={(event) => {
                const period = event.target.value === "comparison" ? "comparison" : "current";
                setSelectedPeriod(period);
                setSelectedDate("");
              }}
              className="mt-1 block h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-3 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
              aria-label="Period for record drill-down"
            >
              <option value="current">Current period</option>
              <option value="comparison">Comparison period</option>
            </select>
          </label>
          <label className="flex-1 text-[11px] font-medium text-[#68756a]">
            Date with deliveries
            <select
              value={dateForSelection}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="mt-1 block h-10 w-full rounded-lg border border-[#e3e8df] bg-white px-3 text-xs text-[#35473a] outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/40"
              aria-label="Date for record drill-down"
              disabled={availableDates.length === 0}
            >
              {availableDates.length === 0
                ? <option value="">No delivery dates available</option>
                : availableDates.map((date) => <option key={date} value={date}>{formatDate(date)}</option>)}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            className="h-10 border-[#dce6d9] text-[#356843]"
            disabled={!dateForSelection || drilldown?.loading === true}
            onClick={() => chooseDate(dateForSelection, selectedPeriod)}
          >
            View records
          </Button>
        </div>
      )}
      <p id="harvest-chart-help" className="sr-only">
        To inspect delivery records, use the period and date selectors below the chart, then choose View records.
        These controls can be used with a keyboard.
      </p>
      {drilldown && (
        <section
          aria-label={`Delivery records for ${formatDate(drilldown.date)}`}
          aria-live="polite"
          className="mt-4 overflow-hidden rounded-xl border border-[#e5ebe1] bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef0eb] px-4 py-4">
            <div>
              <h3 className="text-sm font-semibold text-[#2b3c2f]">
                Records for {formatDate(drilldown.date)}
              </h3>
              <p className="mt-1 text-xs text-[#879187]">
                {drilldown.period === "current" ? "Current period" : "Comparison period"} · sample data
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDrilldown(null);
                setDrilldownSelection(null);
              }}
              aria-label="Close chart record details"
            >
              Close
            </Button>
          </div>
          {drilldown.loading ? (
            <p className="px-4 py-5 text-sm text-[#728072]" role="status">Loading records...</p>
          ) : drilldown.error ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4" role="alert">
              <p className="text-sm text-[#8d4737]">{drilldown.error}</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDrilldown({ ...drilldown, loading: true, error: null });
                  setDrilldownRetry((count) => count + 1);
                }}
              >
                Try again
              </Button>
            </div>
          ) : drilldown.records.length === 0 ? (
            <p className="px-4 py-5 text-sm text-[#879187]" role="status">
              No delivery records were found for this chart date.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <caption className="sr-only">
                  Delivery records for {formatDate(drilldown.date)} in the {drilldown.period} period
                </caption>
                <thead>
                  <tr className="border-b border-[#eef0eb] bg-[#fafbf9] text-[10px] font-semibold tracking-[0.08em] text-[#8b948a] uppercase">
                    <th scope="col" className="px-4 py-3">Delivery</th>
                    <th scope="col" className="px-4 py-3">Farmer</th>
                    <th scope="col" className="px-4 py-3">Region</th>
                    <th scope="col" className="px-4 py-3">Crop</th>
                    <th scope="col" className="px-4 py-3 text-right">Quantity</th>
                    <th scope="col" className="px-4 py-3 text-right">Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {drilldown.records.map((record) => (
                    <tr key={record.id} className="border-b border-[#f0f2ee] last:border-0">
                      <th scope="row" className="px-4 py-3 text-xs font-semibold text-[#52785a]">{record.id}</th>
                      <td className="px-4 py-3 text-xs text-[#4d594f]">{record.farmer}</td>
                      <td className="px-4 py-3 text-xs text-[#4d594f]">{record.region}</td>
                      <td className="px-4 py-3 text-xs text-[#4d594f]">{record.crop}</td>
                      <td className="px-4 py-3 text-right text-xs text-[#4d594f]">{formatNumber(record.quantityKg)} kg</td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-[#35473a]">
                        {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(record.revenueInr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      <p className="mt-1 text-[10px] text-[#9aa197]">
        {formatRange(data.current.range)} compared with {formatRange(data.comparison.range)} · sample data
      </p>
    </section>
  );
}

function CropMix({ records }: { records: ProduceDelivery[] }) {
  const colors: Record<string, string> = {
    Rice: "bg-[#467a52]",
    Onion: "bg-[#d39a45]",
    Tomato: "bg-[#d16a4d]",
    Wheat: "bg-[#8a9c51]",
  };
  const totalsByCrop = records.reduce<Map<string, number>>((totals, record) => {
    totals.set(record.crop, (totals.get(record.crop) ?? 0) + record.quantityKg);
    return totals;
  }, new Map());
  const crops = Array.from(totalsByCrop, ([crop, quantityKg]) => ({ crop, quantityKg }))
    .sort((a, b) => b.quantityKg - a.quantityKg);
  const totalProduction = crops.reduce((total, crop) => total + crop.quantityKg, 0);

  return (
    <section className="rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-6">
      <div>
        <h2 className="text-sm font-semibold text-[#2b3c2f]">Production by crop</h2>
        <p className="mt-1 text-xs text-[#879187]">Share of total harvest</p>
      </div>
      {crops.length === 0 ? (
        <div className="mt-6 flex min-h-40 items-center justify-center rounded-lg bg-[#fafbf9] text-sm text-[#879187]" role="status">
          No crop production data is available for this period.
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {crops.map(({ crop, quantityKg }) => {
            const percent = totalProduction === 0 ? 0 : Math.round((quantityKg / totalProduction) * 100);
            return (
              <div key={crop}>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#465248]">{crop}</span>
                  <span className="text-[#7f897f]">{formatNumber(quantityKg)} kg</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f0f2ed]" role="img" aria-label={`${crop}: ${formatNumber(quantityKg)} kg, ${percent}% of production`}>
                  <div className={`h-full rounded-full ${colors[crop] ?? "bg-[#718071]"}`} style={{ width: `${percent}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-6 flex items-center justify-between border-t border-[#eef0eb] pt-4">
        <span className="text-xs text-[#879187]">Total production</span>
        <span className="text-sm font-semibold text-[#35473a]">{formatNumber(totalProduction)} kg</span>
      </div>
    </section>
  );
}

function RegionalPerformance({ records }: { records: ProduceDelivery[] }) {
  const regions = Array.from(
    records.reduce((totals, record) => {
      const region = totals.get(record.region) ?? {
        farmers: new Set<string>(),
        deliveries: 0,
        productionKg: 0,
        revenueInr: 0,
      };
      region.farmers.add(record.farmer);
      region.deliveries += 1;
      region.productionKg += record.quantityKg;
      region.revenueInr += record.revenueInr;
      totals.set(record.region, region);
      return totals;
    }, new Map<string, {
      farmers: Set<string>;
      deliveries: number;
      productionKg: number;
      revenueInr: number;
    }>()),
    ([region, totals]) => ({ region, ...totals }),
  ).sort((a, b) => b.productionKg - a.productionKg);
  const totalProduction = regions.reduce((total, region) => total + region.productionKg, 0);

  return (
    <section id="regions" aria-labelledby="regions-heading" className="scroll-mt-24 rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="regions-heading" className="text-sm font-semibold text-[#2b3c2f]">Regional performance</h2>
          <p className="mt-1 text-xs text-[#879187]">Production and delivery activity by sample region</p>
        </div>
        <span className="rounded-full border border-[#e8ecdf] bg-[#f0f4e8] px-2.5 py-1 text-[10px] font-semibold text-[#688047]">
          Selected period
        </span>
      </div>
      {regions.length === 0 ? (
        <p className="mt-5 rounded-lg bg-[#fafbf9] p-4 text-sm text-[#879187]" role="status">
          No regional delivery data is available for this period.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-left">
            <caption className="sr-only">Farmer participation and delivery totals by sample region for the selected period</caption>
            <thead>
              <tr className="border-y border-[#eef0eb] bg-[#fafbf9] text-[10px] font-semibold tracking-[0.08em] text-[#8b948a] uppercase">
                <th scope="col" className="px-3 py-3">Region</th>
                <th scope="col" className="px-3 py-3 text-right">Farmers</th>
                <th scope="col" className="px-3 py-3 text-right">Deliveries</th>
                <th scope="col" className="px-3 py-3 text-right">Production</th>
                <th scope="col" className="px-3 py-3 text-right">Sales</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((region) => {
                const share = totalProduction === 0 ? 0 : Math.round((region.productionKg / totalProduction) * 100);
                return (
                  <tr key={region.region} className="border-b border-[#f0f2ee] last:border-0">
                    <th scope="row" className="px-3 py-3 text-xs font-semibold text-[#35473a]">{region.region}</th>
                    <td className="px-3 py-3 text-right text-xs text-[#4d594f]">{region.farmers.size}</td>
                    <td className="px-3 py-3 text-right text-xs text-[#4d594f]">{region.deliveries}</td>
                    <td className="px-3 py-3 text-right text-xs text-[#4d594f]">
                      <span>{formatNumber(region.productionKg)} kg</span>
                      <span className="ml-2 text-[10px] text-[#879187]">({share}%)</span>
                    </td>
                    <td className="px-3 py-3 text-right text-xs text-[#4d594f]">
                      {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(region.revenueInr)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[10px] text-[#9aa197]">Region assignments are illustrative sample data, not real locations.</p>
    </section>
  );
}

function FarmerActivity({ records }: { records: ProduceDelivery[] }) {
  const farmers = Array.from(
    records.reduce((totals, record) => {
      const farmer = totals.get(record.farmer) ?? {
        region: record.region,
        deliveries: 0,
        productionKg: 0,
      };
      farmer.deliveries += 1;
      farmer.productionKg += record.quantityKg;
      totals.set(record.farmer, farmer);
      return totals;
    }, new Map<string, { region: string; deliveries: number; productionKg: number }>()),
    ([name, totals]) => ({ name, ...totals }),
  ).sort((a, b) => b.productionKg - a.productionKg);

  return (
    <section id="farmers" aria-labelledby="farmers-heading" className="scroll-mt-24 rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-6">
      <div>
        <h2 id="farmers-heading" className="text-sm font-semibold text-[#2b3c2f]">Farmer participation</h2>
        <p className="mt-1 text-xs text-[#879187]">Farmers with deliveries in the selected period</p>
      </div>
      {farmers.length === 0 ? (
        <p className="mt-5 rounded-lg bg-[#fafbf9] p-4 text-sm text-[#879187]" role="status">
          No farmer activity is available for this period.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[360px] border-collapse text-left">
            <caption className="sr-only">Farmer delivery activity and production for the selected period</caption>
            <thead>
              <tr className="border-y border-[#eef0eb] bg-[#fafbf9] text-[10px] font-semibold tracking-[0.08em] text-[#8b948a] uppercase">
                <th scope="col" className="px-3 py-3">Farmer</th>
                <th scope="col" className="px-3 py-3">Region</th>
                <th scope="col" className="px-3 py-3 text-right">Deliveries</th>
                <th scope="col" className="px-3 py-3 text-right">Production</th>
              </tr>
            </thead>
            <tbody>
              {farmers.map((farmer) => (
                <tr key={farmer.name} className="border-b border-[#f0f2ee] last:border-0">
                  <th scope="row" className="px-3 py-3 text-xs font-semibold text-[#35473a]">{farmer.name}</th>
                  <td className="px-3 py-3 text-xs text-[#4d594f]">{farmer.region}</td>
                  <td className="px-3 py-3 text-right text-xs text-[#4d594f]">{farmer.deliveries}</td>
                  <td className="px-3 py-3 text-right text-xs text-[#4d594f]">{formatNumber(farmer.productionKg)} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function RecentDeliveries({ records, range }: { records: ProduceDelivery[]; range: DashboardRange }) {
  const recentRecords = [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <section id="deliveries" className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#e9ede6] bg-white shadow-[0_2px_8px_rgba(39,56,39,0.025)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold text-[#2b3c2f]">Recent deliveries</h2>
          <p className="mt-1 text-xs text-[#879187]">Latest produce collected · {formatRange(range)}</p>
        </div>
      </div>
      {recentRecords.length === 0 ? (
        <p className="px-6 pb-6 text-sm text-[#879187]" role="status">No deliveries were recorded for this period.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <caption className="sr-only">Recent deliveries for {formatRange(range)}</caption>
            <thead>
              <tr className="border-y border-[#eef0eb] bg-[#fafbf9] text-[10px] font-semibold tracking-[0.08em] text-[#8b948a] uppercase">
                <th scope="col" className="px-6 py-3 font-semibold">Delivery</th>
                <th scope="col" className="px-4 py-3 font-semibold">Farmer</th>
                <th scope="col" className="px-4 py-3 font-semibold">Region</th>
                <th scope="col" className="px-4 py-3 font-semibold">Crop</th>
                <th scope="col" className="px-4 py-3 font-semibold">Date</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Quantity</th>
                <th scope="col" className="px-6 py-3 text-right font-semibold">Sales</th>
              </tr>
            </thead>
            <tbody>
              {recentRecords.map((record) => (
                <tr key={record.id} className="border-b border-[#f0f2ee] last:border-0">
                  <th scope="row" className="px-6 py-4 text-xs font-semibold text-[#52785a]">{record.id}</th>
                  <td className="px-4 py-4 text-xs text-[#4d594f]">{record.farmer}</td>
                  <td className="px-4 py-4 text-xs text-[#4d594f]">{record.region}</td>
                  <td className="px-4 py-4 text-xs text-[#4d594f]">{record.crop}</td>
                  <td className="px-4 py-4 text-xs text-[#7d877d]">{formatDate(record.date)}</td>
                  <td className="px-4 py-4 text-right text-xs text-[#4d594f]">{formatNumber(record.quantityKg)} kg</td>
                  <td className="px-6 py-4 text-right text-xs font-semibold text-[#35473a]">
                    {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(record.revenueInr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="px-6 py-3 text-[10px] text-[#9aa197]">Sample records · {records.length} total deliveries</p>
    </section>
  );
}

export function DashboardDataPanel() {
  const [data, setData] = useState<{ dashboard: DashboardPayload; records: RecordsPayload } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DashboardFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<DashboardFilters>(initialFilters);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const dashboardQuery = new URLSearchParams({
      from: appliedFilters.from,
      to: appliedFilters.to,
    });
    if (appliedFilters.comparisonMode === "custom") {
      dashboardQuery.set("compareFrom", appliedFilters.compareFrom);
      dashboardQuery.set("compareTo", appliedFilters.compareTo);
    }
    const recordsQuery = new URLSearchParams({
      from: appliedFilters.from,
      to: appliedFilters.to,
    });

    Promise.all([
      fetchPayload(`/api/dashboard?${dashboardQuery}`, controller.signal, isDashboardPayload),
      fetchPayload(`/api/records?${recordsQuery}`, controller.signal, isRecordsPayload),
    ])
      .then(([dashboard, records]) => {
        setData({ dashboard, records });
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : "An unexpected error occurred. Please try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [appliedFilters, retryCount]);

  function applyDateRanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilterError(null);
    if (!isValidDateInput(filters.from) || !isValidDateInput(filters.to) || filters.from > filters.to) {
      setFilterError("Choose a valid current period with the start date on or before the end date.");
      return;
    }
    if (
      filters.comparisonMode === "custom"
      && (!isValidDateInput(filters.compareFrom)
        || !isValidDateInput(filters.compareTo)
        || filters.compareFrom > filters.compareTo)
    ) {
      setFilterError("Choose a valid comparison period with the start date on or before the end date.");
      return;
    }

    setError(null);
    setLoading(true);
    setData(null);
    setAppliedFilters({ ...filters });
  }

  function retry() {
    setError(null);
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  function exportDeliveriesCsv(records: ProduceDelivery[], range: DashboardRange) {
    const header = ["Delivery ID", "Date", "Farmer", "Region", "Crop", "Quantity (kg)", "Sales (INR)"];
    const rows = records.map((record) => [
      record.id,
      record.date,
      record.farmer,
      record.region,
      record.crop,
      record.quantityKg,
      record.revenueInr,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvField).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `deliveries-${range.from}-to-${range.to}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const dateRangeControls = (
    <DateRangeControls
      filters={filters}
      onFiltersChange={(nextFilters) => {
        setFilters(nextFilters);
        setFilterError(null);
      }}
      onApply={applyDateRanges}
      loading={loading}
      error={filterError}
    />
  );

  if (loading) return <>{dateRangeControls}<LoadingPanel /></>;
  if (error) {
    return <>{dateRangeControls}<ErrorPanel message={error} onRetry={retry} /></>;
  }
  if (!data) {
    return <>{dateRangeControls}<ErrorPanel message="No dashboard response was received. Please try again." onRetry={retry} /></>;
  }

  const { dashboard, records } = data;
  const summary = dashboard.current.summary;
  const farmerChange = dashboard.changes.activeFarmers;
  const metrics: Metric[] = [
    {
      label: "Total production",
      value: formatNumber(summary.productionKg),
      unit: "kg",
      change: formatPercentChange(dashboard.changes.productionPercent),
      detail: "vs previous period",
      trend: dashboard.changes.productionPercent === null || dashboard.changes.productionPercent === 0
        ? "same"
        : dashboard.changes.productionPercent > 0 ? "up" : "down",
      icon: Wheat,
      tone: "green",
    },
    {
      label: "Sales revenue",
      value: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(summary.revenueInr),
      unit: "",
      change: formatPercentChange(dashboard.changes.revenuePercent),
      detail: "vs previous period",
      trend: dashboard.changes.revenuePercent === null || dashboard.changes.revenuePercent === 0
        ? "same"
        : dashboard.changes.revenuePercent > 0 ? "up" : "down",
      icon: Leaf,
      tone: "gold",
    },
    {
      label: "Active farmers",
      value: formatNumber(summary.activeFarmers),
      unit: "farmers",
      change: farmerChange === 0 ? "No change" : `${farmerChange > 0 ? "+" : ""}${farmerChange} farmers`,
      detail: "vs previous period",
      trend: farmerChange === 0 ? "same" : farmerChange > 0 ? "up" : "down",
      icon: UsersRound,
      tone: "blue",
    },
    {
      label: "Produce deliveries",
      value: formatNumber(summary.deliveryCount),
      unit: "deliveries",
      change: "Selected period",
      detail: formatRange(dashboard.current.range),
      trend: "same",
      icon: PackageCheck,
      tone: "purple",
    },
  ];

  return (
    <>
      <div className="print-hidden">{dateRangeControls}</div>
      <div className="mb-3 flex items-center gap-2">
        <span className="rounded-full border border-[#e8ecdf] bg-[#f0f4e8] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#688047] uppercase">
          {dashboard.dataSource === "sample" ? "Sample data" : dashboard.dataSource}
        </span>
        <span className="text-[10px] text-[#929a90]">
          {formatRange(dashboard.current.range)} · compared with {formatRange(dashboard.comparison.range)}
        </span>
      </div>
      <div className="print-hidden mb-4 flex flex-wrap items-center justify-end gap-2" role="group" aria-label="Dashboard export options">
        <Button
          type="button"
          variant="outline"
          className="border-[#dce6d9] text-[#356843]"
          onClick={() => exportDeliveriesCsv(records.records, records.range)}
        >
          <Download aria-hidden="true" />
          Export deliveries CSV
        </Button>
        <Button
          type="button"
          variant="outline"
          className="border-[#dce6d9] text-[#356843]"
          onClick={() => window.print()}
        >
          <Printer aria-hidden="true" />
          Save dashboard as PDF
        </Button>
      </div>

      {summary.deliveryCount === 0 && (
        <p className="mb-4 rounded-lg border border-[#e9ede6] bg-white p-4 text-sm text-[#728072]" role="status">
          No dashboard records were found for the selected period.
        </p>
      )}

      <section aria-label="Key performance indicators" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
        <HarvestTrend data={dashboard} />
        <CropMix records={records.records} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <RegionalPerformance records={records.records} />
        <FarmerActivity records={records.records} />
      </div>

      <div className="mt-5">
        <RecentDeliveries records={records.records} range={records.range} />
      </div>
    </>
  );
}
