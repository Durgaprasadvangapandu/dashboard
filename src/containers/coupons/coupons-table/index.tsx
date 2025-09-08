"use client";

import { useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

import { columns, skeletonColumns } from "./columns";
import CouponsTable from "./Table";
import TableSkeleton from "@/components/shared/TableSkeleton";
import TableError from "@/components/shared/TableError";
import { useApi } from "@/context/ContextApi";

type Props = {
  perPage?: number;
  search?: string;
  isActive?: boolean;
  validFrom?: string;
  validUntil?: string;
};

export default function AllCoupons({
  perPage = 10,
  search,
  isActive,
  validFrom,
  validUntil,
}: Props) {
  const searchParams = useSearchParams();
  const couponsPage = searchParams.get("page");
  const page = Math.max(1, Math.trunc(Number(couponsPage)) || 1);
  const { getAllCoupons } = useApi();

  const {
    data: coupons,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "coupons",
      page,
      perPage,
      search,
      isActive,
      validFrom,
      validUntil,
    ],
    queryFn: () =>
      getAllCoupons({
        page,
        perPage,
        ...(search && { search }),
        ...(isActive !== undefined && { isActive }),
        ...(validFrom && { validFrom }),
        ...(validUntil && { validUntil }),
      }),
    placeholderData: keepPreviousData,
    select: (couponsData) => {
      const {
        data,
        pages,
        current,
        items,
        perPage: returnedPerPage,
        first,
        last,
        next,
        prev,
      } = couponsData;

      return {
        data: data || [],
        pagination: {
          items: items || 0,
          pages: pages || 1,
          current: current || 1,
          perPage: returnedPerPage || perPage,
          first: first || 1,
          last: last || 1,
          next: next,
          prev: prev,
        },
      };
    },
    retry: 3,
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return <TableSkeleton perPage={perPage} columns={skeletonColumns} />;
  }

  if (isError || !coupons) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Something went wrong while trying to fetch coupons.";

    return <TableError errorMessage={errorMessage} refetch={refetch} />;
  }

  return (
    <CouponsTable
      columns={columns}
      data={coupons.data}
      pagination={coupons.pagination}
    />
  );
}
