"use client";

import * as React from "react";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

import DataTable from "@/components/shared/DataTable";
import { Banner } from "@/types/banner";
import { DataTableProps } from "@/types/data-table";

export default function BannerTable({
  data,
  columns,
  pagination,
}: DataTableProps<Banner>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return <DataTable table={table} pagination={pagination} />;
}
