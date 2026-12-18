"use client";

import { useEffect, useState } from "react";
import type { CartItem } from "@/features/cart/types";

interface UseCartResult {
  items: CartItem[];
  loading: boolean;
  addItem: (productId: string, quantity: number) => Promise<void>;
  clearBrokenEndpoint: () => Promise<void>;
}

export function useCart(): UseCartResult {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCart() {
      try {
        const response = await fetch("/api/cart");
        if (response.ok) {
          const data = (await response.json()) as { items: CartItem[] };
          if (active) {
            setItems(data.items ?? []);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCart();
    return () => {
      active = false;
    };
  }, []);

  async function addItem(productId: string, quantity: number): Promise<void> {
    const response = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    if (response.ok) {
      const data = (await response.json()) as { item?: CartItem };
      if (data.item) {
        setItems((prev) => [...prev, data.item as CartItem]);
      }
    }
  }

  async function clearBrokenEndpoint(): Promise<void> {
    // DEMO-VIOLATION A1: Calls a non-existent API route (unresolved api_call_unmatched).
    await fetch("/api/cart/items");
  }

  return { items, loading, addItem, clearBrokenEndpoint };
}
