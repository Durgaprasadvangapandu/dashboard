"use client";

import { useState, ChangeEvent, FormEvent, useRef } from "react";
import { Plus, DollarSign } from "lucide-react";
import { useApi } from "@/context/ContextApi";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";

interface TransactionData {
  userId: string;
  type: string;
  amount: string;
  description: string;
  status: string;
}

interface Transaction {
  _id: string;
  transactionId: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  type: "credit" | "debit" | "withdrawal" | "refund" | "fee" | "bonus";
  amount: number;
  netAmount: number;
  status: "pending" | "completed" | "failed" | "cancelled" | "processing";
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface FilterOptions {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

interface TransactionFiltersProps {
  onFilterChange: (filters: FilterOptions) => void;
  currentFilters: FilterOptions;
  isLoading: boolean;
  totalTransactions: number;
}

export default function TransactionFilters({
  onFilterChange,
  currentFilters,
  isLoading,
  totalTransactions,
}: TransactionFiltersProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { toast } = useToast();
  const { createTransaction, searchTransactions } = useApi();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchType, setSearchType] = useState<string>("transactionId");
  const [localFilters, setLocalFilters] = useState<FilterOptions>(currentFilters);
  const [transactionData, setTransactionData] = useState<TransactionData>({
    userId: "",
    type: "",
    amount: "",
    description: "",
    status: "pending",
  });

  const transactionTypes = [
    { value: "", label: "All Types" },
    { value: "credit", label: "Credit" },
    { value: "debit", label: "Debit" },
    { value: "withdrawal", label: "Withdrawal" },
    { value: "refund", label: "Refund" },
    { value: "fee", label: "Fee" },
    { value: "bonus", label: "Bonus" },
  ];

  const transactionStatuses = [
    { value: "", label: "All Statuses" },
    { value: "pending", label: "Pending" },
    { value: "completed", label: "Completed" },
    { value: "failed", label: "Failed" },
    { value: "cancelled", label: "Cancelled" },
    { value: "processing", label: "Processing" },
  ];

  const searchTypes = [
    { value: "transactionId", label: "Transaction ID" },
    { value: "userId", label: "User ID" },
    { value: "description", label: "Description" },
  ];

  // Handle search input change
  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Handle search type selection
  const handleSearchTypeChange = (value: string) => {
    setSearchType(value);
  };

  // Handle filter updates
  const handleFilterUpdate = (key: keyof FilterOptions, value: any) => {
    const updatedFilters = { ...localFilters, [key]: value };
    setLocalFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  // Handle form input change for creating transactions
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setTransactionData({ ...transactionData, [e.target.id]: e.target.value });
  };

  // Handle select change for transaction form
  const handleSelectChange = (field: keyof TransactionData, value: string) => {
    setTransactionData({ ...transactionData, [field]: value });
  };

  // Handle form submission for creating transaction
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate form data
    if (!transactionData.userId || !transactionData.type || !transactionData.amount || !transactionData.description) {
      toast({
        title: "Validation Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(Number(transactionData.amount)) || Number(transactionData.amount) <= 0) {
      toast({
        title: "Validation Error",
        description: "Amount must be a valid positive number",
        variant: "destructive",
      });
      return;
    }

    try {
      const payload = {
        userId: transactionData.userId,
        type: transactionData.type,
        amount: Number(transactionData.amount),
        description: transactionData.description,
        status: transactionData.status,
      };

      const response = await createTransaction(payload);
      
      if (response && response.success) {
        toast({
          title: "Success",
          description: "Transaction created successfully",
          variant: "success",
        });

        // Reset form data
        setTransactionData({
          userId: "",
          type: "",
          amount: "",
          description: "",
          status: "pending",
        });

        // Refresh data by triggering filter change
        onFilterChange(currentFilters);

        return true;
      } else {
        toast({
          title: "Error",
          description: response?.message || "Failed to create transaction",
          variant: "destructive",
        });
        return false;
      }
    } catch (error: any) {
      console.error("Error creating transaction:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Failed to create transaction",
        variant: "destructive",
      });
      return false;
    }
  };

  // Reset filters
  const clearFilters = () => {
    const clearedFilters = { page: 1, limit: currentFilters.limit || 20 };
    setLocalFilters(clearedFilters);
    setSearchQuery("");
    onFilterChange(clearedFilters);
  };

  // Search functionality
  const handleSearch = async () => {
    if (searchQuery.trim().length > 0) {
      try {
        const searchFilters = {
          ...currentFilters,
          [searchType]: searchQuery.trim(),
          page: 1
        };
        onFilterChange(searchFilters);
      } catch (error) {
        console.error("Error searching transactions:", error);
        toast({
          title: "Search Error",
          description: "Failed to search transactions",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Card className="mb-5 p-6">
      {/* Search and Filter Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Transaction Type Filter */}
        <div>
          <Label className="block text-sm font-medium text-gray-700 mb-2">
            Transaction Type
          </Label>
          <Select
            value={localFilters.type || ""}
            onValueChange={(value) => handleFilterUpdate("type", value)}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              {transactionTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status Filter */}
        <div>
          <Label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </Label>
          <Select
            value={localFilters.status || ""}
            onValueChange={(value) => handleFilterUpdate("status", value)}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {transactionStatuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Start Date Filter */}
        <div>
          <Label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </Label>
          <Input
            type="date"
            value={localFilters.startDate || ""}
            onChange={(e) => handleFilterUpdate("startDate", e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* End Date Filter */}
        <div>
          <Label className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </Label>
          <Input
            type="date"
            value={localFilters.endDate || ""}
            onChange={(e) => handleFilterUpdate("endDate", e.target.value)}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Search Section */}
      <div className="flex flex-col md:flex-row gap-4 lg:gap-6 mb-4">
        {/* Search Type Dropdown */}
        <div className="w-40">
          <Select value={searchType} onValueChange={handleSearchTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="Search by" />
            </SelectTrigger>
            <SelectContent>
              {searchTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Search Input */}
        <Input
          type="search"
          placeholder={`Search by ${searchTypes.find(t => t.value === searchType)?.label.toLowerCase()}`}
          className="h-12 md:flex-1"
          value={searchQuery}
          onChange={handleSearchChange}
        />

        {/* Search Button */}
        <Button
          type="button"
          size="lg"
          className="h-12"
          onClick={handleSearch}
          disabled={isLoading}
        >
          Search
        </Button>

        {/* Add Transaction Sheet */}
        <Sheet>
          <SheetTrigger asChild>
            <Button size="lg" className="h-12">
              <Plus className="mr-2 size-4" /> Add Transaction
            </Button>
          </SheetTrigger>

          <SheetContent>
            <SheetHeader>
              <SheetTitle>Create New Transaction</SheetTitle>
              <SheetDescription>
                Create a new transaction record. Fill in the details below.
              </SheetDescription>
            </SheetHeader>

            <form className="grid gap-4 py-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="userId" className="text-right">
                  User ID
                </Label>
                <Input
                  id="userId"
                  placeholder="Enter user ID"
                  className="col-span-3"
                  value={transactionData.userId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select
                  value={transactionData.type}
                  onValueChange={(value) => handleSelectChange("type", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select transaction type" />
                  </SelectTrigger>
                  <SelectContent>
                    {transactionTypes.slice(1).map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="amount" className="text-right">
                  Amount
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="col-span-3"
                  value={transactionData.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Input
                  id="description"
                  placeholder="Enter transaction description"
                  className="col-span-3"
                  value={transactionData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Status
                </Label>
                <Select
                  value={transactionData.status}
                  onValueChange={(value) => handleSelectChange("status", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {transactionStatuses.slice(1).map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <SheetFooter>
                <SheetClose asChild>
                  <Button
                    type="submit"
                    onClick={async (e) => {
                      e.preventDefault();
                      const success = await handleSubmit(
                        e as unknown as FormEvent<HTMLFormElement>
                      );
                      if (success) {
                        closeButtonRef.current?.click();
                      }
                    }}
                  >
                    Create Transaction
                  </Button>
                </SheetClose>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>

        {/* Reset Button */}
        <Button
          type="button"
          size="lg"
          variant="secondary"
          className="h-12"
          onClick={clearFilters}
          disabled={isLoading}
        >
          Reset
        </Button>
      </div>

      {/* Status Bar */}
      <div className="flex justify-between items-center text-sm text-gray-600">
        <div>
          {isLoading ? "Loading..." : `Showing ${totalTransactions} transactions`}
        </div>
        
        {(localFilters.type || localFilters.status || localFilters.startDate || localFilters.endDate || searchQuery) && (
          <div className="text-blue-600">
            Filters applied
          </div>
        )}
      </div>
    </Card>
  );
}