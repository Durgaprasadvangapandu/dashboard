"use client";

import { useState } from "react";
import {
  PenSquare,
  Trash2,
  Eye,
  DollarSign,
  User,
  Calendar,
  FileText,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { SkeletonColumn } from "@/types/skeleton";
import { format } from "date-fns";
import { useApi } from "@/context/ContextApi";

interface Transaction {
  _id: string;
  transactionId: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  walletId?: {
    _id: string;
    contactId: string;
    fundAccountId: string;
    accountType: string;
  };
  type: "credit" | "debit" | "withdrawal" | "refund" | "fee" | "bonus";
  amount: number;
  netAmount: number;
  status: "pending" | "completed" | "failed" | "cancelled" | "processing";
  description: string;
  razorpayPayoutId?: string;
  razorpayPaymentId?: string;
  orderId?: string;
  platformFee: number;
  razorpayFee: number;
  gst: number;
  failureReason?: string;
  retryCount: number;
  referenceNumber?: string;
  adminNotes?: string;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const createColumns = (
  refreshData?: () => Promise<void>
): ColumnDef<Transaction>[] => [
  {
    header: "Sr. No.",
    cell: ({ row }) => row.index + 1,
  },
  {
    header: "Transaction ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-sm">
        {row.original.transactionId}
      </Typography>
    ),
  },
  {
    header: "User",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Typography className="font-medium">
          {row.original.user?.name}
        </Typography>
        <Typography className="text-xs text-gray-500">
          {row.original.user?.email}
        </Typography>
      </div>
    ),
  },
  {
    header: "Type",
    cell: ({ row }) => {
      const type = row.original.type;
      const colorMap = {
        credit: "bg-green-100 text-green-800",
        debit: "bg-red-100 text-red-800",
        withdrawal: "bg-orange-100 text-orange-800",
        refund: "bg-blue-100 text-blue-800",
        fee: "bg-gray-100 text-gray-800",
        bonus: "bg-purple-100 text-purple-800",
      };

      return (
        <Badge className={colorMap[type] || "bg-gray-100 text-gray-800"}>
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </Badge>
      );
    },
  },
  {
    header: "Amount",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Typography className="font-semibold">
          ₹{row.original.amount.toLocaleString("en-IN")}
        </Typography>
        {row.original.netAmount !== row.original.amount && (
          <Typography className="text-xs text-gray-500">
            Net: ₹{row.original.netAmount.toLocaleString("en-IN")}
          </Typography>
        )}
      </div>
    ),
  },
  {
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const colorMap = {
        completed: "bg-green-100 text-green-800",
        pending: "bg-yellow-100 text-yellow-800",
        processing: "bg-blue-100 text-blue-800",
        failed: "bg-red-100 text-red-800",
        cancelled: "bg-gray-100 text-gray-800",
      };

      return (
        <Badge className={colorMap[status] || "bg-gray-100 text-gray-800"}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      );
    },
  },
  {
    header: "Created At",
    cell: ({ row }) =>
      format(new Date(row.original.createdAt), "dd MMM yyyy, HH:mm"),
  },
  {
    header: "Description",
    cell: ({ row }) => (
      <Typography className="block max-w-40 truncate">
        {row.original.description}
      </Typography>
    ),
  },
  {
    header: "Actions",
    cell: ({ row }) => {
      return (
        <ActionCell transactionData={row.original} refreshTable={refreshData} />
      );
    },
  },
];

export const columns = createColumns();

// Separate component for the Actions cell
const ActionCell = ({
  transactionData,
  refreshTable,
}: {
  transactionData: Transaction;
  refreshTable?: () => Promise<void>;
}) => {
  const { updateTransaction, deleteTransaction } = useApi();
  const [formData, setFormData] = useState({
    status: transactionData.status,
    adminNotes: transactionData.adminNotes || "",
    failureReason: transactionData.failureReason || "",
  });
  const { toast } = useToast();

  const transactionStatuses = [
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "completed", label: "Completed" },
    { value: "failed", label: "Failed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const handleEdit = async () => {
    try {
      const response = await updateTransaction(transactionData._id, formData);

      if (response && response.success) {
        toast({
          title: "Success",
          description: "Transaction updated successfully",
          variant: "success",
        });
        if (refreshTable) await refreshTable();
      } else {
        toast({
          title: "Error",
          description: response?.message || "Failed to update transaction",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error updating transaction:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to update transaction",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      const response = await deleteTransaction(transactionData._id);

      if (response && response.success) {
        toast({
          title: "Success",
          description: "Transaction deleted successfully",
          variant: "success",
        });
        if (refreshTable) {
          await refreshTable();
        }
      } else {
        toast({
          title: "Error",
          description: response?.message || "Failed to delete transaction",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error deleting transaction:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to delete transaction",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: string
  ) => {
    setFormData({
      ...formData,
      [field]: e.target.value,
    });
  };

  const handleSelectChange = (field: string, value: string) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  return (
    <div className="flex items-center gap-1">
      {/* View Details Sheet */}
      <Sheet>
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-blue-600">
                <Eye className="size-4" />
              </Button>
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>View Details</p>
          </TooltipContent>
        </Tooltip>

        <SheetContent className="w-[50vw]">
          <SheetHeader>
            <SheetTitle>Transaction Details</SheetTitle>
            <SheetDescription>
              Complete information about transaction{" "}
              {transactionData.transactionId}
            </SheetDescription>
          </SheetHeader>

          <div className="grid gap-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-600">
                  Transaction ID
                </Label>
                <Typography className="font-mono">
                  {transactionData.transactionId}
                </Typography>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">
                  Reference Number
                </Label>
                <Typography>
                  {transactionData.referenceNumber || "N/A"}
                </Typography>
              </div>
            </div>

            {/* User Info */}
            <div className="border rounded p-4">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <User className="size-4" />
                User Information
              </Label>
              <div className="grid grid-cols-1 gap-2 mt-2">
                <Typography>
                  <strong>Name:</strong> {transactionData.user?.name}
                </Typography>
                <Typography>
                  <strong>Email:</strong> {transactionData.user?.email}
                </Typography>
                <Typography>
                  <strong>Phone:</strong> {transactionData?.user?.phone}
                </Typography>
              </div>
            </div>

            {/* Transaction Info */}
            <div className="border rounded p-4">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <DollarSign className="size-4" />
                Transaction Information
              </Label>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <Typography>
                    <strong>Type:</strong> {transactionData.type}
                  </Typography>
                  <Typography>
                    <strong>Status:</strong> {transactionData.status}
                  </Typography>
                </div>
                <div>
                  <Typography>
                    <strong>Amount:</strong> ₹
                    {transactionData.amount.toLocaleString("en-IN")}
                  </Typography>
                  <Typography>
                    <strong>Net Amount:</strong> ₹
                    {transactionData.netAmount.toLocaleString("en-IN")}
                  </Typography>
                </div>
              </div>
            </div>

            {/* Fees */}
            {(transactionData.platformFee > 0 ||
              transactionData.razorpayFee > 0 ||
              transactionData.gst > 0) && (
              <div className="border rounded p-4">
                <Label className="text-sm font-semibold text-gray-700">
                  Fees & Charges
                </Label>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <Typography>
                    <strong>Platform Fee:</strong> ₹
                    {transactionData.platformFee}
                  </Typography>
                  <Typography>
                    <strong>Razorpay Fee:</strong> ₹
                    {transactionData.razorpayFee}
                  </Typography>
                  <Typography>
                    <strong>GST:</strong> ₹{transactionData.gst}
                  </Typography>
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="border rounded p-4">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Calendar className="size-4" />
                Timeline
              </Label>
              <div className="grid grid-cols-1 gap-2 mt-2">
                <Typography>
                  <strong>Created:</strong>{" "}
                  {format(
                    new Date(transactionData.createdAt),
                    "dd MMM yyyy, HH:mm:ss"
                  )}
                </Typography>
                <Typography>
                  <strong>Updated:</strong>{" "}
                  {format(
                    new Date(transactionData.updatedAt),
                    "dd MMM yyyy, HH:mm:ss"
                  )}
                </Typography>
                {transactionData.processedAt && (
                  <Typography>
                    <strong>Processed:</strong>{" "}
                    {format(
                      new Date(transactionData.processedAt),
                      "dd MMM yyyy, HH:mm:ss"
                    )}
                  </Typography>
                )}
              </div>
            </div>

            {/* Description & Notes */}
            <div className="border rounded p-4">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <FileText className="size-4" />
                Description & Notes
              </Label>
              <div className="mt-2 space-y-2">
                <Typography>
                  <strong>Description:</strong> {transactionData.description}
                </Typography>
                {transactionData.adminNotes && (
                  <Typography>
                    <strong>Admin Notes:</strong> {transactionData.adminNotes}
                  </Typography>
                )}
                {transactionData.failureReason && (
                  <Typography className="text-red-600">
                    <strong>Failure Reason:</strong>{" "}
                    {transactionData.failureReason}
                  </Typography>
                )}
              </div>
            </div>

            {/* External References */}
            {(transactionData.razorpayPayoutId ||
              transactionData.razorpayPaymentId ||
              transactionData.orderId) && (
              <div className="border rounded p-4">
                <Label className="text-sm font-semibold text-gray-700">
                  External References
                </Label>
                <div className="grid grid-cols-1 gap-2 mt-2">
                  {transactionData.razorpayPayoutId && (
                    <Typography>
                      <strong>Razorpay Payout ID:</strong>{" "}
                      {transactionData.razorpayPayoutId}
                    </Typography>
                  )}
                  {transactionData.razorpayPaymentId && (
                    <Typography>
                      <strong>Razorpay Payment ID:</strong>{" "}
                      {transactionData.razorpayPaymentId}
                    </Typography>
                  )}
                  {transactionData.orderId && (
                    <Typography>
                      <strong>Order ID:</strong> {transactionData.orderId}
                    </Typography>
                  )}
                </div>
              </div>
            )}

            {/* Retry Information */}
            {transactionData.retryCount > 0 && (
              <div className="border rounded p-4 bg-yellow-50">
                <Label className="text-sm font-semibold text-yellow-800">
                  Retry Information
                </Label>
                <Typography className="mt-2">
                  <strong>Retry Count:</strong> {transactionData.retryCount}
                </Typography>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Edit Transaction Sheet */}
      <Sheet>
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-orange-600">
                <PenSquare className="size-4" />
              </Button>
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>Edit Transaction</p>
          </TooltipContent>
        </Tooltip>

        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Transaction</SheetTitle>
            <SheetDescription>
              Update transaction status and add admin notes for{" "}
              {transactionData.transactionId}
            </SheetDescription>
          </SheetHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleSelectChange("status", value)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {transactionStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="adminNotes" className="text-right">
                Admin Notes
              </Label>
              <Input
                id="adminNotes"
                value={formData.adminNotes}
                onChange={(e) => handleInputChange(e, "adminNotes")}
                className="col-span-3"
                placeholder="Add admin notes..."
              />
            </div>

            {formData.status === "failed" && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="failureReason" className="text-right">
                  Failure Reason
                </Label>
                <Input
                  id="failureReason"
                  value={formData.failureReason}
                  onChange={(e) => handleInputChange(e, "failureReason")}
                  className="col-span-3"
                  placeholder="Reason for failure..."
                />
              </div>
            )}

            {/* Display read-only transaction info */}
            <div className="border rounded p-3 bg-gray-50">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <strong>Transaction ID:</strong>{" "}
                  {transactionData.transactionId}
                </div>
                <div>
                  <strong>Amount:</strong> ₹
                  {transactionData.amount.toLocaleString("en-IN")}
                </div>
                <div>
                  <strong>Type:</strong> {transactionData.type}
                </div>
                <div>
                  <strong>User:</strong> {transactionData?.user?.name}
                </div>
              </div>
            </div>
          </div>

          <SheetFooter>
            <SheetClose asChild>
              <Button onClick={handleEdit}>Update Transaction</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Transaction Dialog */}
      <AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-red-600">
                <Trash2 className="size-4" />
              </Button>
            </AlertDialogTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete Transaction</p>
          </TooltipContent>
        </Tooltip>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              transaction <strong>{transactionData.transactionId}</strong> and
              remove its data from the database.
              <br />
              <br />
              <strong>Transaction Details:</strong>
              <br />• Amount: ₹{transactionData.amount.toLocaleString("en-IN")}
              <br />• Type: {transactionData.type}
              <br />• User: {transactionData?.user?.name}
              <br />• Status: {transactionData.status}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Transaction
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: "Sr. No.",
    cell: <Skeleton className="w-8 h-6" />,
  },
  {
    header: "Transaction ID",
    cell: <Skeleton className="w-32 h-6" />,
  },
  {
    header: "User",
    cell: (
      <div className="flex flex-col gap-1">
        <Skeleton className="w-24 h-4" />
        <Skeleton className="w-32 h-3" />
      </div>
    ),
  },
  {
    header: "Type",
    cell: <Skeleton className="w-20 h-6 rounded-full" />,
  },
  {
    header: "Amount",
    cell: (
      <div className="flex flex-col gap-1">
        <Skeleton className="w-20 h-4" />
        <Skeleton className="w-16 h-3" />
      </div>
    ),
  },
  {
    header: "Status",
    cell: <Skeleton className="w-20 h-6 rounded-full" />,
  },
  {
    header: "Created At",
    cell: <Skeleton className="w-24 h-6" />,
  },
  {
    header: "Description",
    cell: <Skeleton className="w-32 h-6" />,
  },
  {
    header: "Actions",
    cell: (
      <div className="flex gap-1">
        <Skeleton className="w-8 h-8" />
        <Skeleton className="w-8 h-8" />
        <Skeleton className="w-8 h-8" />
      </div>
    ),
  },
];
