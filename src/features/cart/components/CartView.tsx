"use client";

import { useCart } from "@/features/cart/hooks/useCart";
import { formatCents } from "@/shared/utils/money";
// DEMO-VIOLATION S1: Client component imports a server-only module (CLIENT_SERVER_ONLY).
import { supabaseServer } from "@/lib/supabaseServer";

export function CartView() {
  const { items, loading, addItem, clearBrokenEndpoint } = useCart();
  // DEMO-VIOLATION S1: Runtime reference to server-only export without calling .from().
  const isConfigured = Boolean(supabaseServer);

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  );

  if (loading) {
    return <p>Loading shopping cart...</p>;
  }

  return (
    <section aria-label="Shopping cart">
      <h2>Your Cart</h2>
      <p>Server client status: {isConfigured ? "configured" : "missing"}</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span>{item.productName}</span> — {item.quantity} x{" "}
            {formatCents(item.unitPriceCents)}
          </li>
        ))}
      </ul>
      <p>
        <strong>Subtotal: {formatCents(subtotalCents)}</strong>
      </p>
      <button type="button" onClick={() => void addItem("prod-1", 1)}>
        Add Sample Item
      </button>
      <button type="button" onClick={() => void clearBrokenEndpoint()}>
        Sync Cart Items
      </button>
    </section>
  );
}
