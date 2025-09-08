import Link from "next/link";
import { ExternalLink, PenSquare, Trash2, Mail } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { capitalizeString } from "@/helpers/capitalise";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import Typography from "@/components/ui/typography";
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

import { User } from "@/types/customer";
import { SkeletonColumn } from "@/types/skeleton";
import { Badge } from "@/components/ui/badge";
import { useApi } from "@/context/ContextApi";
import { useState } from "react";
import {
  FaInstagram,
  FaFacebook,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

interface RowProps {
  row: { original: User };
}

const ActionsCell: React.FC<RowProps> = ({ row }) => {
  const { makeSeller, makeAdmin } = useApi();
  const user = row.original;
  const [role, setRole] = useState("seller");

  const handleUpdate = () => {
    if (role === "seller") {
      makeSeller(user._id);
    } else {
      makeAdmin(user._id);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <Button size="icon" asChild variant="ghost" className="text-foreground">
        <Link
          target="blank"
          href={`${process.env.NEXT_PUBLIC_FRONT_END_URL}/user/${user._id}`}
        >
          <ExternalLink className="size-5" />
        </Link>
      </Button>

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
            <p>Promote User</p>
          </TooltipContent>
        </Tooltip>

        <SheetContent>
          <SheetHeader>
            <SheetTitle>Promote User</SheetTitle>
            <SheetDescription>
              Make changes to the role of user here. Click save when you&apos;re
              done.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={user.name}
                className="col-span-3"
                disabled
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="role" className="text-right">
                Role 
              </Label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="col-span-3 border rounded p-2"
              >
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button onClick={handleUpdate}>Save changes</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
};

// const providerIcons: Record<
//   "Email" | "Google" | "Apple" | "Facebook",
//   JSX.Element
// > = {
//   Email: <Mail className="w-5 h-5" />,
//   Google: <FcGoogle className="w-5 h-5" />,
//   Apple: <FaApple className="w-5 h-5" />,
//   Facebook: <FaFacebook className="w-5 h-5" />,
// };

export const columns: ColumnDef<User>[] = [
  {
    header: "Sr. No.",
    cell: ({ row }) => (
      <Typography className="capitalize block truncate">
        {row.index + 1} {/* Display serial number starting from 1 */}
      </Typography>
    ),
  },
  {
    header: "name",
    cell: ({ row }) => capitalizeString(row.original.name),
  },
  {
    header: "email",
    cell: ({ row }) => (
      <Typography className="block max-w-52 xl:max-w-60 truncate">
        {row.original.email}
      </Typography>
    ),
  },
  {
    header: "phone",
    cell: ({ row }) => row.original.phoneNumber,
  },
  {
    header: "role",
    cell: ({ row }) => (
      <Badge
        variant={
          row.original.role == "admin"
            ? "destructive"
            : row.original.role == "seller"
            ? "default"
            : "secondary"
        }
        className="flex-shrink-0 text-xs"
      >
        {row.original.role == "admin"
          ? "Admin"
          : row.original.role == "seller"
          ? "Seller"
          : "Buyer"}
      </Badge>
    ),
  },
  // {
  //   header: "Provider",
  //   cell: ({ row }) => {
  //     const provider = row.original.provider as keyof typeof providerIcons; // Type assertion
  //     return (
  //       <div className="flex justify-center items-center gap-2 max-w-52 xl:max-w-60 truncate">
  //         {providerIcons[provider] || null}
  //       </div>
  //     );
  //   },
  // },
  {
    header: "Socials",
    cell: ({ row }) => {
      const socialMedia = row.original.socialMedia;

      return (
        <div className="flex gap-2 items-center justify-center">
          {socialMedia.instagram && (
            <a
              href={socialMedia.instagram}
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram"
            >
              <FaInstagram className="text-pink-500 hover:scale-110 transition-transform" />
            </a>
          )}
          {socialMedia.linkedIn && (
            <a
              href={socialMedia.linkedIn}
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn"
            >
              <FaLinkedinIn className="text-blue-600 hover:scale-110 transition-transform" />
            </a>
          )}
          {socialMedia.facebook && (
            <a
              href={socialMedia.facebook}
              target="_blank"
              rel="noopener noreferrer"
              title="Facebook"
            >
              <FaFacebook className="text-blue-700 hover:scale-110 transition-transform" />
            </a>
          )}
          {socialMedia.twitter && (
            <a
              href={socialMedia.twitter}
              target="_blank"
              rel="noopener noreferrer"
              title="X"
            >
              <FaXTwitter className="hover:scale-110 transition-transform" />
            </a>
          )}
          {socialMedia.youtube && (
            <a
              href={socialMedia.youtube}
              target="_blank"
              rel="noopener noreferrer"
              title="YouTube"
            >
              <FaYoutube className="text-red-500 hover:scale-110 transition-transform" />
            </a>
          )}
        </div>
      );
    },
  },
  {
    header: "joining date",
    cell: ({ row }) => format(row.original.createdAt, "PP"),
  },
  {
    header: "Last Login Date",
    cell: ({ row }) => format(row.original.lastActive, "PP"),
  },
  {
    header: "Actions",
    cell: ActionsCell, // ✅ Use the component here
  },
];

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: "sr. no.",
    cell: <Skeleton className="w-10 h-8" />,
  },
  {
    header: "name",
    cell: <Skeleton className="w-24 h-8" />,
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
    header: "role",
    cell: <Skeleton className="w-20 h-10" />,
  },
  {
    header: "provider",
    cell: <Skeleton className="w-20 h-10" />,
  },
  {
    header: "joining date",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "last login date",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "actions",
    cell: <Skeleton className="w-24 h-8" />,
  },
];
