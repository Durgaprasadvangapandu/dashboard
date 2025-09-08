"use client";

import { useEffect, useState } from "react";
import PageTitle from "@/components/shared/PageTitle";
import SalesOverview from "./SalesOverview";
import StatusOverview from "./StatusOverview";
import DashboardCharts from "./dashboard-charts";
import { useApi } from "@/context/ContextApi";
import { Skeleton } from "@/components/ui/skeleton";

interface SalesData {
  amount: number;
  count: number;
}

interface StatusData {
  total: number;
  pending: number;
  processing: number;
  delivered: number;
  cancelled?: number;
  returned?: number;
}

interface WeeklyData {
  labels: string[];
  sales: number[];
  orders: number[];
}

interface BestSeller {
  name: string;
  quantity: number;
  revenue: number;
}

interface TopSeller {
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface DashboardData {
  salesOverview: {
    today: SalesData;
    yesterday: SalesData;
    thisMonth: SalesData;
    lastMonth: SalesData;
    allTime: SalesData;
  };
  statusOverview: StatusData;
  weeklyData: WeeklyData;
  bestSellers: BestSeller[];
  topSellers?: TopSeller[];
  platformMetrics?: {
    totalUsers: number;
    totalSellers: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
  };
}

export default function Dashboard() {
  const { getDashboardStats } = useApi();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await getDashboardStats();
        if (response.success) {
          setDashboardData(response.data);
        } else {
          setError(response.message || "Failed to fetch dashboard data");
        }
      } catch (err) {
        setError(
          (err as Error).message || "An error occurred while fetching data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [getDashboardStats]);

  if (loading) {
    return (
      <section>
        <PageTitle>Dashboard Overview</PageTitle>
        <div className="space-y-8 mb-8">
          <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-80 rounded-lg" />
            <Skeleton className="h-80 rounded-lg" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <PageTitle>Dashboard Overview</PageTitle>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500 mb-4">Error: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <PageTitle>Dashboard Overview</PageTitle>
      <div className="space-y-8 mb-8">
        <SalesOverview data={dashboardData?.salesOverview} />
        <StatusOverview data={dashboardData?.statusOverview} />
        <DashboardCharts
          weeklyData={dashboardData?.weeklyData}
          bestSellers={dashboardData?.bestSellers}
          topSellers={dashboardData?.topSellers}
        />
      </div>
    </section>
  );
}
