import { OrderStatus, PaymentStatus } from "@/types/order";

export const ORDER_STATUSES: OrderStatus[] = [
  "created",
  "confirmed",
  "processing",
  "ready_for_pickup",
  "picked_up",
  "in_transit",
  "delivered",
  "completed",
  "cancelled",
  "returned",
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  "pending",
  "processing",
  "completed",
  "failed",
  "refunded",
];
