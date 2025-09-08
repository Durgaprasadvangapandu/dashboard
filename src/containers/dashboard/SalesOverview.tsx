import { HiOutlineRefresh } from "react-icons/hi";
import { HiOutlineSquare3Stack3D, HiCalendarDays } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import Typography from "@/components/ui/typography";

interface SalesData {
  amount: number;
  count: number;
}

interface SalesOverviewData {
  today: SalesData;
  yesterday: SalesData;
  thisMonth: SalesData;
  lastMonth: SalesData;
  allTime: SalesData;
}

interface SalesOverviewProps {
  data?: SalesOverviewData;
}

export default function SalesOverview({ data }: SalesOverviewProps) {
  if (!data) return null;

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const cards = [
    {
      icon: <HiOutlineSquare3Stack3D />,
      title: "Today Orders",
      value: formatCurrency(data.today?.amount || 0),
      count: `${data.today?.count || 0} orders`,
      className: "bg-teal-600",
    },
    {
      icon: <HiOutlineSquare3Stack3D />,
      title: "Yesterday Orders",
      value: formatCurrency(data.yesterday?.amount || 0),
      count: `${data.yesterday?.count || 0} orders`,
      className: "bg-orange-400",
    },
    {
      icon: <HiOutlineRefresh />,
      title: "This Month",
      value: formatCurrency(data.thisMonth?.amount || 0),
      count: `${data.thisMonth?.count || 0} orders`,
      className: "bg-blue-500",
    },
    {
      icon: <HiCalendarDays />,
      title: "Last Month",
      value: formatCurrency(data.lastMonth?.amount || 0),
      count: `${data.lastMonth?.count || 0} orders`,
      className: "bg-cyan-600",
    },
    {
      icon: <HiCalendarDays />,
      title: "All-Time Sales",
      value: formatCurrency(data.allTime?.amount || 0),
      count: `${data.allTime?.count || 0} total orders`,
      className: "bg-emerald-600",
    },
  ];

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-2">
      {cards.map((card, index) => (
        <div
          key={`sales-overview-${index}`}
          className={cn(
            "p-6 rounded-lg flex flex-col items-center justify-center space-y-3 text-white text-center",
            card.className
          )}
        >
          <div className="[&>svg]:size-8">{card.icon}</div>
          <Typography className="text-base">{card.title}</Typography>
          <Typography className="text-2xl font-semibold">
            {card.value}
          </Typography>
          <Typography className="text-sm opacity-90">{card.count}</Typography>
        </div>
      ))}
    </div>
  );
}
