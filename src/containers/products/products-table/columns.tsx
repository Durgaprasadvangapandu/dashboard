"use client";

import Link from "next/link";
import Image from "next/image";
import { PenSquare, Trash2, ExternalLink } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Typography from "@/components/ui/typography";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
import { formatAmount } from "@/helpers/formatAmount";
import { capitalizeString } from "@/helpers/capitalise";
import { Product } from "@/types/product";
import { SkeletonColumn } from "@/types/skeleton";
import { useApi } from "@/context/ContextApi";

interface RowProps {
  row: { original: Product };
}

// Convert ActionsCell into a properly typed TypeScript component
const ActionsCell: React.FC<RowProps> = ({ row }) => {
  const { updateProduct, deleteProduct } = useApi();
  const product = row.original;
  const [status, setStatus] = useState<string>("listed");
  const [reason, setReason] = useState<string>("");

  const handleUpdate = () => {
    const payload = status === "rejected" ? { status, reason } : { status };
    updateProduct(product._id, payload);
  };

  // const handleUpdate = () => {
  //   updateProduct(product._id, { isArchived: isArchived });
  // };

  const handleDelete = () => {
    deleteProduct(product._id);
  };

  return (
    <div className="flex items-center gap-1">
      <Sheet>
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-foreground">
                <PenSquare className="size-5" />
              </Button>
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>Edit Product</p>
          </TooltipContent>
        </Tooltip>

        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Product</SheetTitle>
            <SheetDescription>
              Archived the Product if the seller violates the company policies.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="id" className="text-right">
                Product Id
              </Label>
              <Input
                id="id"
                value={product._id}
                disabled
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={product.name}
                disabled
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Approval
              </Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="col-span-3 border rounded p-2"
              >
                <option value="listed">Yes</option>
                <option value="rejected">No</option>
              </select>
            </div>
          </div>
          {status === "rejected" && (
            <div className="grid gap-2 mb-5">
              <Label htmlFor="reason">Reason</Label>
              <textarea
                id="reason"
                placeholder="Enter reason for rejection"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="border rounded p-2 w-full h-28 resize-none text-base"
              />
            </div>
          )}
          <SheetFooter>
            <SheetClose asChild>
              <Button onClick={handleUpdate}>Save changes</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-foreground">
                <Trash2 className="size-5" />
              </Button>
            </AlertDialogTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete Product</p>
          </TooltipContent>
        </Tooltip>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              product.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const columns: ColumnDef<Product>[] = [
  {
    header: "Sr. No.",
    cell: ({ row }) => (
      <Typography className="capitalize block truncate">
        {row.index + 1} {/* Display serial number starting from 1 */}
      </Typography>
    ),
  },
  {
    header: "product name",
    cell: ({ row }) => (
      <div className="flex gap-2 items-center">
        <Image
          src={row.original.images[0]}
          alt={row.original.name}
          width={32}
          height={32}
          className="size-8 rounded-full"
          quality={10}
          loading="lazy"
        />

        <Typography className="capitalize block truncate">
          {row.original.name}
        </Typography>
      </div>
    ),
  },
  {
    header: "seller",
    cell: ({ row }) => (
      <Typography className="block max-w-52 truncate">
        {row.original.seller?.name
          ? capitalizeString(row.original.seller?.name)
          : "Unknown"}
      </Typography>
    ),
  },
  {
    header: "category",
    cell: ({ row }) => (
      <Typography className="block max-w-52 truncate">
        {capitalizeString(row.original.categories[0]?.name) || "Uncategorized"}
      </Typography>
    ),
  },
  {
    header: "brand",
    cell: ({ row }) => (
      <Typography className="block max-w-52 truncate">
        {row.original.brand?.name || "Unknown"}
      </Typography>
    ),
  },
  {
    header: "condition",
    cell: ({ row }) => (
      <Typography className="block max-w-52 truncate">
        {row.original.condition?.name || "Unknown"}
      </Typography>
    ),
  },
  {
    header: "price",
    cell: ({ row }) => {
      return formatAmount(row.original.price);
    },
  },
  {
    header: "status",
    cell: ({ row }) => {
      const isArchived = row.original.isArchived;
      const status = row.original.status;
      return (
        <Badge
          variant={
            status == "sold"
              ? "destructive"
              : status == "rejected"
              ? "warning"
              : status == "created"
              ? "processing"
              : isArchived
              ? "secondary"
              : "default"
          }
          className="flex-shrink-0 text-xs"
        >
          {status == "sold"
            ? "Sold"
            : status == "rejected"
            ? "Rejected"
            : status == "created"
            ? "Created"
            : isArchived
            ? "Archived"
            : "Listed"}
        </Badge>
      );
    },
  },
  {
    header: "Luxe",
    cell: ({ row }) => (
      <Badge variant={row.original.isLuxe ? "default" : "secondary"}>
        {row.original.isLuxe ? "Yes" : "No"}
      </Badge>
    ),
  },
  {
    header: "Wedding",
    cell: ({ row }) => (
      <Badge variant={row.original.isWedding ? "default" : "secondary"}>
        {row.original.isWedding ? "Yes" : "No"}
      </Badge>
    ),
  },
  {
    header: "view",
    cell: ({ row }) => (
      <Button size="icon" asChild variant="ghost" className="text-foreground">
        <Link
          target="blank"
          href={`${process.env.NEXT_PUBLIC_FRONT_END_URL}/shop/${row.original._id}`}
        >
          <ExternalLink className="size-5" />
        </Link>
      </Button>
    ),
  },
  {
    header: "Actions",
    cell: ActionsCell,
  },
];

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: <Checkbox disabled checked={false} />,
    cell: <Skeleton className="size-4 rounded-sm" />,
  },
  {
    header: "product name",
    cell: (
      <div className="flex gap-2 items-center">
        <Skeleton className="size-8 rounded-full" />

        <Skeleton className="w-28 h-8" />
      </div>
    ),
  },
  {
    header: "category",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "price",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "brand",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "condition",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "views",
    cell: <Skeleton className="w-16 h-8" />,
  },
  {
    header: "status",
    cell: <Skeleton className="w-24 h-8" />,
  },
  {
    header: "view",
    cell: <Skeleton className="w-8 h-8" />,
  },
  {
    header: "active",
    cell: <Skeleton className="w-16 h-10" />,
  },
  {
    header: "actions",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
