"use client";

import type { Product } from "@/features/catalog/types";
import { formatCents } from "@/shared/utils/money";

interface ProductCardProps {
  product: Product;
  onSelect?: (productId: string) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <article className="product-card">
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <div>
        <strong>{formatCents(product.priceCents)}</strong>
        <span>Stock: {product.stock}</span>
      </div>
      {onSelect ? (
        <button type="button" onClick={() => onSelect(product.id)}>
          View Item
        </button>
      ) : null}
    </article>
  );
}
