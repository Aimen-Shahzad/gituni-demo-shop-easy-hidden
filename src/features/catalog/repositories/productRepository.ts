import { supabaseServer } from "@/lib/supabaseServer";
import { BaseRepository } from "@/shared/BaseRepository";
import type { Product } from "@/features/catalog/types";

export class ProductRepository extends BaseRepository<Product> {
  protected readonly table = "products";

  async findAll(): Promise<Product[]> {
    const { data, error } = await supabaseServer.from("products").select("*");
    if (error || !data) {
      return [];
    }
    return data as Product[];
  }

  async findById(id: string): Promise<Product | null> {
    const { data, error } = await supabaseServer
      .from("products")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data) {
      return null;
    }
    return data as Product;
  }

  async findInStock(): Promise<Product[]> {
    const { data, error } = await supabaseServer
      .from("products")
      .select("*")
      .gt("stock", 0);
    if (error || !data) {
      return [];
    }
    return data as Product[];
  }

  async insert(data: Omit<Product, "id">): Promise<Product | null> {
    const { data: created, error } = await supabaseServer
      .from("products")
      .insert(data)
      .select("*")
      .single();
    if (error || !created) {
      return null;
    }
    return created as Product;
  }
}

export const productRepository = new ProductRepository();
