import { supabaseServer } from "@/lib/supabaseServer";
import { BaseRepository } from "@/shared/BaseRepository";
import type { CartItem } from "@/features/cart/types";

export class CartRepository extends BaseRepository<CartItem> {
  protected readonly table = "cart_items";

  async findAll(): Promise<CartItem[]> {
    const { data, error } = await supabaseServer.from("cart_items").select("*");
    if (error || !data) {
      return [];
    }
    return data as CartItem[];
  }

  async findById(id: string): Promise<CartItem | null> {
    const { data, error } = await supabaseServer
      .from("cart_items")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data) {
      return null;
    }
    return data as CartItem;
  }

  async findByUser(userId: string): Promise<CartItem[]> {
    const { data, error } = await supabaseServer
      .from("cart_items")
      .select("*")
      .eq("user_id", userId);
    if (error || !data) {
      return [];
    }
    return data as CartItem[];
  }

  async insert(data: Omit<CartItem, "id">): Promise<CartItem | null> {
    const { data: created, error } = await supabaseServer
      .from("cart_items")
      .insert(data)
      .select("*")
      .single();
    if (error || !created) {
      return null;
    }
    return created as CartItem;
  }
}

export const cartRepository = new CartRepository();
