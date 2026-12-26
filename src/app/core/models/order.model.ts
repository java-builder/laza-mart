export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';

export interface OrderItemRequest {
  productId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  items: OrderItemRequest[];
  note?: string;
}

export interface OrderItemResponse {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

export interface OrderResponse {
  id: string;
  orderCode: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  note: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  createdAt: string;
  items: OrderItemResponse[];
}
