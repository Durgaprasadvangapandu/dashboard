"use client";

import { useState, ChangeEvent, FormEvent, useRef } from "react";
import { Plus } from "lucide-react";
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

interface BannerData {
  title: string;
  description: string;
  tags: string;
  relatedCategory: string;
  image?: File | null;
}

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

interface BannerFiltersProps {
  setFilteredImages: React.Dispatch<React.SetStateAction<Image[]>>;
  allImages: Image[];
  refreshData: () => Promise<void>;
}

export default function BannerFilters({
  setFilteredImages,
  allImages,
  refreshData,
}: BannerFiltersProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { toast } = useToast();
  const { getImagesByTags, addImage } = useApi();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchType, setSearchType] = useState<string>("title");
  const [bannerData, setBannerData] = useState<BannerData>({
    title: "",
    description: "",
    tags: "",
    relatedCategory: "",
    image: null,
  });

  // Handle search input change
  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Handle search type (Title or Tags) selection
  const handleSearchTypeChange = (value: string) => {
    setSearchType(value);
  };

  // Handle form input change
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setBannerData({ ...bannerData, [e.target.id]: e.target.value });
  };

  // Handle file input change
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setBannerData({ ...bannerData, image: e.target.files[0] });
    }
  };

  // Handle form submission
  // Modify your handleSubmit function:
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate form data
    if (!bannerData.title || !bannerData.tags) {
      toast({
        title: "Validation Error",
        description: "Title and tags are required",
        variant: "destructive",
      });
      return;
    }

    if (!bannerData.image) {
      toast({
        title: "Validation Error",
        description: "Please select an image",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("title", bannerData.title);
    formData.append("type", "banner");
    formData.append("description", bannerData.description);
    formData.append("tags", bannerData.tags);
    if (bannerData.image) {
      formData.append("image", bannerData.image);
    }

    try {
      const response = await addImage(formData);
      // console.log(response);
      if (response && response.message == "Image uploaded successfully") {
        toast({
          title: "Success",
          description: "Banner added successfully",
          variant: "success",
        });

        // Reset form data
        setBannerData({
          title: "",
          description: "",
          tags: "",
          relatedCategory: "",
          image: null,
        });

        // Refresh data
        if (refreshData) {
          await refreshData();
        }

        return true;
      } else {
        toast({
          title: "Error",
          description: response?.message || "Failed to add banner",
          variant: "destructive",
        });
        return false;
      }
    } catch (error: any) {
      console.error("Error adding banner:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          error.message ||
          "Failed to add banner",
        variant: "destructive",
      });
      return false;
    }
  };

  // Reset form fields
  const handleReset = () => {
    setBannerData({
      title: "",
      description: "",
      tags: "",
      relatedCategory: "",
      image: null,
    });
    setSearchQuery(""); // Clear search query
    setFilteredImages(allImages); // Clear filtered images
  };

  // Search functionality
  const handleSearch = async () => {
    if (searchQuery.trim().length > 2) {
      try {
        const results = await getImagesByTags(searchType, searchQuery);
        if (results && results.images) {
          setFilteredImages(results.images);
        } else {
          setFilteredImages([]);
        }
      } catch (error) {
        console.error("Error searching images:", error);
        setFilteredImages([]);
      }
    }
  };

  return (
    <Card className="mb-5">
      <form className="flex flex-col md:flex-row gap-4 lg:gap-6">
        {/* Search Type Dropdown */}
        <div className="w-32">
          <Select value={searchType} onValueChange={handleSearchTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="Search by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="tags">Tags</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Search Input */}
        <Input
          type="search"
          placeholder={`Search by ${searchType}`}
          className="h-12 md:basis-1/3"
          value={searchQuery}
          onChange={handleSearchChange}
        />

        {/* Search Button */}
        <Button
          type="button"
          size="lg"
          className="h-12 md:basis-1/3"
          onClick={handleSearch}
        >
          Search
        </Button>

        <Sheet>
          <SheetTrigger asChild>
            <Button size="lg" className="h-12 md:basis-1/3">
              <Plus className="mr-2 size-4" /> Add banner
            </Button>
          </SheetTrigger>

          <SheetContent>
            <SheetHeader>
              <SheetTitle>Add New Banner</SheetTitle>
              <SheetDescription>
                Provide details for the new banner and click save.
              </SheetDescription>
            </SheetHeader>

            <form className="grid gap-4 py-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input
                  id="title"
                  placeholder="Title"
                  className="col-span-3"
                  value={bannerData.title}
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
                  placeholder="Write something about the banner"
                  className="col-span-3"
                  value={bannerData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tags" className="text-right">
                  Tags
                </Label>
                <Input
                  id="tags"
                  placeholder="Tags"
                  className="col-span-3"
                  value={bannerData.tags}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="image" className="text-right">
                  Image
                </Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  className="col-span-3"
                  onChange={handleFileChange}
                />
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
                    Save changes
                  </Button>
                </SheetClose>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>

        {/* Reset Button */}
        <div className="flex flex-wrap sm:flex-nowrap gap-4">
          <Button
            type="button"
            size="lg"
            variant="secondary"
            className="flex-grow"
            onClick={handleReset}
          >
            Reset
          </Button>
        </div>
      </form>
    </Card>
  );
}
