"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import WeeklySales from "./WeeklySales";
import BestSellers from "./BestSellers";
import TopSellers from "./TopSellers";

ChartJS.register(
  LinearScale,
  CategoryScale,
  PointElement,
  LineElement,
  ArcElement,
  Legend,
  Tooltip
);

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

interface DashboardChartsProps {
  weeklyData?: WeeklyData;
  bestSellers?: BestSeller[];
  topSellers?: TopSeller[];
}

export default function DashboardCharts({
  weeklyData,
  bestSellers,
  topSellers,
}: DashboardChartsProps) {
  ChartJS.defaults.font.family = "'Poppins', sans-serif";
  ChartJS.defaults.font.size = 12;
  ChartJS.defaults.font.weight = "normal";
  ChartJS.defaults.responsive = true;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WeeklySales data={weeklyData} />
        <BestSellers data={bestSellers} />
      </div>
      {topSellers && topSellers.length > 0 && <TopSellers data={topSellers} />}
    </div>
  );
}
