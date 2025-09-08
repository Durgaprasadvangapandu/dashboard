"use client";

import { Loader2, ShieldAlert } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { capitalizeString } from "@/helpers/capitalise";
import { useState } from "react";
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
import Typography from "@/components/ui/typography";
import { useApi } from "@/context/ContextApi";
import { Category } from "@/types/category";

export default function ProductFilters({
  onFilterChange,
}: {
  onFilterChange: (filters: any) => void;
}) {
  const { getCategories } = useApi();
  const [category, setCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [order, setOrder] = useState<string>("desc");
  const [status, setStatus] = useState<string>("");
  const [isArchived, setIsArchived] = useState<boolean | string>("");
  const [productName, setproductName] = useState<string>("");

  const {
    data: categories = [],
    isLoading,
    isError,
  } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const data = await getCategories();
      return data.filter((category: Category) => category.tier === 0);
    },
  });

  const handleCategoryChange = (selectedCategory: string) => {
    setCategory(selectedCategory);
  };

  const handleproductNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setproductName(e.target.value);
  };

  const handleSortChange = (value: string) => {
    if (value === "low") {
      setSortBy("price");
      setOrder("asc");
    } else if (value === "high") {
      setSortBy("price");
      setOrder("desc");
    } else if (value === "date-added-asc") {
      setSortBy("createdAt");
      setOrder("asc");
    } else if (value === "date-added-desc") {
      setSortBy("createdAt");
      setOrder("desc");
    } else if (value === "active") {
      setStatus("listed");
      setIsArchived(false);
    } else if (value === "archived") {
      setStatus("listed");
      setIsArchived(true);
    } else if (value === "sold") {
      setStatus("sold");
      setIsArchived("");
    }
  };

  const applyFilters = (e: React.MouseEvent) => {
    e.preventDefault();  // Prevent form submission
    onFilterChange({
      productName,
      categories: category,
      sortBy,
      order,
      status,
      isArchived,
    });
  };

  const resetFilters = (e: React.MouseEvent) => {
    e.preventDefault();  // Prevent form submission
    setCategory("");
    setSortBy("createdAt");
    setOrder("desc");
    setStatus("");
    setIsArchived("");
    setproductName("");
    onFilterChange({
      productName: "",
      categories: "",
      sortBy: "createdAt",
      order: "desc",
      status: "",
      isArchived: "",
    });
  };

  return (
    <Card className="mb-5">
      <form className="flex flex-col md:flex-row gap-4 lg:gap-6">
        <Input
          type="productName"
          placeholder="Write product name..."
          className="h-12 md:basis-[30%]"
          value={productName}
          onChange={handleproductNameChange}
        />

        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger className="md:basis-1/5">
            <SelectValue placeholder="Category" />
          </SelectTrigger>

          <SelectContent>
            {isLoading ? (
              <div className="flex flex-col gap-2 items-center px-2 py-6">
                <Loader2 className="size-4 animate-spin" />
                <Typography>Loading...</Typography>
              </div>
            ) : isError ? (
              <div className="flex flex-col gap-2 items-center px-2 py-6 max-w-full">
                <ShieldAlert className="size-6" />
                <Typography>
                  Sorry, something went wrong while fetching categories
                </Typography>
              </div>
            ) : (
              categories.map((category) => (
                <SelectItem key={category.slug} value={category.slug}>
                  {capitalizeString(category.name)}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

        <Select onValueChange={handleSortChange}>
          <SelectTrigger className="md:basis-1/5">
            <SelectValue placeholder="Sort & Status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="low">Low to High</SelectItem>
            <SelectItem value="high">High to Low</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="date-added-asc">Date Added (Asc)</SelectItem>
            <SelectItem value="date-added-desc">Date Added (Desc)</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex flex-wrap sm:flex-nowrap gap-4 md:basis-[30%]">
          <Button size="lg" className="flex-grow" onClick={applyFilters}>
            Filter
          </Button>
          <Button size="lg" variant="secondary" className="flex-grow" onClick={resetFilters}>
            Reset
          </Button>
        </div>
      </form>
    </Card>
  );
}
