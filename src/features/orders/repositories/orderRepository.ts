import { supabaseServer } from "@/lib/supabaseServer";
import { BaseRepository } from "@/shared/BaseRepository";
import type { Order } from "@/features/orders/types";

export class OrderRepository extends BaseRepository<Order> {
  protected readonly table = "orders";

  async findAll(): Promise<Order[]> {
    const { data, error } = await supabaseServer.from("orders").select("*");
    if (error || !data) {
      return [];
    }
    return data as Order[];
  }

  async findById(id: string): Promise<Order | null> {
    const { data, error } = await supabaseServer
      .from("orders")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data) {
      return null;
    }
    return data as Order;
  }

  async findByUser(userId: string): Promise<Order[]> {
    const { data, error } = await supabaseServer
      .from("orders")
      .select("*")
      .eq("user_id", userId);
    if (error || !data) {
      return [];
    }
    return data as Order[];
  }

  async insert(data: Omit<Order, "id">): Promise<Order | null> {
    const { data: created, error } = await supabaseServer
      .from("orders")
      .insert(data)
      .select("*")
      .single();
    if (error || !created) {
      return null;
    }
    return created as Order;
  }
}

export const orderRepository = new OrderRepository();
