export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  createdAt?: string;
}

export interface InventorySummary {
  productId: string;
  availableStock: number;
  reservedInCarts: number;
}
