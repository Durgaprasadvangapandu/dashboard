"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { Eye, CheckCircle, XCircle, Truck } from "lucide-react";
import { useApi } from "@/context/ContextApi";
import AuthenticationPickupModal from "@/components/modals/AuthenticationPickupModal";
import { useToast } from "@/components/ui/use-toast";
import OrderDetailModal from "@/components/modals/orderDetails";

interface Order {
  _id: string;
  buyer: any;
  seller: any;
  products: any[];
  totalAmount: number;
  requiresAuthentication: boolean;
  adminAuthenticationStatus:
    | "pending"
    | "approved"
    | "rejected"
    | "not_required";
  adminAuthenticationDate?: Date;
  adminAuthenticationNotes?: string;
  adminPickupScheduledAt?: Date;
  orderStatus: string;
  createdAt: Date;
}

export default function AuthenticationPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { getAllOrders } = useApi();
  const [pickupModalOpen, setPickupModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [pickupType, setPickupType] = useState<"pickup" | "return">("pickup");
  const [orderDetailModalOpen, setOrderDetailModalOpen] = useState(false);
  const [selectedOrderForDetail, setSelectedOrderForDetail] =
    useState<string>("");
  const { toast } = useToast();

  const fetchOrders = useCallback(async () => {
    try {
      const response = await getAllOrders({});

      if (response.success) {
        console.log("All orders:", response.data.orders);
        const authOrders = response.data.orders.filter((order: Order) => {
          console.log(
            `Order ${order._id}: requiresAuthentication = ${order.requiresAuthentication}`
          );
          return order.requiresAuthentication;
        });
        console.log("Filtered auth orders:", authOrders);
        setOrders(authOrders);
      } else {
        console.error("Failed to fetch orders:", response.error);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }, [setOrders, setLoading, getAllOrders]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleAuthenticate = async (
    orderId: string,
    status: "approved" | "rejected"
  ) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("Authentication token not found");
        return;
      }

      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://backend.cycleofsamsara.com/api";
      console.log("Making authentication request:", {
        url: `${API_BASE_URL}/orders/admin/${orderId}/authenticate`,
        status,
        token: token.substring(0, 10) + "...",
      });

      const response = await fetch(
        `${API_BASE_URL}/orders/admin/${orderId}/authenticate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "auth-token": token,
          },
          credentials: "include",
          body: JSON.stringify({ status, notes: `Order ${status} by admin` }),
        }
      );

      const data = await response.json();
      console.log("Authentication response:", {
        status: response.status,
        data,
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Order ${status} successfully`,
        });
        fetchOrders(); // Refresh the list
      } else {
        toast({
          title: "Error",
          description: data.error || "Authentication failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Authentication error:", error);
      toast({
        title: "Error",
        description: "Failed to process authentication",
        variant: "destructive",
      });
    }
  };

  const handleSchedulePickup = async (orderId: string) => {
    setSelectedOrderId(orderId);
    setPickupType("pickup");
    setPickupModalOpen(true);
  };

  const handleScheduleReturnPickup = async (orderId: string) => {
    setSelectedOrderId(orderId);
    setPickupType("return");
    setPickupModalOpen(true);
  };

  const handleViewDetails = (orderId: string) => {
    setSelectedOrderForDetail(orderId);
    setOrderDetailModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const pendingOrders = orders.filter(
    (order) => order.adminAuthenticationStatus === "pending"
  );
  const approvedOrders = orders.filter(
    (order) => order.adminAuthenticationStatus === "approved"
  );
  const rejectedOrders = orders.filter(
    (order) => order.adminAuthenticationStatus === "rejected"
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Authentication Management</h1>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/4 animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Authentication Management</h1>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-sm">
            Total: {orders.length}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Pending: {pendingOrders.length}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending Review ({pendingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedOrders.length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({rejectedOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingOrders.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-gray-500">
                  No pending authentication requests
                </p>
              </CardContent>
            </Card>
          ) : (
            pendingOrders.map((order) => (
              <Card key={order._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Order #{order._id.slice(-8)}
                    </CardTitle>
                    <Badge
                      className={getStatusColor(
                        order.adminAuthenticationStatus
                      )}
                    >
                      {order.adminAuthenticationStatus === "pending"
                        ? "Pending Review"
                        : order.adminAuthenticationStatus}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Buyer: {order.buyer?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Seller: {order.seller?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Amount: ₹{order.totalAmount}
                      </p>
                      <p className="text-sm text-gray-600">
                        Created: {format(new Date(order.createdAt), "PPp")}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() =>
                            handleAuthenticate(order._id, "approved")
                          }
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handleAuthenticate(order._id, "rejected")
                          }
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(order._id)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          {approvedOrders.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-gray-500">No approved orders</p>
              </CardContent>
            </Card>
          ) : (
            approvedOrders.map((order) => (
              <Card key={order._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Order #{order._id.slice(-8)}
                    </CardTitle>
                    <Badge
                      className={getStatusColor(
                        order.adminAuthenticationStatus
                      )}
                    >
                      Approved
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Buyer: {order.buyer?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Seller: {order.seller?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Amount: ₹{order.totalAmount}
                      </p>
                      {order.adminAuthenticationDate && (
                        <p className="text-sm text-gray-600">
                          Approved:{" "}
                          {format(
                            new Date(order.adminAuthenticationDate),
                            "PPp"
                          )}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      {!order.adminPickupScheduledAt ? (
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleSchedulePickup(order._id)}
                        >
                          <Truck className="w-4 h-4 mr-1" />
                          Schedule Pickup
                        </Button>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <Badge variant="outline" className="text-green-600">
                            Pickup Scheduled
                          </Badge>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => {
                              // TODO: Implement print slip functionality
                              alert(
                                "Print slip functionality will be implemented"
                              );
                            }}
                          >
                            📄 Print Slip
                          </Button>
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(order._id)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          {rejectedOrders.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-gray-500">No rejected orders</p>
              </CardContent>
            </Card>
          ) : (
            rejectedOrders.map((order) => (
              <Card key={order._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Order #{order._id.slice(-8)}
                    </CardTitle>
                    <Badge
                      className={getStatusColor(
                        order.adminAuthenticationStatus
                      )}
                    >
                      Rejected
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Buyer: {order.buyer?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Seller: {order.seller?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Amount: ₹{order.totalAmount}
                      </p>
                      {order.adminAuthenticationDate && (
                        <p className="text-sm text-gray-600">
                          Rejected:{" "}
                          {format(
                            new Date(order.adminAuthenticationDate),
                            "PPp"
                          )}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      {!order.adminPickupScheduledAt ? (
                        <Button
                          size="sm"
                          className="bg-orange-600 hover:bg-orange-700"
                          onClick={() => handleScheduleReturnPickup(order._id)}
                        >
                          <Truck className="w-4 h-4 mr-1" />
                          Schedule Return
                        </Button>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <Badge variant="outline" className="text-orange-600">
                            Return Scheduled
                          </Badge>
                          <Button
                            size="sm"
                            className="bg-orange-600 hover:bg-orange-700"
                            onClick={() => {
                              // TODO: Implement print slip functionality
                              alert(
                                "Print slip functionality will be implemented"
                              );
                            }}
                          >
                            📄 Print Slip
                          </Button>
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(order._id)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Pickup Modal */}
      <AuthenticationPickupModal
        isOpen={pickupModalOpen}
        onClose={() => setPickupModalOpen(false)}
        orderId={selectedOrderId}
        type={pickupType}
        onSuccess={fetchOrders}
      />

      {/* Order Detail Modal */}
      <OrderDetailModal
        orderId={selectedOrderForDetail}
        open={orderDetailModalOpen}
        onOpenChange={setOrderDetailModalOpen}
      />
    </div>
  );
}
