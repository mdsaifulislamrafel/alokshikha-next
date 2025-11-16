"use client";

import React, { useState } from "react";
import { useGetPaymentsByItemTypeQuery, useUpdateOrderStatusMutation } from "@/redux/features/payment/paymentApi";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import LoadingState from "@/components/shared/LoadingState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import toast from "react-hot-toast";

export default function OrderManagementPage() {
  const [selectedTab, setSelectedTab] = useState<"course" | "pdf" | "book">("course");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: paymentsRes, isLoading, isFetching, refetch } =
    useGetPaymentsByItemTypeQuery({ itemType: selectedTab, page });

  const [updateStatus, { isLoading: updating }] = useUpdateOrderStatusMutation();

  const payments = paymentsRes?.data || [];

  // ⚙️ Handle status change
  const handleStatusChange = async (paymentId: string, newStatus: string) => {
    try {
      await updateStatus({ id: paymentId, status: newStatus }).unwrap();
      toast.success("Status updated successfully!");
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  // ⚙️ Conditional status options
  const getStatusOptions = (itemType: string, status: string) => {
    if (itemType === "course" || itemType === "pdf") {
      return ["approved", "rejected"];
    }

    if (itemType === "book") {
      switch (status) {
        case "pending":
          return ["processing", "cancelled"];
        case "processing":
          return ["shipped"];
        case "shipped":
          return ["delivered"];
        default:
          return [];
      }
    }

    return [];
  };

  // 🚫 Final statuses (disable select)
  const isFinalStatus = (status: string) =>
    ["approved", "delivered",].includes(status);

  // 🧾 Get formatted address
  const getFormattedAddress = (order: any) => {
    const { address, city, district, division } = order.shippingInfo || {};
    return `${address}, ${city}, ${district}, ${division}`;
  };

  // 🧾 Print Invoice
  const printInvoice = () => {
    const printContent = document.getElementById('invoice-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Invoice - Order #${selectedOrder?._id}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .invoice-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
                .invoice-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                .invoice-details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
                .detail-section { margin-bottom: 15px; }
                .detail-label { font-weight: bold; color: #666; }
                .detail-value { margin-top: 5px; }
                .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                .table th { background-color: #f5f5f5; font-weight: bold; }
                .total-section { text-align: right; margin-top: 20px; font-size: 18px; font-weight: bold; }
                @media print { 
                  body { margin: 0; } 
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
              <div class="no-print" style="margin-top: 20px; text-align: center;">
                <button onclick="window.print()" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">Print Invoice</button>
                <button onclick="window.close()" style="padding: 10px 20px; background: #dc3545; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">Close</button>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  const openOrderDetails = (order: any) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Order Management</h1>

      <Tabs
        value={selectedTab}
        onValueChange={(val) => setSelectedTab(val as "course" | "pdf" | "book")}
        className="w-full"
      >
        <TabsList className="flex gap-2 mb-4">
          <TabsTrigger value="course">Courses</TabsTrigger>
          <TabsTrigger value="pdf">PDFs</TabsTrigger>
          <TabsTrigger value="book">Books</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab}>
          {isLoading || isFetching ? (
            <LoadingState />
          ) : payments && payments.length > 0 ? (
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Payment Number</TableHead>
                    <TableHead>Date</TableHead>
                    {selectedTab === "book" && (
                      <>
                        <TableHead>Phone</TableHead>
                        <TableHead>Shipping Address</TableHead>
                        <TableHead>Actions</TableHead>
                      </>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((order: any, index: number) => (
                    <TableRow key={order._id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="capitalize">
                        {order.user?.name || "N/A"}
                      </TableCell>
                      <TableCell>৳{order.price}</TableCell>

                      {/* ✅ Status Dropdown */}
                      <TableCell>
                        <Select
                          onValueChange={(value) =>
                            handleStatusChange(order._id, value)
                          }
                          disabled={isFinalStatus(order.status)}
                        >
                          <SelectTrigger className="w-[140px] capitalize">
                            <SelectValue placeholder={order.status} />
                          </SelectTrigger>
                          <SelectContent>
                            {getStatusOptions(order.itemType, order.status).map(
                              (statusOption) => (
                                <SelectItem
                                  key={statusOption}
                                  value={statusOption}
                                  className="capitalize"
                                >
                                  {statusOption}
                                </SelectItem>
                              )
                            )}
                          </SelectContent>
                        </Select>
                      </TableCell>

                      <TableCell className="capitalize">
                        {order.paymentMethod}
                      </TableCell>
                      <TableCell>
                        {order.paymentMethod === "bank"
                          ? order.bankAccountNumber || "N/A"
                          : order.paymentNumber || "N/A"}
                      </TableCell>
                      <TableCell>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </TableCell>
                      
                      {selectedTab === "book" && (
                        <>
                          <TableCell>{order.shippingInfo?.phone}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {getFormattedAddress(order)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openOrderDetails(order)}
                            >
                              View Details
                            </Button>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-10">
              No payments found for this category.
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Order Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details & Invoice</DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              {/* Invoice Content */}
              <div id="invoice-content">
                {/* Header */}
                <div className="invoice-header">
                  <div className="invoice-title">INVOICE</div>
                  <div>Order #: {selectedOrder._id}</div>
                  <div>Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</div>
                </div>

                {/* Order & Customer Details */}
                <div className="invoice-details">
                  <div>
                    <div className="detail-section">
                      <div className="detail-label">CUSTOMER INFORMATION</div>
                      <div className="detail-value">
                        <div><strong>Name:</strong> {selectedOrder.user?.name}</div>
                        <div><strong>Phone:</strong> {selectedOrder.shippingInfo?.phone}</div>
                      </div>
                    </div>

                    <div className="detail-section">
                      <div className="detail-label">PAYMENT INFORMATION</div>
                      <div className="detail-value">
                        <div><strong>Method:</strong> {selectedOrder.paymentMethod}</div>
                        <div><strong>Number:</strong> {selectedOrder.paymentNumber}</div>
                        <div><strong>Status:</strong> <span className="capitalize">{selectedOrder.status}</span></div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="detail-section">
                      <div className="detail-label">SHIPPING ADDRESS</div>
                      <div className="detail-value">
                        <div><strong>Address:</strong> {getFormattedAddress(selectedOrder)}</div>
                      </div>
                    </div>

                    <div className="detail-section">
                      <div className="detail-label">ORDER INFORMATION</div>
                      <div className="detail-value">
                        <div><strong>Order ID:</strong> {selectedOrder._id}</div>
                        <div><strong>Item ID:</strong> {selectedOrder.itemId}</div>
                        <div><strong>Item Type:</strong> <span className="capitalize">{selectedOrder.itemType}</span></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <table className="table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Product Price</th>
                      <th>Shipping Fee</th>
                      <th>Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <div><strong>{selectedOrder.itemType.toUpperCase()} Purchase</strong></div>
                        <div>Item ID: {selectedOrder.itemId}</div>
                      </td>
                      <td>৳{selectedOrder.price}</td>
                      <td>৳{selectedOrder.shippingFee || 0}</td>
                      <td><strong>৳{selectedOrder.price + (selectedOrder.shippingFee || 0)}</strong></td>
                    </tr>
                  </tbody>
                </table>

                {/* Totals */}
                <div className="total-section">
                  <div>Subtotal: ৳{selectedOrder.price}</div>
                  <div>Shipping Fee: ৳{selectedOrder.shippingFee || 0}</div>
                  <div style={{ borderTop: '2px solid #333', paddingTop: '10px', marginTop: '10px' }}>
                    <strong>Grand Total: ৳{selectedOrder.price + (selectedOrder.shippingFee || 0)}</strong>
                  </div>
                </div>

                {/* Order Timeline */}
                <div className="detail-section" style={{ marginTop: '30px' }}>
                  <div className="detail-label">ORDER TIMELINE</div>
                  <div className="detail-value">
                    <div><strong>Order Placed:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</div>
                    <div><strong>Last Updated:</strong> {new Date(selectedOrder.updatedAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button onClick={printInvoice} className="flex-1">
                  Print Invoice
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}