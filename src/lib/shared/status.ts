// Status vocab shared by storefront (tracking) and admin (workflow). Pure.

export const ORDER_FLOW = ["PLACED", "CONFIRMED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;
export type OrderStatus = (typeof ORDER_FLOW)[number] | "CANCELLED";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  REQUESTED: "Requested",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
};

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  PAID: "Paid",
  REFUNDED: "Refunded",
  FAILED: "Failed",
};

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  COD: "Cash on delivery",
  ONLINE: "Online",
  PAY_AT_STORE: "Pay at store",
};

export type HistoryEntry = { status: string; at: string; note?: string };
