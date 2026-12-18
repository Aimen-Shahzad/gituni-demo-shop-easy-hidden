"use client";

import { useState } from "react";
import type { PaymentMethod, PaymentResult } from "@/features/payments/types";
import { formatCents } from "@/shared/utils/money";

interface PaymentFormProps {
  amountCents?: number;
}

export function PaymentForm({ amountCents = 4999 }: PaymentFormProps) {
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [couponCode, setCouponCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Submitting payment...");

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "demo-user",
        paymentMethod: method,
        amountCents,
        couponCode: couponCode || undefined,
        shippingCountry: "US",
        expressShipping: false,
      }),
    });

    const result = (await response.json()) as PaymentResult;
    setStatus(result.approved ? "Payment approved" : result.message ?? "Payment failed");
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} aria-label="Checkout payment">
      <h2>Payment</h2>
      <p>Total due: {formatCents(amountCents)}</p>
      <label>
        Method
        <select
          value={method}
          onChange={(event) => setMethod(event.target.value as PaymentMethod)}
        >
          <option value="card">Credit Card</option>
          <option value="wallet">Digital Wallet</option>
        </select>
      </label>
      <label>
        Coupon
        <input
          type="text"
          value={couponCode}
          onChange={(event) => setCouponCode(event.target.value)}
          placeholder="SAVE10"
        />
      </label>
      <button type="submit">Pay Now</button>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
