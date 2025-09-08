import { PenSquare, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import Typography from "@/components/ui/typography";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/components/ui/use-toast";

import { CouponBadgeVariants } from "@/constants/badge";
import { SkeletonColumn } from "@/types/skeleton";
import { Coupon } from "@/types/coupon";
import { Badge } from "@/components/ui/badge";
import CouponDetailsModal from "@/components/modals/coupondetails";
import { useApi } from "@/context/ContextApi";

// Edit Coupon Component
const EditCouponSheet = ({ coupon }: { coupon: Coupon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: coupon.code || "",
    description: coupon.description || "",
    discountType: coupon.discountType || "percentage",
    discountValue: coupon.discountValue || 0,
    minOrderAmount: coupon.minOrderAmount || 0,
    perUserLimit: coupon.perUserLimit || 1,
    validFrom: coupon.validFrom
      ? format(new Date(coupon.validFrom), "yyyy-MM-dd'T'HH:mm")
      : "",
    validUntil: coupon.validUntil
      ? format(new Date(coupon.validUntil), "yyyy-MM-dd'T'HH:mm")
      : "",
  });

  const { updateCoupon } = useApi();

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);

      // Validate form data
      if (!formData.code.trim()) {
        toast({
          title: "Error",
          description: "Coupon code is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.validFrom || !formData.validUntil) {
        toast({
          title: "Error",
          description: "Valid from and valid until dates are required",
          variant: "destructive",
        });
        return;
      }

      if (new Date(formData.validFrom) >= new Date(formData.validUntil)) {
        toast({
          title: "Error",
          description: "Valid from date must be before valid until date",
          variant: "destructive",
        });
        return;
      }

      const updateData = {
        ...formData,
        validFrom: new Date(formData.validFrom).toISOString(),
        validUntil: new Date(formData.validUntil).toISOString(),
        discountValue: Number(formData.discountValue),
        minOrderAmount: Number(formData.minOrderAmount),
        perUserLimit: Number(formData.perUserLimit),
      };

      const response = await updateCoupon(coupon._id, updateData);

      if (response.success) {
        toast({
          title: "Success",
          description: "Coupon updated successfully",
        });
        setIsOpen(false);
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        throw new Error(response.message || "Failed to update coupon");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update coupon",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground">
              <PenSquare className="size-5" />
            </Button>
          </SheetTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Edit Coupon</p>
        </TooltipContent>
      </Tooltip>

      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Edit Coupon</SheetTitle>
          <SheetDescription>
            Make changes to your coupon here. Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="code" className="text-right">
              Code
            </Label>
            <Input
              id="code"
              value={formData.code}
              onChange={(e) => handleInputChange("code", e.target.value)}
              className="col-span-3"
              placeholder="Enter coupon code"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className="col-span-3"
              placeholder="Enter description"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="discountType" className="text-right">
              Discount Type
            </Label>
            <select
              id="discountType"
              value={formData.discountType}
              onChange={(e) =>
                handleInputChange("discountType", e.target.value)
              }
              className="w-full col-span-3 px-3 py-2 border bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="discountValue" className="text-right">
              Discount Value
            </Label>
            <Input
              id="discountValue"
              type="number"
              value={formData.discountValue}
              onChange={(e) =>
                handleInputChange("discountValue", e.target.value)
              }
              className="col-span-3"
              placeholder={
                formData.discountType === "percentage"
                  ? "Enter percentage"
                  : "Enter amount"
              }
              min="0"
              max={formData.discountType === "percentage" ? "100" : undefined}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="minOrderValue" className="text-right">
              Min Order Value
            </Label>
            <Input
              id="minOrderValue"
              type="number"
              value={formData.minOrderAmount}
              onChange={(e) =>
                handleInputChange("minOrderAmount", e.target.value)
              }
              className="col-span-3"
              placeholder="Enter minimum order amount"
              min="0"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="usageLimit" className="text-right">
              Per User Limit
            </Label>
            <Input
              id="usageLimit"
              type="number"
              value={formData.perUserLimit}
              onChange={(e) =>
                handleInputChange("perUserLimit", e.target.value)
              }
              className="col-span-3"
              placeholder="Enter per user limit"
              min="1"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="ValidFrom" className="text-right">
              Valid From
            </Label>
            <Input
              id="ValidFrom"
              type="datetime-local"
              value={formData.validFrom}
              onChange={(e) => handleInputChange("validFrom", e.target.value)}
              className="col-span-3"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="ValidUntil" className="text-right">
              Valid Until
            </Label>
            <Input
              id="ValidUntil"
              type="datetime-local"
              value={formData.validUntil}
              onChange={(e) => handleInputChange("validUntil", e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>

        <SheetFooter>
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save changes"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

// Delete Coupon Component
const DeleteCouponDialog = ({ coupon }: { coupon: Coupon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { deleteCoupon } = useApi();

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const response = await deleteCoupon(coupon._id);

      if (response.success) {
        toast({
          title: "Success",
          description: "Coupon deleted successfully",
        });
        setIsOpen(false);
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        throw new Error(response.message || "Failed to delete coupon");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete coupon",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground">
              <Trash2 className="size-5" />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Delete Coupon</p>
        </TooltipContent>
      </Tooltip>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            coupon &quot;{coupon.code}&quot; and remove it from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? "Deleting..." : "Continue"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const columns: ColumnDef<Coupon>[] = [
  {
    header: "Sr. No.",
    cell: ({ row }) => row.index + 1,
  },
  {
    header: "code",
    cell: ({ row }) => (
      <Typography className="uppercase">{row.original?.code}</Typography>
    ),
  },
  {
    header: "discount type",
    cell: ({ row }) => (
      <Typography className="uppercase">
        {row.original?.discountType}
      </Typography>
    ),
  },
  {
    header: "discount value",
    cell: ({ row }) => {
      const coupon = row.original;
      return coupon?.discountType === "percentage"
        ? `${coupon.discountValue}%`
        : `₹${coupon.discountValue}`;
    },
  },
  {
    header: "start date",
    cell: ({ row }) => format(new Date(row.original?.validFrom), "PPp"),
  },
  {
    header: "end date",
    cell: ({ row }) => format(new Date(row.original?.validUntil), "PPp"),
  },
  {
    header: "status",
    cell: ({ row }) => {
      const currentTime = new Date();
      const endTime = new Date(row.original?.validUntil);

      const status = currentTime > endTime ? "expired" : "active";

      return (
        <Badge
          variant={CouponBadgeVariants[status]}
          className="flex-shrink-0 text-xs capitalize"
        >
          {status}
        </Badge>
      );
    },
  },
  {
    header: "actions",
    cell: ({ row }) => {
      const coupon = row.original;

      return (
        <div className="flex items-center gap-1">
          {/* View Icon */}
          <CouponDetailsModal coupon={row.original} trigger />

          {/* Edit Icon */}
          <EditCouponSheet coupon={coupon} />

          {/* Delete Icon */}
          <DeleteCouponDialog coupon={coupon} />
        </div>
      );
    },
  },
];

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: "Sr. No.",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "code",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "discount type",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "discount value",
    cell: <Skeleton className="w-16 h-10" />,
  },
  {
    header: "start date",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "end date",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "status",
    cell: <Skeleton className="w-20 h-10" />,
  },
  {
    header: "actions",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
