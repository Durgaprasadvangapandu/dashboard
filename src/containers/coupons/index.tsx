"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";
import PageTitle from "@/components/shared/PageTitle";
import CouponFilters from "./CouponFilters";
import AllCoupons from "./coupons-table";

export default function Coupons() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const search = searchParams.get("search") || "";
  const isActive = searchParams.get("isActive")
    ? searchParams.get("isActive") === "true"
    : undefined;
  const validFrom = searchParams.get("validFrom") || "";
  const validUntil = searchParams.get("validUntil") || "";
  const perPage = parseInt(searchParams.get("perPage") || "10");

  const updateURL = useCallback(
    (newParams: Record<string, string | number | boolean | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(newParams).forEach(([key, value]) => {
        if (value === undefined || value === "" || value === null) {
          params.delete(key);
        } else {
          params.set(key, value.toString());
        }
      });

      // Reset to page 1 when filters change
      if (Object.keys(newParams).some((key) => key !== "page")) {
        params.delete("page");
      }

      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname]
  );

  const handleFiltersChange = useCallback(
    (newFilters: Record<string, any>) => {
      updateURL(newFilters);
    },
    [updateURL]
  );

  const handleResetFilters = useCallback(() => {
    router.push(pathname);
  }, [router, pathname]);

  return (
    <section className="space-y-6">
      <PageTitle>Coupons</PageTitle>

      <CouponFilters
        search={search}
        isActive={isActive}
        validFrom={validFrom}
        validUntil={validUntil}
        perPage={perPage}
        onFiltersChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      <AllCoupons
        search={search}
        isActive={isActive}
        validFrom={validFrom}
        validUntil={validUntil}
        perPage={perPage}
      />
    </section>
  );
}
