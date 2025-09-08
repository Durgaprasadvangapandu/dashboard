import axiosInstance from "@/helpers/axiosInstance";

import { PaginationData, PaginationQueryProps } from "@/types/pagination";
import { Banner } from "@/types/banner";

export const fetchBanner = async ({
  page,
  perPage = 10,
}: PaginationQueryProps) => {
  await new Promise((resolve, reject) => setTimeout(resolve, 500));
  const { data } = await axiosInstance.get(
    `/banner?_page=${page}&_per_page=${perPage}`
  );
  return data as PaginationData<Banner>;
};
