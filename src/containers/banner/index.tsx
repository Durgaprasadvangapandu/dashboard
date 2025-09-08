"use client";

import { useState, useEffect, useCallback } from "react";
import PageTitle from "@/components/shared/PageTitle";
import BannerFilters from "./BannerFilters";
import AllBanner from "./banner-table";
import { useApi } from "@/context/ContextApi";

// Define Image interface based on API response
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

export default function AllBanners() {
  const { getAllImages } = useApi(); // Add a function to get all images
  const [allImages, setAllImages] = useState<Image[]>([]);
  const [filteredImages, setFilteredImages] = useState<Image[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getAllImages();
      if (response && response.data) {
        setAllImages(response.data);
        setFilteredImages(response.data);
      }
    } catch (error) {
      console.error("Error refreshing images:", error);
    } finally {
      setIsLoading(false);
    }
  }, [getAllImages]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <section>
      <PageTitle>All Banners</PageTitle>

      <BannerFilters
        setFilteredImages={setFilteredImages}
        allImages={allImages}
        refreshData={refreshData}
      />
      <AllBanner
        perPage={10}
        filteredImages={filteredImages}
        isLoading={isLoading}
        refreshData = {refreshData}
      />
    </section>
  );
}
