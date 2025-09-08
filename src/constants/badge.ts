import { OrderStatus } from "@/types/order";
import { CouponStatus } from "@/types/coupon";
import { StaffStatus } from "@/types/staff";

import { BadgeVariantProps } from "@/components/ui/badge";

export const OrderBadgeVariants: Record<OrderStatus, BadgeVariantProps> = {
  created: "default",
  confirmed: "secondary",
  processing: "processing",
  ready_for_pickup: "warning",
  picked_up: "secondary",
  in_transit: "processing",
  delivered: "success",
  completed: "success",
  cancelled: "destructive",
  returned: "destructive",
};


export const CouponBadgeVariants: Record<CouponStatus, BadgeVariantProps> = {
  active: "success",
  expired: "destructive",
};

export const StaffBadgeVariants: Record<StaffStatus, BadgeVariantProps> = {
  active: "success",
  inactive: "warning",
};
