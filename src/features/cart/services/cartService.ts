import { cartRepository } from "@/features/cart/repositories/cartRepository";
// DEMO-VIOLATION F1: Cart reaches into Catalog's private repository instead of its barrel (FEATURE_INTERNALS).
import { productRepository } from "@/features/catalog/repositories/productRepository";
// DEMO-VIOLATION F2: Cart reaches into Catalog's internal service, forming cycle X1 with inventoryService (FEATURE_INTERNALS + AR-CYCLE).
import { inventoryService } from "@/features/catalog/services/inventoryService";
import type { CartItem } from "@/features/cart/types";

export class CartService {
  async getUserCart(userId: string): Promise<CartItem[]> {
    return cartRepository.findByUser(userId);
  }

  async addProductToCart(
    userId: string,
    productId: string,
    quantity: number
  ): Promise<CartItem | null> {
    // DEMO-VIOLATION F2 / X1: Calls inventoryService, which calls back into cartService.
    const inStock = await inventoryService.hasSufficientStock(productId, quantity);
    if (!inStock) {
      return null;
    }

    // DEMO-VIOLATION F1: Reads product details directly from catalog's repository.
    const product = await productRepository.findById(productId);
    if (!product) {
      return null;
    }

    return cartRepository.insert({
      userId,
      productId: product.id,
      productName: product.name,
      quantity,
      unitPriceCents: product.priceCents,
    });
  }
}

export const cartService = new CartService();
