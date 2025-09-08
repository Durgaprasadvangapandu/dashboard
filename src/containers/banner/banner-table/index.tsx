"use client";

import { useSearchParams } from "next/navigation";
import BannerTable from "./Table";
import { createColumns, skeletonColumns } from "./columns";
import TableSkeleton from "@/components/shared/TableSkeleton";

interface Image {
  success: boolean;
  _id: string;
  title: string;
  description: string;
  tags: string[];
  url: string;
  updatedAt: string;
  message: string;
}

type Props = {
  perPage?: number;
  filteredImages: Image[];
  isLoading: boolean;
  refreshData?: () => Promise<void>;
};

export default function AllBanner({
  perPage = 10,
  filteredImages,
  isLoading,
  refreshData,
}: Props) {
  const searchParams = useSearchParams();
  const bannerPage = searchParams.get("page");

  let page = Math.trunc(Number(bannerPage)) || 1;
  const totalPages = Math.ceil(filteredImages.length / perPage);

  // Ensure page is within bounds
  if (page > totalPages) page = totalPages;
  if (page < 1) page = 1;

  // Paginate the filtered images
  const paginatedBanners = filteredImages.slice(
    (page - 1) * perPage,
    page * perPage
  );

  if (isLoading) {
    return <TableSkeleton perPage={perPage} columns={skeletonColumns} />;
  }

  const pagination = {
    current: page,
    perPage,
    pages: totalPages,
    items: filteredImages.length,
    first: totalPages > 0 ? 1 : 0,
    last: totalPages > 0 ? totalPages : 0,
    next: page < totalPages ? page + 1 : 0,
    prev: page > 1 ? page - 1 : 0,
  };

  const tableColumns = createColumns(refreshData);

  return <BannerTable columns={tableColumns} data={paginatedBanners} pagination={pagination} />;
}
