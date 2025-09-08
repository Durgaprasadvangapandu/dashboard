"use client";

import { Pie } from "react-chartjs-2";
import { useTheme } from "next-themes";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Typography from "@/components/ui/typography";
import useGetMountStatus from "@/hooks/useGetMountStatus";

interface BestSeller {
  name: string;
  quantity: number;
  revenue: number;
}

interface BestSellersProps {
  data?: BestSeller[];
}

export default function BestSellers({ data }: BestSellersProps) {
  const mounted = useGetMountStatus();
  const { theme } = useTheme();

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <Card>
        <Typography variant="h3" className="mb-4">
          Best Selling Products
        </Typography>
        <CardContent className="pb-2">
          <div className="relative h-[18.625rem] flex items-center justify-center">
            <Typography className="text-muted-foreground">
              No data available
            </Typography>
          </div>
        </CardContent>
      </Card>
    );
  }

  const colors = [
    "rgb(34, 197, 94)",
    "rgb(59, 130, 246)",
    "rgb(249, 115, 22)",
    "rgb(99, 102, 241)",
    "rgb(236, 72, 153)",
    "rgb(14, 165, 233)",
    "rgb(168, 85, 247)",
    "rgb(34, 197, 94)",
    "rgb(245, 158, 11)",
    "rgb(239, 68, 68)",
  ];

  return (
    <Card>
      <Typography variant="h3" className="mb-4">
        Best Selling Products
      </Typography>

      <CardContent className="pb-2">
        <div className="relative h-[18.625rem]">
          {mounted ? (
            <Pie
              data={{
                labels: data.map((item) => item.name),
                datasets: [
                  {
                    label: "Quantity Sold",
                    data: data.map((item) => item.quantity),
                    backgroundColor: colors.slice(0, data.length),
                    borderColor:
                      theme === "light" ? "rgb(255,255,255)" : "rgb(23,23,23)",
                    borderWidth: 2,
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                plugins: {
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const item = data[context.dataIndex];
                        return [
                          `${context.label}`,
                          `Quantity: ${item.quantity}`,
                          `Revenue: ₹${new Intl.NumberFormat("en-IN").format(
                            item.revenue
                          )}`,
                        ];
                      },
                    },
                  },
                  legend: {
                    position: "bottom" as const,
                    labels: {
                      boxWidth: 12,
                      padding: 15,
                      font: {
                        size: 11,
                      },
                    },
                  },
                },
              }}
            />
          ) : (
            <Skeleton className="size-full" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
