import { productRepository } from "@/features/catalog/repositories/productRepository";
import type { Product } from "@/features/catalog/types";

export class CatalogService {
  async listAvailableProducts(): Promise<Product[]> {
    return productRepository.findInStock();
  }

  async getProductById(productId: string): Promise<Product | null> {
    return productRepository.findById(productId);
  }
}

export const catalogService = new CatalogService();
