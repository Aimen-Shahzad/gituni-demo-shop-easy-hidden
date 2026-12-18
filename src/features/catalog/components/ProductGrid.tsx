"use client";

import { ProductCard } from "@/features/catalog/components/ProductCard";
import { useProducts } from "@/features/catalog/hooks/useProducts";

export function ProductGrid() {
  const { products, loading, error } = useProducts();

  if (loading) {
    return <p>Loading catalog...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section aria-label="Product catalog">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
