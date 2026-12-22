export type ProduceDelivery = {
  id: string;
  date: string;
  farmer: string;
  region: string;
  crop: string;
  quantityKg: number;
  revenueInr: number;
};

export const sampleDeliveries: ProduceDelivery[] = [
  { id: "DEL-1001", date: "2026-10-20", farmer: "Asha Devi", region: "Central Plains", crop: "Wheat", quantityKg: 480, revenueInr: 14400 },
  { id: "DEL-1002", date: "2026-10-22", farmer: "Ravi Kumar", region: "West Ridge", crop: "Tomato", quantityKg: 260, revenueInr: 10400 },
  { id: "DEL-1003", date: "2026-10-25", farmer: "Meena Patel", region: "Northfield", crop: "Rice", quantityKg: 620, revenueInr: 18600 },
  { id: "DEL-1004", date: "2026-10-28", farmer: "Asha Devi", region: "Central Plains", crop: "Onion", quantityKg: 350, revenueInr: 10500 },
  { id: "DEL-1005", date: "2026-11-01", farmer: "Ravi Kumar", region: "West Ridge", crop: "Wheat", quantityKg: 540, revenueInr: 16200 },
  { id: "DEL-1006", date: "2026-11-04", farmer: "Farida Khan", region: "Riverbend", crop: "Tomato", quantityKg: 310, revenueInr: 12400 },
  { id: "DEL-1007", date: "2026-11-07", farmer: "Meena Patel", region: "Northfield", crop: "Rice", quantityKg: 700, revenueInr: 21000 },
  { id: "DEL-1008", date: "2026-11-10", farmer: "Asha Devi", region: "Central Plains", crop: "Onion", quantityKg: 390, revenueInr: 11700 },
  { id: "DEL-1009", date: "2026-11-19", farmer: "Ravi Kumar", region: "West Ridge", crop: "Wheat", quantityKg: 610, revenueInr: 18300 },
  { id: "DEL-1010", date: "2026-11-21", farmer: "Farida Khan", region: "Riverbend", crop: "Tomato", quantityKg: 340, revenueInr: 13600 },
  { id: "DEL-1011", date: "2026-11-24", farmer: "Meena Patel", region: "Northfield", crop: "Rice", quantityKg: 760, revenueInr: 22800 },
  { id: "DEL-1012", date: "2026-11-27", farmer: "Asha Devi", region: "Central Plains", crop: "Onion", quantityKg: 420, revenueInr: 12600 },
  { id: "DEL-1013", date: "2026-11-30", farmer: "Ravi Kumar", region: "West Ridge", crop: "Wheat", quantityKg: 590, revenueInr: 17700 },
  { id: "DEL-1014", date: "2026-12-02", farmer: "Farida Khan", region: "Riverbend", crop: "Tomato", quantityKg: 380, revenueInr: 15200 },
  { id: "DEL-1015", date: "2026-12-04", farmer: "Meena Patel", region: "Northfield", crop: "Rice", quantityKg: 820, revenueInr: 24600 },
  { id: "DEL-1016", date: "2026-12-06", farmer: "Asha Devi", region: "Central Plains", crop: "Onion", quantityKg: 450, revenueInr: 13500 },
  { id: "DEL-1017", date: "2026-12-08", farmer: "Ravi Kumar", region: "West Ridge", crop: "Wheat", quantityKg: 670, revenueInr: 20100 },
  { id: "DEL-1018", date: "2026-12-10", farmer: "Farida Khan", region: "Riverbend", crop: "Tomato", quantityKg: 410, revenueInr: 16400 },
  { id: "DEL-1019", date: "2026-12-12", farmer: "Meena Patel", region: "Northfield", crop: "Rice", quantityKg: 880, revenueInr: 26400 },
  { id: "DEL-1020", date: "2026-12-14", farmer: "Asha Devi", region: "Central Plains", crop: "Onion", quantityKg: 490, revenueInr: 14700 },
];

export type DateRange = {
  from: string;
  to: string;
};

export function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getDateRange(from: string | null, to: string | null): DateRange | null {
  if (!from || !to || !isValidDate(from) || !isValidDate(to) || from > to) {
    return null;
  }

  return { from, to };
}

export function getRangeLengthInDays(range: DateRange) {
  const from = new Date(`${range.from}T00:00:00.000Z`).getTime();
  const to = new Date(`${range.to}T00:00:00.000Z`).getTime();
  return Math.round((to - from) / 86_400_000) + 1;
}

export function getPreviousDateRange(range: DateRange): DateRange {
  const lengthInDays = getRangeLengthInDays(range);
  const previousTo = new Date(`${range.from}T00:00:00.000Z`);
  previousTo.setUTCDate(previousTo.getUTCDate() - 1);
  const previousFrom = new Date(previousTo);
  previousFrom.setUTCDate(previousFrom.getUTCDate() - lengthInDays + 1);

  return {
    from: previousFrom.toISOString().slice(0, 10),
    to: previousTo.toISOString().slice(0, 10),
  };
}

export function getDeliveriesInRange(range: DateRange) {
  return sampleDeliveries.filter((delivery) => delivery.date >= range.from && delivery.date <= range.to);
}

export function summarizeDeliveries(deliveries: ProduceDelivery[]) {
  return {
    productionKg: deliveries.reduce((total, delivery) => total + delivery.quantityKg, 0),
    revenueInr: deliveries.reduce((total, delivery) => total + delivery.revenueInr, 0),
    activeFarmers: new Set(deliveries.map((delivery) => delivery.farmer)).size,
    deliveryCount: deliveries.length,
  };
}

export function getDailyTotals(deliveries: ProduceDelivery[]) {
  const totalsByDate = new Map<string, { productionKg: number; revenueInr: number }>();

  for (const delivery of deliveries) {
    const totals = totalsByDate.get(delivery.date) ?? { productionKg: 0, revenueInr: 0 };
    totals.productionKg += delivery.quantityKg;
    totals.revenueInr += delivery.revenueInr;
    totalsByDate.set(delivery.date, totals);
  }

  return Array.from(totalsByDate, ([date, totals]) => ({ date, ...totals })).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

export function getPercentageChange(current: number, previous: number) {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number((((current - previous) / previous) * 100).toFixed(1));
}
