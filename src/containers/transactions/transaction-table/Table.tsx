"use client";

import * as React from "react";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

import DataTable from "@/components/shared/DataTable";
import { DataTableProps } from "@/types/data-table";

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

interface TransactionTableProps
  extends Omit<DataTableProps<Transaction>, "table"> {
  onPageChange?: (page: number) => void;
  onPerPageChange?: (limit: number) => void;
}

export default function TransactionTable({
  data,
  columns,
  pagination,
  onPageChange,
  onPerPageChange,
}: TransactionTableProps) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <DataTable
      table={table}
      pagination={pagination}
      // onPageChange={onPageChange}
      // onPerPageChange={onPerPageChange}
    />
  );
}
