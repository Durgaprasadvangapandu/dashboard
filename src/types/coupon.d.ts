import { User } from "./customer";

export type Coupon = {
  _id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number;
  usageLimit: number | null;
  perUserLimit: number;
  usedCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  applicableFor:
    | "all"
    | "first_time_users"
    | "specific_users"
    | "specific_categories";
  specificUsers: User[];
  specificCategories: string[];
  usedBy: {
    user: User;
    usedAt: Date;
    orderId?: string; // optional
    discountAmount: number;
  }[];
  createdBy: User;
  terms?: string;
  createdAt: string;
  updatedAt: string;
};

export type CouponStatus = "active" | "expired";