"use client";

import { useState } from "react";
import PageTitle from "@/components/shared/PageTitle";
import AllProducts from "./products-table";
import ProductActions from "./ProductActions";
import ProductFilters from "./ProductFilters";
import { useApi } from "@/context/ContextApi";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { saveAs } from "file-saver";

export default function Products() {
  const searchParams = useSearchParams();
  const productsPage = searchParams.get("page");
  const page = Math.trunc(Number(productsPage)) || 1;
  const perPage = 10;
  const [filters, setFilters] = useState({});
  const { getProducts, getProductsCsv } = useApi();
  const [csvLoading, setCsvLoading] = useState(false);

  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["products", page, perPage, filters],
    queryFn: () => getProducts({ page, limit: perPage, ...filters }),
    placeholderData: keepPreviousData,
    select: (productsData) => {
      const { products, totalPages, totalProducts, page } = productsData;

      return {
        data: products,
        pagination: {
          items: totalProducts,
          pages: totalPages,
          current: page < 1 ? 1 : Math.min(page, totalPages),
          perPage,
          first: 1,
          last: totalPages,
          next: page < totalPages ? page + 1 : null,
          prev: page > 1 ? page - 1 : null,
        },
      };
    },
  });

  const handleDownloadCsv = async () => {
    try {
      setCsvLoading(true);
      const blob = await getProductsCsv({ page, limit: perPage, ...filters });
      saveAs(blob, "products.csv");
    } catch (err) {
      alert("Failed to download CSV");
    } finally {
      setCsvLoading(false);
    }
  };

  return (
    <section>
      <PageTitle>Products</PageTitle>
      {/* <ProductActions onDownloadCsv={handleDownloadCsv} /> */}
      <ProductFilters onFilterChange={setFilters} />
      <AllProducts
        isError={isError}
        isLoading={isLoading}
        products={products}
        perPage={perPage}
        refetch={refetch}
      />
    </section>
  );
}
