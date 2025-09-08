"use client";

import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

import DataTable from "./TableBody";
import { User } from "@/types/customer";
import { DataTableProps } from "@/types/data-table";

export default function CustomersTable({
  data,
  columns,
  pagination,
}: DataTableProps<User>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return <DataTable table={table} pagination={pagination} />;
}
