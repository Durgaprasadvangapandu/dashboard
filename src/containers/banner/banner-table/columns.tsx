"use client";

import { useState } from "react";
import Image from "next/image";
import { PenSquare, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Typography from "@/components/ui/typography";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Banner } from "@/types/banner";
import { SkeletonColumn } from "@/types/skeleton";
import { format } from "date-fns";
import { useApi } from "@/context/ContextApi";

export const createColumns = (
  refreshData?: () => Promise<void>
): ColumnDef<Banner>[] => [
  {
    header: "Sr. No.",
    cell: ({ row }) => row.index + 1,
  },
  {
    header: "title",
    cell: ({ row }) => (
      <Typography className="block max-w-52 truncate">
        {row.original.title}
      </Typography>
    ),
  },
  {
    header: "tags",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.tags?.map((tag, index) => (
          <Badge key={index} variant="secondary">
            {tag}
          </Badge>
        ))}
      </div>
    ),
  },
  {
    header: "Updated At",
    cell: ({ row }) => format(row.original.updatedAt, "PP"),
  },
  {
    header: "description",
    cell: ({ row }) => (
      <Typography className="block max-w-52 truncate">
        {row.original.description}
      </Typography>
    ),
  },
  {
    header: "image",
    cell: ({ row }) => (
      <div className="flex gap-2 items-center">
        <a href={row.original.url} target="_blank" rel="noopener noreferrer">
          <Image
            src={row.original.url}
            alt="Image"
            width={32}
            height={32}
            className="size-8 rounded-full cursor-pointer"
          />
        </a>
      </div>
    ),
  },
  {
    header: "actions",
    cell: ({ row }) => {
      return <ActionCell imageData={row.original} refreshTable={refreshData} />;
    },
  },
];

export const columns = createColumns();

// Separate component for the Actions cell
const ActionCell = ({
  imageData,
  refreshTable,
}: {
  imageData: Banner;
  refreshTable?: () => Promise<void>;
}) => {
  const { updateImage, deleteImage } = useApi();
  const [formData, setFormData] = useState({
    title: imageData.title,
    description: imageData.description,
    file: null as File | null,
    tags: imageData.tags.join(","),
  });
  const { toast } = useToast();

  const handleEdit = async () => {
    try {
      const formDataObj = new FormData();
      if (formData.file) {
        formDataObj.append("image", formData.file);
      }
      formDataObj.append("title", formData.title);
      formDataObj.append("type", "banner");
      formDataObj.append("description", formData.description);
      formDataObj.append("tags", formData.tags);
      const response = await updateImage(formDataObj);
      toast({
        title: response.message,
        description: "Image added",
        variant: "success",
      });
      if (refreshTable) await refreshTable();
    } catch (error) {
      console.error("Error updating image:", error);
      toast({
        title: "Error While Updating Image",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      const response = await deleteImage({title: imageData.title});
      toast({
        title: response.message,
        description: "Image Deleted",
        variant: "success",
      });
      if (refreshTable) {
        await refreshTable();
      }
    } catch (error) {
      console.error("Error deleting image:", error);
      toast({
        title: "Error While Adding Image",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: string
  ) => {
    setFormData({
      ...formData,
      [field]: field === "file" ? e.target.files?.[0] || null : e.target.value,
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Sheet>
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-foreground">
                <PenSquare className="size-5" />
              </Button>
            </SheetTrigger>
          </TooltipTrigger>

          <TooltipContent>
            <p>Edit Banner</p>
          </TooltipContent>
        </Tooltip>

        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Banner</SheetTitle>
            <SheetDescription>
              Make changes to your Banner here. Click save when you&apos;re
              done.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange(e, "title")}
                className="col-span-3"
                required
                disabled
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange(e, "description")}
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="file" className="text-right">
                Upload New Image
              </Label>
              <Input
                id="file"
                type="file"
                onChange={(e) => handleInputChange(e, "file")}
                className="col-span-3"
                required
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="tags" className="text-right">
                Tags
              </Label>
              <Input
                id="tags"
                value={formData.tags}
                onChange={(e) => handleInputChange(e, "tags")}
                className="col-span-3"
                placeholder="Enter tags separated by commas"
              />
            </div>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button onClick={handleEdit}>Save Changes</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-foreground">
                <Trash2 className="size-5" />
              </Button>
            </AlertDialogTrigger>
          </TooltipTrigger>

          <TooltipContent>
            <p>Delete Banner</p>
          </TooltipContent>
        </Tooltip>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              banner and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: "name",
    cell: (
      <div className="flex gap-2 items-center">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="w-28 h-8" />
      </div>
    ),
  },
  {
    header: "email",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "phone",
    cell: <Skeleton className="w-20 h-10" />,
  },
  {
    header: "joining date",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "role",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "status",
    cell: <Skeleton className="w-24 h-8" />,
  },
  {
    header: "published",
    cell: <Skeleton className="w-16 h-10" />,
  },
  {
    header: "actions",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
