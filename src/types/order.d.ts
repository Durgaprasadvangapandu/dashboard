import { User, Address } from "./customer";
import { Product } from "./product";

export type OrderStatus =
  | "created"
  | "confirmed"
  | "processing"
  | "ready_for_pickup"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "completed"
  | "cancelled"
  | "returned";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "refunded";

export type AuthenticationStatus =
  | "pending"
  | "verified"
  | "failed"
  | "not_required";

export type EscrowStatus = "pending" | "held" | "released" | "refunded";

export type ReturnStatus =
  | "not_requested"
  | "requested"
  | "approved"
  | "rejected"
  | "in_progress"
  | "completed";

export type DeliveryType = "Surface" | "Express" | "Same Day";

export type CouponDiscountType = "percentage" | "fixed";

export type OrderSource = "web" | "mobile_app" | "api";

export type OrderProduct = {
  productId: string | Product;
  name: string;
  price: number;
  quantity: number;
  weight: number;
  volume: number;
  sku?: string;
  image?: string;
  specifications?: any;
};

export type AppliedCoupon = {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  discountAmount: number;
};

export type OrderLog = {
  date: Date;
  message: string;
};

export type NDRAction = {
  action: string;
  reason: string;
  date: Date;
  remarks: string;
};

export type DeliveryService = {
  provider: string;
  trackingId?: string;
  shipmentId?: string;
  estimatedDelivery?: Date;
  actualDelivery?: Date;
  deliveryAttempts: number;
  ndrActions: NDRAction[];
};

export type Rating = {
  rating: number;
  review?: string;
  reviewDate?: Date;
};

export type Order = {
  _id: string;
  buyer: string | User;
  seller: string | User;
  products: OrderProduct[];

  // Pricing breakdown
  baseAmount: number;
  deliveryFee: number;
  deliveryType: string;
  convenienceFee: number;
  authenticationFee: number;
  subtotal: number;
  discount: number;
  finalAmount: number;
  totalAmount: number;

  // Coupon information
  appliedCoupon?: AppliedCoupon;

  // Authentication
  requiresAuthentication: boolean;
  authenticationStatus: AuthenticationStatus;

  // Addresses
  shippingAddress: string | Address;
  billingAddress?: string | Address;

  // Order status and timeline
  orderStatus: OrderStatus;
  logs: OrderLog[];

  // Payment information
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;

  // Escrow information
  escrowStatus: EscrowStatus;

  // Delivery information
  deliveryService: DeliveryService;

  // Important timestamps
  pickupScheduledAt?: Date;
  pickupCompletedAt?: Date;
  deliveredAt?: Date;
  confirmationDeadline?: Date;

  // Confirmation and completion
  buyerConfirmed: boolean;
  buyerConfirmedAt?: Date;
  autoConfirmed: boolean;

  // Additional information
  notes?: string;
  internalNotes?: string;

  // Cancellation information
  cancellationReason?: string;
  cancelledBy?: string | User;
  cancelledAt?: Date;

  // Return information
  returnRequested: boolean;
  returnReason?: string;
  returnStatus: ReturnStatus;
  returnRequestedAt?: Date;

  // Reviews and ratings
  buyerRating?: Rating;
  sellerRating?: Rating;

  // Metadata
  source: OrderSource;
  metadata?: any;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
};

// Utility types for different use cases
export type OrderSummary = Pick<
  Order,
  | "_id"
  | "orderStatus"
  | "paymentStatus"
  | "totalAmount"
  | "createdAt"
  | "buyer"
  | "seller"
>;

export type OrderDetails = Order & {
  buyer: User;
  seller: User;
  shippingAddress: Address;
  billingAddress?: Address;
};
