import { NextResponse } from "next/server";
import { catalogService } from "@/features/catalog";

export async function GET() {
  const items = await catalogService.listAvailableProducts();
  return NextResponse.json({ items, total: items.length });
}
