"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  MapPin,
  Package,
  CreditCard,
  Truck,
  Clock,
  Star,
  MessageSquare,
  Shield,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
} from "lucide-react";
import { OrderDetails } from "@/types/order";
import { useApi } from "@/context/ContextApi";
import Image from "next/image";

interface OrderDetailModalProps {
  orderId: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const getStatusColor = (status: string) => {
  const statusColors: Record<string, string> = {
    created: "bg-blue-100 text-blue-800",
    confirmed: "bg-green-100 text-green-800",
    processing: "bg-yellow-100 text-yellow-800",
    ready_for_pickup: "bg-purple-100 text-purple-800",
    picked_up: "bg-indigo-100 text-indigo-800",
    in_transit: "bg-orange-100 text-orange-800",
    delivered: "bg-emerald-100 text-emerald-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    returned: "bg-gray-100 text-gray-800",
    pending: "bg-yellow-100 text-yellow-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-purple-100 text-purple-800",
  };
  return statusColors[status] || "bg-gray-100 text-gray-800";
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

export default function OrderDetailModal({
  orderId,
  trigger,
  open,
  onOpenChange,
}: OrderDetailModalProps) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(open || false);
  const { getOrderById } = useApi();

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;

    setLoading(true);
    setError(null);

    try {
      const orderData = await getOrderById(orderId);
      setOrder(orderData.data);
    } catch (err) {
      setError("Failed to fetch order details");
      console.error("Error fetching order:", err);
    } finally {
      setLoading(false);
    }
  }, [orderId, getOrderById]);

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrder();
    }
  }, [isOpen, orderId, fetchOrder]);

  const handleOpenChange = (newOpen: boolean) => {
    setIsOpen(newOpen);
    onOpenChange?.(newOpen);
  };

  const renderAddress = (address: any, title: string) => (
    <div className="space-y-2">
      <h4 className="font-medium text-sm text-muted-foreground">{title}</h4>
      <div className="text-sm">
        <p className="font-medium">{address.fullName}</p>
        <p>{address.addressLine1}</p>
        {address.addressLine2 && <p>{address.addressLine2}</p>}
        <p>
          {address.city}, {address.state} {address.postalCode}
        </p>
        <p>{address.country}</p>
        {address.phone && <p>Phone: {address.phone}</p>}
      </div>
    </div>
  );

  const renderUserInfo = (user: any, label: string) => (
    <div className="flex items-center space-x-3">
      <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
        <User className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm font-medium">{user.name}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="flex items-center space-x-2">
            <Package className="w-5 h-5" />
            <span>Order Details</span>
            {order && (
              <Badge variant="outline" className="ml-2">
                {order._id}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-80px)]">
          <div className="p-6">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                <span>Loading order details...</span>
              </div>
            )}

            {error && (
              <div className="flex items-center justify-center py-8 text-red-600">
                <AlertCircle className="w-6 h-6 mr-2" />
                <span>{error}</span>
              </div>
            )}

            {order && (
              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="payment">Payment</TabsTrigger>
                  <TabsTrigger value="delivery">Delivery</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  {/* Order Status */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Order Status</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge className={getStatusColor(order.orderStatus)}>
                          {order.orderStatus.replace(/_/g, " ").toUpperCase()}
                        </Badge>
                        <Badge className={getStatusColor(order.paymentStatus)}>
                          Payment: {order.paymentStatus.toUpperCase()}
                        </Badge>
                        <Badge className={getStatusColor(order.escrowStatus)}>
                          Escrow: {order.escrowStatus.toUpperCase()}
                        </Badge>
                        {order.requiresAuthentication && (
                          <Badge
                            className={getStatusColor(
                              order.authenticationStatus
                            )}
                          >
                            Auth: {order.authenticationStatus.toUpperCase()}
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">
                            Created:
                          </span>
                          <p className="font-medium">
                            {format(new Date(order.createdAt), "PPP p")}
                          </p>
                        </div>
                        {order.deliveredAt && (
                          <div>
                            <span className="text-muted-foreground">
                              Delivered:
                            </span>
                            <p className="font-medium">
                              {format(new Date(order.deliveredAt), "PPP p")}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Users */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <User className="w-5 h-5" />
                        <span>Participants</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {renderUserInfo(order.buyer, "Buyer")}
                      <Separator />
                      {renderUserInfo(order.seller, "Seller")}
                    </CardContent>
                  </Card>

                  {/* Addresses */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <MapPin className="w-5 h-5" />
                        <span>Addresses</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {renderAddress(order.shippingAddress, "Shipping Address")}
                      {order.billingAddress && (
                        <>
                          <Separator className="md:hidden" />
                          {renderAddress(
                            order.billingAddress,
                            "Billing Address"
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>

                  {/* Pricing Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <CreditCard className="w-5 h-5" />
                        <span>Pricing Summary</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Base Amount:</span>
                        <span>{formatCurrency(order.baseAmount)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Delivery Fee ({order.deliveryType}):</span>
                        <span>{formatCurrency(order.deliveryFee)}</span>
                      </div>
                      {order.convenienceFee > 0 && (
                        <div className="flex justify-between text-sm">
                          <span>Convenience Fee:</span>
                          <span>{formatCurrency(order.convenienceFee)}</span>
                        </div>
                      )}
                      {order.authenticationFee > 0 && (
                        <div className="flex justify-between text-sm">
                          <span>Authentication Fee:</span>
                          <span>{formatCurrency(order.authenticationFee)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span>Subtotal:</span>
                        <span>{formatCurrency(order.subtotal)}</span>
                      </div>
                      {order.discount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span>Discount:</span>
                          <span>-{formatCurrency(order.discount)}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex justify-between font-medium">
                        <span>Total Amount:</span>
                        <span>{formatCurrency(order.totalAmount)}</span>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="products" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Products ({order.products.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {order.products.map((product, index) => (
                        <div
                          key={index}
                          className="flex items-start space-x-4 p-4 border rounded-lg"
                        >
                          {product.image && (
                            <Image
                              src={product.image}
                              alt={product.name}
                              width={100}
                              height={100}
                              className="w-16 h-16 object-cover rounded"
                            />
                          )}
                          <div className="flex-1 space-y-2">
                            <h4 className="font-medium">{product.name}</h4>
                            {product.sku && (
                              <p className="text-sm text-muted-foreground">
                                SKU: {product.sku}
                              </p>
                            )}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                              <div>
                                <span className="text-muted-foreground">
                                  Price:
                                </span>
                                <p className="font-medium">
                                  {formatCurrency(product.price)}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  Quantity:
                                </span>
                                <p className="font-medium">
                                  {product.quantity}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  Weight:
                                </span>
                                <p className="font-medium">
                                  {product.weight}kg
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  Volume:
                                </span>
                                <p className="font-medium">{product.volume}L</p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              {formatCurrency(product.price * product.quantity)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="payment" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <CreditCard className="w-5 h-5" />
                        <span>Payment Information</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">
                            Payment Status:
                          </span>
                          <Badge
                            className={`ml-2 ${getStatusColor(
                              order.paymentStatus
                            )}`}
                          >
                            {order.paymentStatus.toUpperCase()}
                          </Badge>
                        </div>
                        {order.razorpayOrderId && (
                          <div>
                            <span className="text-muted-foreground">
                              Razorpay Order ID:
                            </span>
                            <p className="font-mono text-xs break-all">
                              {order.razorpayOrderId}
                            </p>
                          </div>
                        )}
                        {order.razorpayPaymentId && (
                          <div>
                            <span className="text-muted-foreground">
                              Razorpay Payment ID:
                            </span>
                            <p className="font-mono text-xs break-all">
                              {order.razorpayPaymentId}
                            </p>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">
                            Escrow Status:
                          </span>
                          <Badge
                            className={`ml-2 ${getStatusColor(
                              order.escrowStatus
                            )}`}
                          >
                            {order.escrowStatus.toUpperCase()}
                          </Badge>
                        </div>
                      </div>

                      {order.appliedCoupon && (
                        <div className="mt-4 p-3 bg-green-50 rounded-lg">
                          <h4 className="font-medium text-green-800 mb-2">
                            Applied Coupon
                          </h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-green-600">Code:</span>
                              <p className="font-medium">
                                {order.appliedCoupon.code}
                              </p>
                            </div>
                            <div>
                              <span className="text-green-600">Discount:</span>
                              <p className="font-medium">
                                {order.appliedCoupon.discountType ===
                                "percentage"
                                  ? `${order.appliedCoupon.discountValue}%`
                                  : formatCurrency(
                                      order.appliedCoupon.discountValue
                                    )}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="delivery" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Truck className="w-5 h-5" />
                        <span>Delivery Information</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">
                            Provider:
                          </span>
                          <p className="font-medium">
                            {order.deliveryService.provider}
                          </p>
                        </div>
                        {order.deliveryService.trackingId && (
                          <div>
                            <span className="text-muted-foreground">
                              Tracking ID:
                            </span>
                            <p className="font-mono text-xs">
                              {order.deliveryService.trackingId}
                            </p>
                          </div>
                        )}
                        {order.deliveryService.shipmentId && (
                          <div>
                            <span className="text-muted-foreground">
                              Shipment ID:
                            </span>
                            <p className="font-mono text-xs">
                              {order.deliveryService.shipmentId}
                            </p>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">
                            Delivery Attempts:
                          </span>
                          <p className="font-medium">
                            {order.deliveryService.deliveryAttempts}
                          </p>
                        </div>
                      </div>

                      {order.deliveryService.estimatedDelivery && (
                        <div>
                          <span className="text-muted-foreground">
                            Estimated Delivery:
                          </span>
                          <p className="font-medium">
                            {format(
                              new Date(order.deliveryService.estimatedDelivery),
                              "PPP p"
                            )}
                          </p>
                        </div>
                      )}

                      {order.deliveryService.ndrActions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium mb-2">NDR Actions</h4>
                          <div className="space-y-2">
                            {order.deliveryService.ndrActions.map(
                              (ndr, index) => (
                                <div
                                  key={index}
                                  className="p-3 bg-yellow-50 rounded-lg"
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <p className="font-medium">
                                        {ndr.action}
                                      </p>
                                      <p className="text-sm text-muted-foreground">
                                        {ndr.reason}
                                      </p>
                                      {ndr.remarks && (
                                        <p className="text-sm mt-1">
                                          {ndr.remarks}
                                        </p>
                                      )}
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                      {format(new Date(ndr.date), "MMM dd, p")}
                                    </span>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="timeline" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Clock className="w-5 h-5" />
                        <span>Order Timeline</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {order.logs.map((log, index) => (
                          <div
                            key={index}
                            className="flex items-start space-x-3"
                          >
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                            <div className="flex-1">
                              <p className="text-sm">{log.message}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(log.date), "PPP p")}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Ratings */}
                  {(order.buyerRating || order.sellerRating) && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Star className="w-5 h-5" />
                          <span>Ratings & Reviews</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {order.buyerRating && (
                          <div>
                            <h4 className="font-medium mb-2">Buyer Rating</h4>
                            <div className="flex items-center space-x-2 mb-2">
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < order.buyerRating!.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="font-medium">
                                {order.buyerRating.rating}/5
                              </span>
                            </div>
                            {order.buyerRating.review && (
                              <p className="text-sm text-muted-foreground">
                                &ldquo;{order.buyerRating.review}&ldquo;
                              </p>
                            )}
                          </div>
                        )}

                        {order.sellerRating && (
                          <div>
                            <h4 className="font-medium mb-2">Seller Rating</h4>
                            <div className="flex items-center space-x-2 mb-2">
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < order.sellerRating!.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="font-medium">
                                {order.sellerRating.rating}/5
                              </span>
                            </div>
                            {order.sellerRating.review && (
                              <p className="text-sm text-muted-foreground">
                                &ldquo;{order.sellerRating.review}&ldquo;
                              </p>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
