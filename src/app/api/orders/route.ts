import { NextRequest, NextResponse } from "next/server";
import { createOrder, orderService } from "@/features/orders";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") ?? undefined;
  const items = await orderService.listOrders(userId);
  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    userId?: string;
    paymentMethod?: "card" | "wallet";
  };
  const userId = body.userId ?? "demo-user";
  const paymentMethod = body.paymentMethod ?? "card";
  const order = await createOrder(userId, paymentMethod);
  if (!order) {
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 400 }
    );
  }
  return NextResponse.json({ order }, { status: 201 });
}
