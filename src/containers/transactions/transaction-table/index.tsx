"use client";

import { useSearchParams } from "next/navigation";
import TransactionTable from "./Table";
import { createColumns, skeletonColumns } from "./columns";
import TableSkeleton from "@/components/shared/TableSkeleton";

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

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

type Props = {
  transactions: Transaction[];
  isLoading: boolean;
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  onPerPageChange: (limit: number) => void;
  refreshData: () => Promise<void>;
};

export default function AllTransactions({
  transactions,
  isLoading,
  pagination,
  onPageChange,
  onPerPageChange,
  refreshData,
}: Props) {
  const searchParams = useSearchParams();
  const currentPage = searchParams.get("page");

  // Use pagination data from API instead of calculating locally
  let page = pagination.page;
  const totalPages = pagination.pages;
  const perPage = pagination.limit;

  if (isLoading) {
    return <TableSkeleton perPage={perPage} columns={skeletonColumns} />;
  }

  // Build pagination object for the table component
  const paginationProps = {
    current: page,
    perPage,
    pages: totalPages,
    items: pagination.total,
    first: totalPages > 0 ? 1 : 0,
    last: totalPages > 0 ? totalPages : 0,
    next: pagination.hasNext ? page + 1 : 0,
    prev: pagination.hasPrev ? page - 1 : 0,
  };

  const tableColumns = createColumns(refreshData);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Total Transactions
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {pagination.total.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Page</p>
              <p className="text-2xl font-bold text-gray-900">
                {page} of {totalPages}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2h4a1 1 0 110 2h-1v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6H3a1 1 0 110-2h4z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Showing Results
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {transactions.length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <svg
                className="w-6 h-6 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Per Page</p>
              <p className="text-2xl font-bold text-gray-900">{perPage}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      {!isLoading && transactions.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-sm border text-center">
          <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No transactions found
          </h3>
          <p className="text-gray-500 mb-4">
            There are no transactions matching your current filters. Try
            adjusting your search criteria or clearing the filters.
          </p>
          <button
            onClick={() => refreshData()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Refresh Data
          </button>
        </div>
      ) : (
        <TransactionTable
          columns={tableColumns}
          data={transactions}
          pagination={paginationProps}
          onPageChange={onPageChange}
          onPerPageChange={onPerPageChange}
        />
      )}
    </div>
  );
}
