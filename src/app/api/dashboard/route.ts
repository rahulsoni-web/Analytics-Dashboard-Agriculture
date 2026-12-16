import {
  getDailyTotals,
  getDateRange,
  getDeliveriesInRange,
  getPercentageChange,
  getPreviousDateRange,
  summarizeDeliveries,
} from "@/lib/mock-agriculture-data";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const currentRange = getDateRange(searchParams.get("from"), searchParams.get("to"));

  if (!currentRange) {
    return Response.json(
      { error: "Provide valid from and to dates in YYYY-MM-DD format, with from no later than to." },
      { status: 400 },
    );
  }

  const compareFrom = searchParams.get("compareFrom");
  const compareTo = searchParams.get("compareTo");
  if ((compareFrom && !compareTo) || (!compareFrom && compareTo)) {
    return Response.json(
      { error: "Provide both compareFrom and compareTo, or omit both to compare with the previous period." },
      { status: 400 },
    );
  }

  const comparisonRange = compareFrom && compareTo
    ? getDateRange(compareFrom, compareTo)
    : getPreviousDateRange(currentRange);

  if (!comparisonRange) {
    return Response.json(
      { error: "Provide a valid comparison range in YYYY-MM-DD format, with compareFrom no later than compareTo." },
      { status: 400 },
    );
  }

  const currentDeliveries = getDeliveriesInRange(currentRange);
  const comparisonDeliveries = getDeliveriesInRange(comparisonRange);
  const current = summarizeDeliveries(currentDeliveries);
  const previous = summarizeDeliveries(comparisonDeliveries);

  return Response.json({
    dataSource: "sample",
    current: {
      range: currentRange,
      summary: current,
      dailyTotals: getDailyTotals(currentDeliveries),
    },
    comparison: {
      range: comparisonRange,
      summary: previous,
      dailyTotals: getDailyTotals(comparisonDeliveries),
    },
    changes: {
      productionPercent: getPercentageChange(current.productionKg, previous.productionKg),
      revenuePercent: getPercentageChange(current.revenueInr, previous.revenueInr),
      activeFarmers: current.activeFarmers - previous.activeFarmers,
    },
  });
}
