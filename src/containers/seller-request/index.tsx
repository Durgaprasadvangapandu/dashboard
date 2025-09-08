"use client";
import { useState } from "react";
import PageTitle from "@/components/shared/PageTitle";
import CustomerFilters from "./CustomerFilters";
import AllCustomers from "./customers-table";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useApi } from "@/context/ContextApi";

export default function Customers() {
  const searchParams = useSearchParams();
  const page = Math.trunc(Number(searchParams.get("page"))) || 1;
  const perPage = 10;
  const { getallUser } = useApi();
  const [name, setName] = useState("");

  const {
    data: customers,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["customers", page, name],
    queryFn: () => getallUser({ page, perPage, name, sellerRequest : true }),
    placeholderData: keepPreviousData,
    select: (customersData) => {
      const { data, page, totalUsers, pages } = customersData;
      return {
        data: data,
        pagination: {
          items: totalUsers,
          pages: pages,
          current: page < 1 ? 1 : Math.min(page, pages),
          perPage,
          first: 1,
          last: pages,
          next: page < pages ? page + 1 : null,
          prev: page > 1 ? page - 1 : null,
        },
      };
    },
  });

  return (
    <section>
      <PageTitle>Seller Request</PageTitle>
      <CustomerFilters setFilters={setName} />
      <AllCustomers
        isError={isError}
        isLoading={isLoading}
        customers={customers}
        perPage={perPage}
        refetch={refetch}
      />
    </section>
  );
}
