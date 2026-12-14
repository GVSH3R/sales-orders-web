export interface OrderItem {
  itemId: number | null;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  createdAt: string;
  cancelledAt: string | null;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  iva: number;
  total: number;
}

export type OrderLineInput =
  { itemId: number; quantity: number } | { name: string; price: number; quantity: number };

export interface CreateOrderRequest {
  customerName: string;
  items: OrderLineInput[];
}

export interface OrderListQuery {
  page: number;
  size: number;
  createdFrom?: string;
  createdTo?: string;
}
