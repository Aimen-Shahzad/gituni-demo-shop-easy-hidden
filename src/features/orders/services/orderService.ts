import { orderRepository } from "@/features/orders/repositories/orderRepository";
// DEMO-VIOLATION F4: Orders reaches directly into Cart's private repository (FEATURE_INTERNALS).
import { cartRepository } from "@/features/cart/repositories/cartRepository";
// DEMO-VIOLATION X2: Barrel cycle — orderService -> payments/index -> paymentService -> orders/index -> orderService (AR-CYCLE + AR-BARREL-CYCLE).
import { chargeOrder } from "@/features/payments";
import type { Order } from "@/features/orders/types";

export class OrderService {
  async listOrders(userId?: string): Promise<Order[]> {
    if (userId) {
      return orderRepository.findByUser(userId);
    }
    return orderRepository.findAll();
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    return orderRepository.findById(orderId);
  }

  async getOrderTotal(orderId: string): Promise<number> {
    const order = await orderRepository.findById(orderId);
    return order ? order.totalCents : 0;
  }

  async createOrderFromCart(
    userId: string,
    paymentMethod: "card" | "wallet"
  ): Promise<Order | null> {
    // DEMO-VIOLATION F4: Reads cart_items through Cart's private repository.
    const cartItems = await cartRepository.findByUser(userId);
    const totalCents = cartItems.reduce(
      (sum, item) => sum + item.unitPriceCents * item.quantity,
      0
    );

    const created = await orderRepository.insert({
      userId,
      status: "pending",
      totalCents,
      paymentMethod,
    });
    if (!created) {
      return null;
    }

    // DEMO-VIOLATION X2: Invokes payments barrel, completing the 4-node barrel cycle.
    const paid = await chargeOrder(created.id, paymentMethod);
    return {
      ...created,
      status: paid ? "paid" : "pending",
    };
  }
}

export const orderService = new OrderService();

export async function getOrderTotal(orderId: string): Promise<number> {
  return orderService.getOrderTotal(orderId);
}

export async function createOrder(
  userId: string,
  paymentMethod: "card" | "wallet"
): Promise<Order | null> {
  return orderService.createOrderFromCart(userId, paymentMethod);
}
