export type EntityId = string;

export interface BaseRecord {
  id: EntityId;
  createdAt?: string;
}

export interface ApiListResponse<T> {
  items: T[];
  total: number;
}
