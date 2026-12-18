export type PaymentMethod = "card" | "wallet";

export interface PaymentGateway {
  charge(amountCents: number): Promise<boolean>;
}

export interface PaymentResult {
  approved: boolean;
  orderId?: string;
  message?: string;
}
