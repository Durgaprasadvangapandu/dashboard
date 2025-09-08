"use client";

import { RefetchOptions, QueryObserverResult } from "@tanstack/react-query";
import { columns, skeletonColumns } from "./columns";
import CustomersTable from "./Table";
import TableSkeleton from "@/components/shared/TableSkeleton";
import TableError from "@/components/shared/TableError";

type Props = {
  perPage?: number;
  isLoading: boolean;
  isError: boolean;
  customers: any;
  refetch: (
    options?: RefetchOptions
  ) => Promise<QueryObserverResult<unknown, Error>>;
};

export default function AllCustomers({
  perPage = 10,
  isLoading,
  customers,
  isError,
  refetch,
}: Props) {
  if (isLoading)
    return <TableSkeleton perPage={perPage} columns={skeletonColumns} />;

  if (isError || !customers)
    return (
      <TableError
        errorMessage="Something went wrong while trying to fetch customers."
        refetch={refetch}
      />
    );

  if (customers.data == undefined)
    return <TableError errorMessage="No data available." refetch={refetch} />;

  return (
    <CustomersTable
      columns={columns}
      data={customers.data}
      pagination={customers.pagination}
    />
  );
}
