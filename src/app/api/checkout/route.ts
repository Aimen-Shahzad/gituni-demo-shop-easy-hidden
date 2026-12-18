import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
// DEMO-VIOLATION H1: Mixed-responsibility route handler — combines zod validation, complex pricing/business rules (cc >= 10), and direct Supabase DB writes with zero service layer (MIXED_HANDLER).
import { supabaseServer } from "@/lib/supabaseServer";

const checkoutSchema = z.object({
  userId: z.string().min(1),
  paymentMethod: z.enum(["card", "wallet"]),
  amountCents: z.number().int().positive(),
  couponCode: z.string().optional(),
  shippingCountry: z.enum(["US", "CA", "EU", "OTHER"]).default("US"),
  expressShipping: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  const rawBody: unknown = await request.json();
  const parsed = checkoutSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { approved: false, message: "Invalid checkout payload" },
      { status: 400 }
    );
  }

  const { userId, paymentMethod, amountCents, couponCode, shippingCountry, expressShipping } =
    parsed.data;

  let discountCents = 0;
  if (couponCode === "SAVE10") {
    discountCents = Math.round(amountCents * 0.1);
  } else if (couponCode === "SAVE20") {
    discountCents = Math.round(amountCents * 0.2);
  } else if (couponCode === "VIP50" && amountCents >= 10_000) {
    discountCents = 5_000;
  }

  let shippingCents = 0;
  if (shippingCountry === "US") {
    shippingCents = amountCents >= 5_000 ? 0 : 499;
  } else if (shippingCountry === "CA") {
    shippingCents = 999;
  } else if (shippingCountry === "EU") {
    shippingCents = 1_499;
  } else {
    shippingCents = 2_499;
  }

  if (expressShipping) {
    shippingCents += 1_200;
  }

  const finalTotalCents = Math.max(0, amountCents - discountCents + shippingCents);

  if (paymentMethod === "wallet" && finalTotalCents > 100_000) {
    return NextResponse.json(
      { approved: false, message: "Wallet limit exceeded" },
      { status: 400 }
    );
  }

  if (finalTotalCents > 500_000) {
    return NextResponse.json(
      { approved: false, message: "Manual fraud review required" },
      { status: 403 }
    );
  }

  // DEMO-VIOLATION H1: Direct DB insert inside route handler without delegating to a feature service.
  const { data, error } = await supabaseServer
    .from("orders")
    .insert({
      user_id: userId,
      status: "paid",
      total_cents: finalTotalCents,
      payment_method: paymentMethod,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { approved: false, message: "Failed to persist checkout order" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    approved: true,
    orderId: (data as { id: string }).id,
    totalCents: finalTotalCents,
  });
}
