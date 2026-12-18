export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  createdAt?: string;
}

export interface AddToCartInput {
  userId: string;
  productId: string;
  quantity: number;
}
