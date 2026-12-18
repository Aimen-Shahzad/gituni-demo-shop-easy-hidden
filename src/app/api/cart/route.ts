import { NextRequest, NextResponse } from "next/server";
import { cartService } from "@/features/cart";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") ?? "demo-user";
  const items = await cartService.getUserCart(userId);
  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    userId?: string;
    productId: string;
    quantity: number;
  };
  const userId = body.userId ?? "demo-user";
  const item = await cartService.addProductToCart(
    userId,
    body.productId,
    body.quantity
  );
  if (!item) {
    return NextResponse.json(
      { error: "Unable to add item to cart" },
      { status: 400 }
    );
  }
  return NextResponse.json({ item }, { status: 201 });
}
