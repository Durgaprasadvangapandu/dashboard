"use client";

import { RefetchOptions, QueryObserverResult } from "@tanstack/react-query";
import { columns, skeletonColumns } from "./columns";
import ProductsTable from "./Table";
import TableSkeleton from "@/components/shared/TableSkeleton";
import TableError from "@/components/shared/TableError";

type Props = {
  perPage?: number;
  isLoading: boolean;
  isError: boolean;
  products: any;
  refetch: (
    options?: RefetchOptions
  ) => Promise<QueryObserverResult<unknown, Error>>;
};

export default function AllProducts({
  perPage = 10,
  isError,
  isLoading,
  products,
  refetch,
}: Props) {
  if (isLoading)
    return <TableSkeleton perPage={perPage} columns={skeletonColumns} />;

  if (isError || !products)
    return (
      <TableError
        errorMessage="Something went wrong while trying to fetch products."
        refetch={refetch}
      />
    );

  return (
    <ProductsTable
      columns={columns}
      data={products.data}
      pagination={products.pagination}
    />
  );
}
