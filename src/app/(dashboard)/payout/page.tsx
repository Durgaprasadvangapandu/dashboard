"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useApi } from "@/context/ContextApi";

interface WithdrawalRequest {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phoneNumber: string;
  };
  walletId: {
    _id: string;
    contactId: string;
    fundAccountId: string;
  };
  type: string;
  amount: number;
  status: string;
  description: string;
  createdAt: string;
  transactionId: string;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function PayoutPage() {
  const { toast } = useToast();
  const {
    getAllPendingWithdrawals,
    processWithdrawal, // Assuming this function exists in your useApi context
  } = useApi();
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchPendingWithdrawals = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        const response = await getAllPendingWithdrawals(page);

        if (response.success) {
          setWithdrawals(response.data.withdrawals);
          setPagination(response.data.pagination);
        }
      } catch (error) {
        console.error("Error fetching pending withdrawals:", error);
        toast({
          title: "Error",
          description: "Failed to fetch pending withdrawals",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setWithdrawals, setPagination, toast, getAllPendingWithdrawals]
  );

  const handleProcessWithdrawal = async (
    transactionId: string,
    approve: boolean
  ) => {
    try {
      setProcessingId(transactionId);
      const response = await processWithdrawal(transactionId, approve);

      if (response.success) {
        toast({
          title: "Success",
          description: approve
            ? "Withdrawal approved successfully"
            : "Withdrawal rejected successfully",
        });
        // Refresh the list
        fetchPendingWithdrawals(pagination.page);
      }
    } catch (error) {
      console.error("Error processing withdrawal:", error);
      toast({
        title: "Error",
        description: "Failed to process withdrawal",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> Pending
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="default" className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Completed
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Failed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  useEffect(() => {
    fetchPendingWithdrawals();
  }, [fetchPendingWithdrawals]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payout Requests</h1>
          <p className="text-muted-foreground">
            Manage withdrawal requests from sellers
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Withdrawal Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {withdrawals.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No pending withdrawal requests
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {withdrawals.map((withdrawal) => (
                <div
                  key={withdrawal._id}
                  className="border rounded-lg p-4 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold">{withdrawal.user.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {withdrawal.user.email}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Phone: {withdrawal.user.phoneNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {formatAmount(withdrawal.amount)}
                      </div>
                      {getStatusBadge(withdrawal.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-muted-foreground">
                        Transaction ID
                      </Label>
                      <p className="font-mono">{withdrawal.transactionId}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">
                        Requested On
                      </Label>
                      <p>{formatDate(withdrawal.createdAt)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">
                        Description
                      </Label>
                      <p>{withdrawal.description}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Wallet ID</Label>
                      <p className="font-mono text-xs">
                        {withdrawal.walletId._id}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={() =>
                        handleProcessWithdrawal(withdrawal._id, true)
                      }
                      disabled={processingId === withdrawal._id}
                      className="flex-1"
                    >
                      {processingId === withdrawal._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() =>
                        handleProcessWithdrawal(withdrawal._id, false)
                      }
                      disabled={processingId === withdrawal._id}
                      className="flex-1"
                    >
                      {processingId === withdrawal._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-muted-foreground">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                of {pagination.total} results
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => fetchPendingWithdrawals(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => fetchPendingWithdrawals(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
