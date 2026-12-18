export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  totalCents: number;
  paymentMethod: "card" | "wallet";
  createdAt?: string;
}
