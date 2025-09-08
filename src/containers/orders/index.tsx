"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageTitle from "@/components/shared/PageTitle";
import AllOrders from "./orders-table";

import { DownloadCloud } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import DatePicker from "./DatePicker";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/constants/orders";

export default function Orders() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize state from URL params
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "",
    paymentStatus: searchParams.get("paymentStatus") || "",
    startDate: searchParams.get("startDate") || "",
    endDate: searchParams.get("endDate") || "",
    limit: searchParams.get("limit") || "",
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleDateChange = (
    key: "startDate" | "endDate",
    date: Date | undefined
  ) => {
    if (date) {
      setFilters((prev) => ({
        ...prev,
        [key]: date.toISOString().split("T")[0],
      }));
    } else {
      setFilters((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const applyFilters = () => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== "all") {
        params.set(key, value);
      }
    });

    // Reset to page 1 when applying new filters
    params.set("page", "1");

    router.push(`?${params.toString()}`);
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      status: "",
      paymentStatus: "",
      startDate: "",
      endDate: "",
      limit: "",
    });
    router.push("/orders");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  return (
    <section>
      <PageTitle>Orders</PageTitle>

      <Card className="mb-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4 lg:gap-6">
            <Input
              type="search"
              placeholder="Search by customer name"
              className="h-12 md:basis-1/5"
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
            />

            <Select
              value={filters.status}
              onValueChange={(value) => handleFilterChange("status", value)}
            >
              <SelectTrigger className="capitalize md:basis-1/5">
                <SelectValue placeholder="Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {ORDER_STATUSES.map((status) => (
                  <SelectItem
                    value={status}
                    key={status}
                    className="capitalize"
                  >
                    {status.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.limit}
              onValueChange={(value) => handleFilterChange("limit", value)}
            >
              <SelectTrigger className="md:basis-1/5">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="5">Last 5 days</SelectItem>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="14">Last 14 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.paymentStatus}
              onValueChange={(value) =>
                handleFilterChange("paymentStatus", value)
              }
            >
              <SelectTrigger className="capitalize md:basis-1/5">
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Payment Status</SelectItem>
                {PAYMENT_STATUSES.map((status) => (
                  <SelectItem
                    value={status}
                    key={status}
                    className="capitalize"
                  >
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button className="h-12 flex-shrink-0 md:basis-1/5">
              Download <DownloadCloud className="ml-2 size-4" />
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-end gap-4 lg:gap-6">
            <div className="md:basis-[35%]">
              <Label className="text-muted-foreground font-normal">
                Start date
              </Label>
              <DatePicker
                date={
                  filters.startDate ? new Date(filters.startDate) : undefined
                }
                onDateChange={(date: Date | undefined) =>
                  handleDateChange("startDate", date)
                }
              />
            </div>

            <div className="md:basis-[35%]">
              <Label className="text-muted-foreground font-normal">
                End date
              </Label>
              <DatePicker
                date={filters.endDate ? new Date(filters.endDate) : undefined}
                onDateChange={(date: Date | undefined) =>
                  handleDateChange("endDate", date)
                }
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-4 md:basis-[30%]">
              <Button type="submit" size="lg" className="h-12 flex-grow">
                Filter
              </Button>
              <Button
                type="button"
                size="lg"
                variant="secondary"
                className="h-12 flex-grow"
                onClick={resetFilters}
              >
                Reset
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <AllOrders
        perPage={20}
        filters={{
          search: searchParams.get("search") || "",
          status: searchParams.get("status") || "",
          paymentStatus: searchParams.get("paymentStatus") || "",
          startDate: searchParams.get("startDate") || "",
          endDate: searchParams.get("endDate") || "",
          limit: searchParams.get("limit") || "",
        }}
      />
    </section>
  );
}
