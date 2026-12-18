import type { ProduceDelivery } from "@/lib/mock-agriculture-data";

export type DashboardRange = {
  from: string;
  to: string;
};

export type DashboardSummary = {
  productionKg: number;
  revenueInr: number;
  activeFarmers: number;
  deliveryCount: number;
};

export type DailyTotal = {
  date: string;
  productionKg: number;
  revenueInr: number;
};

export type DashboardPayload = {
  dataSource: string;
  current: {
    range: DashboardRange;
    summary: DashboardSummary;
    dailyTotals: DailyTotal[];
  };
  comparison: {
    range: DashboardRange;
    summary: DashboardSummary;
    dailyTotals: DailyTotal[];
  };
  changes: {
    productionPercent: number | null;
    revenuePercent: number | null;
    activeFarmers: number;
  };
};

export type RecordsPayload = {
  dataSource: string;
  range: DashboardRange;
  records: ProduceDelivery[];
  total: number;
};
