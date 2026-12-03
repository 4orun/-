export type OrderStatus = "pending" | "paid" | "cancelled" | "failed";

export interface OrderItem {
  id: string;
  order_id: string;
  course_id: number;
  course_name: string;
  credits: number;
  price: number;
  created_at: string;
}

export interface PaymentInfo {
  id: string;
  order_id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  status: string;
  payment_key?: string | null;
  paid_at: string;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  status: OrderStatus;
  idempotency_key?: string | null;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
  payments?: PaymentInfo[];
}
