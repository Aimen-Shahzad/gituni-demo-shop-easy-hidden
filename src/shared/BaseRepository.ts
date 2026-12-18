import type { BaseRecord, EntityId } from "@/shared/types/common";

export abstract class BaseRepository<T extends BaseRecord> {
  protected abstract readonly table: string;

  abstract findAll(): Promise<T[]>;
  abstract findById(id: EntityId): Promise<T | null>;
  abstract insert(data: Omit<T, "id">): Promise<T | null>;

  protected getTableName(): string {
    return this.table;
  }
}
