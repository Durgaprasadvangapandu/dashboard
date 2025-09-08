"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Coupon } from "@/types/coupon";
import AddCouponModal from "@/components/modals/createCoupon";

interface CouponFiltersProps {
  search: string;
  isActive?: boolean;
  validFrom: string;
  validUntil: string;
  perPage: number;
  onFiltersChange: (filters: Record<string, any>) => void;
  onReset: () => void;
}

export default function CouponFilters({
  search,
  isActive,
  validFrom,
  validUntil,
  perPage,
  onFiltersChange,
  onReset,
}: CouponFiltersProps) {
  // Local state for form inputs before applying filters
  const [localSearch, setLocalSearch] = useState(search);
  const [localIsActive, setLocalIsActive] = useState<string>(
    isActive === undefined ? "all" : isActive.toString()
  );
  const [localValidFrom, setLocalValidFrom] = useState(validFrom);
  const [localValidUntil, setLocalValidUntil] = useState(validUntil);
  const [localPerPage, setLocalPerPage] = useState(perPage.toString());
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddCoupon = (coupon: Coupon) => {
    console.log("New coupon added:", coupon);
  };

  // Update local state when URL params change
  useEffect(() => {
    setLocalSearch(search);
    setLocalIsActive(isActive === undefined ? "all" : isActive.toString());
    setLocalValidFrom(validFrom);
    setLocalValidUntil(validUntil);
    setLocalPerPage(perPage.toString());
  }, [search, isActive, validFrom, validUntil, perPage]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();

    const filters: Record<string, any> = {};

    if (localSearch.trim()) {
      filters.search = localSearch.trim();
    }

    if (localIsActive !== "all") {
      filters.isActive = localIsActive === "true";
    }

    if (localValidFrom) {
      filters.validFrom = localValidFrom;
    }

    if (localValidUntil) {
      filters.validUntil = localValidUntil;
    }

    if (localPerPage !== "10") {
      filters.perPage = parseInt(localPerPage);
    }

    onFiltersChange(filters);
  };

  const handleReset = () => {
    setLocalSearch("");
    setLocalIsActive("all");
    setLocalValidFrom("");
    setLocalValidUntil("");
    setLocalPerPage("10");
    onReset();
  };

  const hasActiveFilters =
    search ||
    isActive !== undefined ||
    validFrom ||
    validUntil ||
    perPage !== 10;

  return (
    <Card className="p-6 mb-5">
      <form onSubmit={handleFilter} className="space-y-4">
        {/* Search and Status Row */}
        {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search Coupons</Label>
            <Input
              id="search"
              type="search"
              placeholder="Search by coupon code or name"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={localIsActive} onValueChange={setLocalIsActive}>
              <SelectTrigger id="status" className="h-12">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div> */}

        {/* Date Range Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search Coupons</Label>
            <Input
              id="search"
              type="search"
              placeholder="Search by coupon code or name"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={localIsActive} onValueChange={setLocalIsActive}>
              <SelectTrigger id="status" className="h-12">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="validFrom">Valid From</Label>
            <Input
              id="validFrom"
              type="date"
              value={localValidFrom}
              onChange={(e) => setLocalValidFrom(e.target.value)}
              className="h-12 w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="validUntil">Valid Until</Label>
            <Input
              id="validUntil"
              type="date"
              value={localValidUntil}
              onChange={(e) => setLocalValidUntil(e.target.value)}
              className="h-12"
            />
          </div>
        </div>

        {/* Per Page and Actions Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-2">
            <Label htmlFor="perPage">Items per page</Label>
            <Select value={localPerPage} onValueChange={setLocalPerPage}>
              <SelectTrigger id="perPage" className="h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid md:flex gap-3 grid-col-3 md:col-span-2">
            <Button type="submit" size="lg" className="flex-1 h-12">
              Apply Filters
            </Button>
            <Button
              type="button"
              size="lg"
              variant="secondary"
              className="flex-1 h-12"
              onClick={handleReset}
              disabled={!hasActiveFilters}
            >
              Reset Filters
            </Button>
            <Button
              onClick={() => setIsModalOpen(true)}
              type="button"
              size="lg"
              className="flex-1 h-12"
            >
              + Add Coupon
            </Button>
          </div>
        </div>

        {/* Active Filters Indicator */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Active filters:</span>
            {search && (
              <span className="px-2 py-1 bg-primary/10 rounded">
                Search: {search}
              </span>
            )}
            {isActive !== undefined && (
              <span className="px-2 py-1 bg-primary/10 rounded">
                Status: {isActive ? "Active" : "Inactive"}
              </span>
            )}
            {validFrom && (
              <span className="px-2 py-1 bg-primary/10 rounded">
                From: {validFrom}
              </span>
            )}
            {validUntil && (
              <span className="px-2 py-1 bg-primary/10 rounded">
                Until: {validUntil}
              </span>
            )}
            {perPage !== 10 && (
              <span className="px-2 py-1 bg-primary/10 rounded">
                Per page: {perPage}
              </span>
            )}
          </div>
        )}
      </form>
      <AddCouponModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </Card>
  );
}
