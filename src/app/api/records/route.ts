import { getDateRange, getDeliveriesInRange } from "@/lib/mock-agriculture-data";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = getDateRange(searchParams.get("from"), searchParams.get("to"));

  if (!range) {
    return Response.json(
      { error: "Provide valid from and to dates in YYYY-MM-DD format, with from no later than to." },
      { status: 400 },
    );
  }

  const crop = searchParams.get("crop");
  const records = getDeliveriesInRange(range).filter(
    (delivery) => !crop || delivery.crop.toLowerCase() === crop.toLowerCase(),
  );

  return Response.json({
    dataSource: "sample",
    range,
    records,
    total: records.length,
  });
}
