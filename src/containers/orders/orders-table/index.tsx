"use client";

import { useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

import { columns, skeletonColumns } from "./columns";
import OrdersTable from "./Table";
import TableSkeleton from "@/components/shared/TableSkeleton";
import TableError from "@/components/shared/TableError";
import { useApi } from "@/context/ContextApi";

type Filters = {
  search?: string;
  status?: string;
  paymentStatus?: string;
  startDate?: string;
  endDate?: string;
  limit?: string;
};

type Props = {
  perPage?: number;
  filters?: Filters;
};

export default function RecentOrders({ perPage = 10, filters }: Props) {
  const searchParams = useSearchParams();
  const { getAllOrders } = useApi();

  // Use filters prop if provided, otherwise fall back to URL parameters
  const page = Math.trunc(Number(searchParams.get("page"))) || 1;
  const search = filters?.search || searchParams.get("search") || "";
  const status = filters?.status || searchParams.get("status") || "";
  const paymentStatus = filters?.paymentStatus || searchParams.get("paymentStatus") || "";
  const startDate = filters?.startDate || searchParams.get("startDate") || "";
  const endDate = filters?.endDate || searchParams.get("endDate") || "";
  const limit = filters?.limit || searchParams.get("limit") || "";

  // Build query parameters object
  const queryParams = {
    page,
    limit: perPage,
    ...(search && { search }),
    ...(status && { status }),
    ...(paymentStatus && { paymentStatus }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
    ...(limit && { dateRange: limit }), // Assuming the API expects dateRange instead of limit
  };

  const {
    data: orders,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["orders", page, perPage, search, status, paymentStatus, startDate, endDate, limit],
    queryFn: async () => {
      const response = await getAllOrders(queryParams);

      if (!response.success) {
        throw new Error(response.error || "Failed to fetch orders");
      }

      return response.data;
    },
    placeholderData: keepPreviousData,
    select: (ordersData) => {
      const { orders, pagination } = ordersData;
      const currentPage = pagination.currentPage;
      const totalPages = pagination.totalPages;
      const totalOrders = pagination.totalOrders;

      return {
        data: orders,
        pagination: {
          current: currentPage,
          pages: totalPages,
          total: totalOrders,
          perPage,
          items: orders.length,
          first: 1,
          last: totalPages,
          next: currentPage < totalPages ? currentPage + 1 : null,
          prev: currentPage > 1 ? currentPage - 1 : null,
        },
      };
    },
  });

  if (isLoading)
    return <TableSkeleton perPage={perPage} columns={skeletonColumns} />;

  if (isError || !orders)
    return (
      <TableError
        errorMessage="Something went wrong while trying to fetch orders."
        refetch={refetch}
      />
    );

  return (
    <OrdersTable
      columns={columns}
      data={orders.data}
      pagination={orders.pagination}
    />
  );
}