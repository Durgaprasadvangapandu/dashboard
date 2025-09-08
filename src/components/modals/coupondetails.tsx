import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Coupon } from "@/types/coupon";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { Eye } from "lucide-react";
import { CouponBadgeVariants } from "@/constants/badge";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Typography from "../ui/typography";
import { format } from "date-fns";


type Props = {
  coupon: Coupon;
  trigger: React.ReactNode;
};

const CouponDetailsModal: React.FC<Props> = ({ coupon, trigger }) => {
  return (
    <Dialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground">
              <Eye className="size-5" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>

        <TooltipContent>
          <p>View Coupon Details</p>
        </TooltipContent>
      </Tooltip>

      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Coupon Details</DialogTitle>
          <DialogDescription>
            Complete information about the coupon
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Code:</Label>
              <Typography className="uppercase font-mono px-2 py-1 rounded">
                {coupon.code}
              </Typography>
            </div>

            <div className="flex items-center gap-5">
              <Label className="text-sm font-medium">Status</Label>
              <Badge
                variant={
                  CouponBadgeVariants[
                    new Date() > new Date(coupon.validUntil)
                      ? "expired"
                      : "active"
                  ]
                }
                className="capitalize"
              >
                {new Date() > new Date(coupon.validUntil)
                  ? "expired"
                  : "active"}
              </Badge>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Description: &nbsp;</Label>
            <Typography className="text-sm">
              {coupon.description || "No description provided"}
            </Typography>
          </div>

          {/* Discount Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Discount Type: &nbsp;
              </Label>
              <Typography className="capitalize">
                {coupon.discountType}
              </Typography>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Discount Value: &nbsp;
              </Label>
              <Typography>
                {coupon.discountType === "percentage"
                  ? `${coupon.discountValue}%`
                  : `₹${coupon.discountValue}`}
              </Typography>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Max Discount Amount: &nbsp;
              </Label>
              <Typography>
                {coupon.maxDiscountAmount
                  ? `₹${coupon.maxDiscountAmount}`
                  : "No limit"}
              </Typography>
            </div>
          </div>

          {/* Order and Usage Limits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Min Order Amount: &nbsp;
              </Label>
              <Typography>₹{coupon.minOrderAmount}</Typography>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Usage Limit: &nbsp;</Label>
              <Typography>
                {coupon.usageLimit ? coupon.usageLimit : "Unlimited"}
              </Typography>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Per User Limit: &nbsp;
              </Label>
              <Typography>{coupon.perUserLimit}</Typography>
            </div>
          </div>

          {/* Usage Statistics */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Usage Statistics: &nbsp;
            </Label>
            <Typography>Used {coupon.usedCount} times</Typography>
          </div>

          {/* Validity Period */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Valid From: &nbsp;</Label>
              <Typography>{format(coupon.validFrom, "PPp")}</Typography>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Valid Until: &nbsp;</Label>
              <Typography>{format(coupon.validUntil, "PPp")}</Typography>
            </div>
          </div>

          {/* Applicability */}
          {/* <div className="space-y-2">
            <Label className="text-sm font-medium">
              Applicable For: &nbsp;
            </Label>
            <Typography className="capitalize">
              {coupon.applicableFor.replace(/_/g, " ")}
            </Typography>
          </div> */}

          {/* Specific Users (if applicable) */}
          {coupon.applicableFor === "specific_users" &&
            coupon.specificUsers.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Specific Users: &nbsp;
                </Label>
                <div className="space-y-1">
                  {coupon.specificUsers.map((user, index) => (
                    <Typography key={index} className="text-sm uppercase">
                      {user.name || user.email}
                    </Typography>
                  ))}
                </div>
              </div>
            )}

          {/* Specific Categories (if applicable) */}
          {coupon.applicableFor === "specific_categories" &&
            coupon.specificCategories.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Specific Categories: &nbsp;
                </Label>
                <div className="flex flex-wrap gap-2">
                  {coupon.specificCategories.map((category, index) => (
                    <Badge key={index} variant="outline">
                      {category}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

          {/* Terms and Conditions */}
          {coupon.terms && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Terms & Conditions: &nbsp;
              </Label>
              <Typography className="text-sm text-gray-600 whitespace-pre-wrap">
                {coupon.terms}
              </Typography>
            </div>
          )}

          {/* Usage History */}
          {coupon.usedBy.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Recent Usage History: &nbsp;
              </Label>
              <div className="border rounded-lg overflow-hidden">
                <div className="max-h-40 overflow-y-auto">
                  {coupon.usedBy.slice(0, 10).map((usage, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-3 border-b last:border-b-0"
                    >
                      <div>
                        <Typography className="text-sm font-medium">
                          {usage.user.name || usage.user.email}
                        </Typography>
                        <Typography className="text-xs text-gray-500">
                          {format(new Date(usage.usedAt), "PPp")}
                        </Typography>
                      </div>
                      <div className="text-right">
                        <Typography className="text-sm font-medium">
                          -${usage.discountAmount}
                        </Typography>
                        {usage.orderId && (
                          <Typography className="text-xs text-gray-500">
                            Order: {usage.orderId}
                          </Typography>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {coupon.usedBy.length > 10 && (
                <Typography className="text-sm text-gray-500">
                  Showing 10 of {coupon.usedBy.length} uses
                </Typography>
              )}
            </div>
          )}

          {/* Created Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Created By: &nbsp;</Label>
              <Typography className="text-sm uppercase">
                {coupon.createdBy.name || coupon.createdBy.email}
              </Typography>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Created At: &nbsp; </Label>
              <Typography className="text-sm">
                {format(new Date(coupon.createdAt), "PPp")}
              </Typography>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CouponDetailsModal;
