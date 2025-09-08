"use client";

import { useState, useEffect, useCallback } from "react";
import PageTitle from "@/components/shared/PageTitle";
import TransactionFilters from "./transactionFilters";
import AllTransactions from "./transaction-table";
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
  walletId: {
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
  formattedAmount?: string;
}

interface TransactionResponse {
  success: boolean;
  message: string;
  data: {
    transactions: Transaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

interface FilterOptions {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

export default function AllTransactionsPage() {
  const { getAllTransactions } = useApi();
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    Transaction[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [filters, setFilters] = useState<FilterOptions>({
    page: 1,
    limit: 20,
  });

  const fetchTransactions = useCallback(
    async (filterOptions: FilterOptions) => {
      try {
        setIsLoading(true);
        const response: TransactionResponse = await getAllTransactions(
          filterOptions
        );

        if (response && response.success && response.data) {
          const { transactions, pagination: paginationData } = response.data;
          setAllTransactions(transactions);
          setFilteredTransactions(transactions);
          setPagination(paginationData);
        } else {
          console.error("Failed to fetch transactions:", response?.message);
          setAllTransactions([]);
          setFilteredTransactions([]);
        }
      } catch (error) {
        console.error("Error fetching transactions:", error);
        setAllTransactions([]);
        setFilteredTransactions([]);
      } finally {
        setIsLoading(false);
      }
    },
    [getAllTransactions]
  );

  // Handle filter changes
  const handleFilterChange = useCallback(
    (newFilters: FilterOptions) => {
      const updatedFilters = { ...filters, ...newFilters, page: 1 };
      setFilters(updatedFilters);
      fetchTransactions(updatedFilters);
    },
    [filters, fetchTransactions]
  );

  // Handle pagination
  const handlePageChange = useCallback(
    (newPage: number) => {
      const updatedFilters = { ...filters, page: newPage };
      setFilters(updatedFilters);
      fetchTransactions(updatedFilters);
    },
    [filters, fetchTransactions]
  );

  // Handle per page change
  const handlePerPageChange = useCallback(
    (newLimit: number) => {
      const updatedFilters = { ...filters, limit: newLimit, page: 1 };
      setFilters(updatedFilters);
      fetchTransactions(updatedFilters);
    },
    [filters, fetchTransactions]
  );

  // Refresh function that uses current filters
  const refreshData = useCallback(async () => {
    await fetchTransactions(filters);
  }, [fetchTransactions, filters]);

  // Initial load only
  useEffect(() => {
    const initialFilters = { page: 1, limit: 20 };
    setFilters(initialFilters);
    fetchTransactions(initialFilters);
  }, [fetchTransactions]); // Empty dependency array - only runs on mount

  return (
    <section>
      <PageTitle>All Transactions</PageTitle>

      {/* <TransactionFilters
        onFilterChange={handleFilterChange}
        currentFilters={filters}
        isLoading={isLoading}
        totalTransactions={pagination.total}
      /> */}

      <AllTransactions
        transactions={filteredTransactions}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onPerPageChange={handlePerPageChange}
        refreshData={refreshData}
      />
    </section>
  );
}
