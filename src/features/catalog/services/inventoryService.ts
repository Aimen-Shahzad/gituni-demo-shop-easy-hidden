import { productRepository } from "@/features/catalog/repositories/productRepository";
// DEMO-VIOLATION F3: Catalog reaches into Cart's internal service, forming cycle X1 with cartService (FEATURE_INTERNALS + AR-CYCLE).
import { cartService } from "@/features/cart/services/cartService";

export class InventoryService {
  async hasSufficientStock(productId: string, requestedQuantity: number): Promise<boolean> {
    const product = await productRepository.findById(productId);
    if (!product) {
      return false;
    }
    return product.stock >= requestedQuantity;
  }

  async getEffectiveStockForUser(userId: string, productId: string): Promise<number> {
    const product = await productRepository.findById(productId);
    if (!product) {
      return 0;
    }
    // DEMO-VIOLATION X1: Runtime call back into cartService closes the 2-file cycle.
    const cartItems = await cartService.getUserCart(userId);
    const reserved = cartItems
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);
    return Math.max(0, product.stock - reserved);
  }
}

export const inventoryService = new InventoryService();
