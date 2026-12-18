"use client";

import { useState } from "react";
import type { Product } from "@/features/catalog/types";

// DEMO-VIOLATION D1: Unused wishlist hook never imported by any component (AR-DEAD-FILE).
export function useWishlist(initialItems: Product[] = []) {
  const [items, setItems] = useState<Product[]>(initialItems);

  function addToWishlist(product: Product) {
    setItems((prev) =>
      prev.some((entry) => entry.id === product.id) ? prev : [...prev, product]
    );
  }

  function removeFromWishlist(productId: string) {
    setItems((prev) => prev.filter((entry) => entry.id !== productId));
  }

  return { items, addToWishlist, removeFromWishlist };
}
