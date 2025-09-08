import {
  HiOutlineShoppingCart,
  HiOutlineRefresh,
  HiOutlineCheck,
  HiOutlineXCircle,
} from "react-icons/hi";
import { BsTruck } from "react-icons/bs";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import Typography from "@/components/ui/typography";

interface StatusData {
  total: number;
  pending: number;
  processing: number;
  delivered: number;
  cancelled?: number;
  returned?: number;
}

interface StatusOverviewProps {
  data?: StatusData;
}

export default function StatusOverview({ data }: StatusOverviewProps) {
  if (!data) return null;

  const cards = [
    {
      icon: <HiOutlineShoppingCart />,
      title: "Total Orders",
      value: data.total?.toString() || "0",
      className:
        "text-orange-600 dark:text-orange-100 bg-orange-100 dark:bg-orange-500",
    },
    {
      icon: <HiOutlineRefresh />,
      title: "Orders Pending",
      value: data.pending?.toString() || "0",
      className:
        "text-teal-600 dark:text-teal-100 bg-teal-100 dark:bg-teal-500",
    },
    {
      icon: <BsTruck />,
      title: "Orders Processing",
      value: data.processing?.toString() || "0",
      className:
        "text-blue-600 dark:text-blue-100 bg-blue-100 dark:bg-blue-500",
    },
    {
      icon: <HiOutlineCheck />,
      title: "Orders Delivered",
      value: data.delivered?.toString() || "0",
      className:
        "text-emerald-600 dark:text-emerald-100 bg-emerald-100 dark:bg-emerald-500",
    },
  ];

  // Add cancelled and returned if they exist in data
  if (data.cancelled && data.cancelled > 0) {
    cards.push({
      icon: <HiOutlineXCircle />,
      title: "Orders Cancelled",
      value: data.cancelled?.toString() || "0",
      className: "text-red-600 dark:text-red-100 bg-red-100 dark:bg-red-500",
    });
  }

  if (data.returned && data.returned > 0) {
    cards.push({
      icon: <HiOutlineRefresh />,
      title: "Orders Returned",
      value: data.returned?.toString() || "0",
      className:
        "text-purple-600 dark:text-purple-100 bg-purple-100 dark:bg-purple-500",
    });
  }

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardContent className="flex items-center gap-3 p-4">
            <div
              className={cn(
                "size-12 rounded-full grid place-items-center [&>svg]:size-5",
                card.className
              )}
            >
              {card.icon}
            </div>

            <div className="flex flex-col gap-y-1">
              <Typography className="text-sm text-muted-foreground">
                {card.title}
              </Typography>

              <Typography className="text-2xl font-semibold text-popover-foreground">
                {card.value}
              </Typography>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
