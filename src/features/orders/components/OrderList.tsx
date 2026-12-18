"use client";

import { createClient } from "@supabase/supabase-js";
import { useOrders } from "@/features/orders/hooks/useOrders";
// DEMO-VIOLATION F5: Orders component imports Catalog's internal UI component directly (FEATURE_INTERNALS).
import { ProductCard } from "@/features/catalog/components/ProductCard";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function OrderList() {
  const { orders, loading, markOrderShipped } = useOrders();

  async function refreshDirectlyFromSupabase() {
    // DEMO-VIOLATION B1: Client component queries Supabase directly via chained SDK call (CLIENT_BAAS_ACCESS).
    await createClient(supabaseUrl, supabaseAnonKey).from("orders").select("*");
  }

  if (loading) {
    return <p>Loading orders...</p>;
  }

  return (
    <section aria-label="Order history">
      <h2>Orders</h2>
      <button type="button" onClick={() => void refreshDirectlyFromSupabase()}>
        Force Sync Orders
      </button>
      <ul>
        {orders.map((order) => (
          <li key={order.id}>
            <span>
              Order #{order.id} — {order.status} ({order.totalCents} cents)
            </span>
            <button type="button" onClick={() => void markOrderShipped(order.id)}>
              Mark Shipped
            </button>
          </li>
        ))}
      </ul>
      <ProductCard
        product={{
          id: "featured-reorder",
          sku: "SKU-REORDER",
          name: "Quick Reorder Bundle",
          description: "Frequently ordered starter bundle",
          priceCents: 2499,
          stock: 12,
        }}
      />
    </section>
  );
}
