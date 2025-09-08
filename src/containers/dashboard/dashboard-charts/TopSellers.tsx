import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Typography from "@/components/ui/typography";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface TopSeller {
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface TopSellersProps {
  data?: TopSeller[];
}

export default function TopSellers({ data }: TopSellersProps) {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <Typography variant="h3">Top Performing Sellers</Typography>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((seller, index) => (
            <div
              key={seller.sellerId}
              className="flex items-center justify-between p-4 rounded-lg border"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-muted-foreground">
                    #{index + 1}
                  </span>
                  <Avatar>
                    <AvatarFallback>
                      {seller.sellerName?.charAt(0)?.toUpperCase() || "S"}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex gap-2 items-center">
                  <Typography className="font-medium">
                    {seller.sellerName || "Unknown Seller"}
                  </Typography>
                  <Typography className="text-sm text-muted-foreground">
                    {seller.sellerEmail}
                  </Typography>
                </div>
              </div>
              <div className="text-right flex gap-2 items-center">
                <Typography className="font-semibold text-lg">
                  {formatCurrency(seller.totalRevenue)}
                </Typography>
                <Typography className="text-sm text-muted-foreground">
                  {seller.totalOrders} orders • Avg:{" "}
                  {formatCurrency(seller.averageOrderValue)}
                </Typography>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
