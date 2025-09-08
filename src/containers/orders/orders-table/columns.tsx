"use client";

import Link from "next/link";
import { Eye, Printer, ZoomIn } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatAmount } from "@/helpers/formatAmount";

import { ORDER_STATUSES } from "@/constants/orders";
import { OrderBadgeVariants } from "@/constants/badge";
import { Order, OrderStatus } from "@/types/order";
import { SkeletonColumn } from "@/types/skeleton";
import OrderDetailModal from "@/components/modals/orderDetails";

const changeStatus = (value: OrderStatus, orderId: string) => { };
const printInvoice = (orderId: string) => { };

export const columns: ColumnDef<Order>[] = [
  {
    header: "order id",
    cell: ({ row }) => (
      <span className="font-mono text-sm">{row.original._id.slice(-8)}</span>
    ),
  },
  {
    header: "order time",
    cell: ({ row }) =>
      `${format(new Date(row.original.createdAt), "PP")} ${format(
        new Date(row.original.createdAt),
        "p"
      )}`,
  },
  {
    header: "customer name",
    cell: ({ row }) => {
      const buyer =
        typeof row.original.buyer === "object" ? row.original.buyer : null;
      return (
        <span className="block max-w-52 truncate">{buyer?.name || "N/A"}</span>
      );
    },
  },
  {
    header: "seller name",
    cell: ({ row }) => {
      const seller =
        typeof row.original.seller === "object" ? row.original.seller : null;
      return (
        <span className="block max-w-52 truncate">{seller?.name || "N/A"}</span>
      );
    },
  },
  {
    header: "payment",
    cell: ({ row }) => (
      <Badge
        variant={
          row.original.paymentStatus === "completed" ? "default" : "secondary"
        }
        className="capitalize text-xs"
      >
        {row.original.paymentStatus}
      </Badge>
    ),
  },
  {
    header: "amount",
    cell: ({ row }) => formatAmount(row.original.totalAmount),
  },
  {
    header: "products",
    cell: ({ row }) => (
      <span className="text-sm">
        {row.original.products.length} item
        {row.original.products.length !== 1 ? "s" : ""}
      </span>
    ),
  },
  {
    header: "status",
    cell: ({ row }) => {
      const status = row.original.orderStatus;

      return (
        <Badge
          variant={OrderBadgeVariants[status] || "secondary"}
          className="flex-shrink-0 text-xs capitalize"
        >
          {status.replace(/_/g, " ")}
        </Badge>
      );
    },
  },
  {
    header: "delivery id",
    cell: ({ row }) => {
      const trackingId = row.original.deliveryService?.trackingId;
      return (
        <span className="text-sm font-mono">
          {trackingId ? trackingId : "N/A"}
        </span>
      );
    },
  },
  {
    header: "action",
    cell: ({ row }) => {
      const orderId = row.original._id;

      return (
        <Select
          onValueChange={(value: OrderStatus) => changeStatus(value, orderId)}
        >
          <SelectTrigger className="capitalize">
            <SelectValue
              placeholder={row.original.orderStatus.replace(/_/g, " ")}
            />
          </SelectTrigger>

          <SelectContent>
            {ORDER_STATUSES.map((badgeStatus) => (
              <SelectItem
                value={badgeStatus}
                key={badgeStatus}
                className="capitalize"
              >
                {badgeStatus.replace(/_/g, " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    },
  },
  {
    header: "Details",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <OrderDetailModal
                orderId={row.original._id}
                trigger={
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                }
              />
            </TooltipTrigger>
            <TooltipContent>
              <p>Order Details</p>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    },
  },
];

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: "order id",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "order time",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "customer name",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "seller name",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "payment",
    cell: <Skeleton className="w-20 h-6" />,
  },
  {
    header: "amount",
    cell: <Skeleton className="w-16 h-8" />,
  },
  {
    header: "products",
    cell: <Skeleton className="w-16 h-8" />,
  },
  {
    header: "status",
    cell: <Skeleton className="w-20 h-6" />,
  },
  {
    header: "delivery",
    cell: <Skeleton className="w-16 h-8" />,
  },
  {
    header: "action",
    cell: <Skeleton className="w-24 h-10" />,
  },
  {
    header: "details",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
