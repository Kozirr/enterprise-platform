"use client";

import { useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { updateOrderStatusAction } from "@/app/actions/orders";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const fetcher = (url: string) => fetch(url, { credentials: "include" }).then((r) => r.json());

function getStatusColor(status: string) {
  switch (status) {
    case "DELIVERED": return "bg-green-100 text-green-700 hover:bg-green-100";
    case "SHIPPED": return "bg-blue-100 text-blue-700 hover:bg-blue-100";
    case "PROCESSING": return "bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
    case "PENDING": return "bg-gray-100 text-gray-700 hover:bg-gray-100";
    case "CANCELLED": return "bg-red-100 text-red-700 hover:bg-red-100";
    default: return "";
  }
}

export default function ManageOrdersPage() {
  const { data, isLoading, mutate } = useSWR("/api/orders?limit=100", fetcher, { refreshInterval: 10000 });
  const orders = data?.orders || [];
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleStatusChange(orderId: string, status: string) {
    setUpdatingId(orderId);
    const result = await updateOrderStatusAction(orderId, status);
    setUpdatingId(null);

    if (result.success) {
      toast.success("Order status updated");
      mutate();
    } else {
      toast.error(result.error || "Failed to update status");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Manage Orders</h1>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.id.slice(-6)}</TableCell>
                    <TableCell>{order.user?.email || order.userId}</TableCell>
                    <TableCell>{order.orderItems.length} items</TableCell>
                    <TableCell>${order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      {updatingId === order.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Select
                          value={order.status}
                          onValueChange={(v) => handleStatusChange(order.id, v)}
                        >
                          <SelectTrigger className={`w-[140px] ${getStatusColor(order.status)}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">Pending</SelectItem>
                            <SelectItem value="PROCESSING">Processing</SelectItem>
                            <SelectItem value="SHIPPED">Shipped</SelectItem>
                            <SelectItem value="DELIVERED">Delivered</SelectItem>
                            <SelectItem value="CANCELLED">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={order.paymentTransaction?.status === "SUCCEEDED" ? "default" : "secondary"}>
                        {order.paymentTransaction?.status || "N/A"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
                {orders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No orders found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
