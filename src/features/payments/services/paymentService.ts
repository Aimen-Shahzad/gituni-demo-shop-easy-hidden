import type { PaymentGateway, PaymentMethod } from "@/features/payments/types";
// DEMO-VIOLATION X2: Barrel cycle — paymentService -> orders/index -> orderService -> payments/index -> paymentService (AR-CYCLE + AR-BARREL-CYCLE).
import { getOrderTotal } from "@/features/orders";

export class CardGateway implements PaymentGateway {
  async charge(amountCents: number): Promise<boolean> {
    return amountCents > 0 && amountCents <= 500_000;
  }
}

export class WalletGateway implements PaymentGateway {
  async charge(amountCents: number): Promise<boolean> {
    return amountCents > 0 && amountCents <= 100_000;
  }
}

export class PaymentService {
  private readonly cardGateway: PaymentGateway = new CardGateway();
  private readonly walletGateway: PaymentGateway = new WalletGateway();

  async chargeOrder(orderId: string, method: PaymentMethod): Promise<boolean> {
    // DEMO-VIOLATION X2: Calls orders barrel back from payments service.
    const totalCents = await getOrderTotal(orderId);
    if (totalCents <= 0) {
      return false;
    }

    const gateway = method === "wallet" ? this.walletGateway : this.cardGateway;
    return gateway.charge(totalCents);
  }
}

export const paymentService = new PaymentService();

export async function chargeOrder(
  orderId: string,
  method: PaymentMethod
): Promise<boolean> {
  return paymentService.chargeOrder(orderId, method);
}
