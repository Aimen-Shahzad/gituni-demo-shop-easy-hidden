"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/features/orders/types";

interface UseOrdersResult {
  orders: Order[];
  loading: boolean;
  markOrderShipped: (orderId: string) => Promise<void>;
}

export function useOrders(): UseOrdersResult {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const response = await fetch("/api/orders");
        if (response.ok) {
          const data = (await response.json()) as { items: Order[] };
          if (active) {
            setOrders(data.items ?? []);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadOrders();
    return () => {
      active = false;
    };
  }, []);

  async function markOrderShipped(orderId: string): Promise<void> {
    // DEMO-VIOLATION A2: Calls PATCH on /api/orders, which only exports GET and POST (method mismatch).
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status: "shipped" }),
    });
  }

  return { orders, loading, markOrderShipped };
}
