"use client";

import React, { useState } from "react";
import {
  useGetPaymentsByItemTypeQuery,
  useUpdateOrderStatusMutation,
} from "@/redux/features/payment/paymentApi";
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
import Image from "next/image";

export default function OrderManagementPage() {
  const [selectedTab, setSelectedTab] = useState<"course" | "pdf" | "book">(
    "course",
  );
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const {
    data: paymentsRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetPaymentsByItemTypeQuery({ itemType: selectedTab, page });

  const [updateStatus, { isLoading: updating }] =
    useUpdateOrderStatusMutation();

  const payments = paymentsRes?.data || [];

  // Company information
  const companyInfo = {
    name: "Alok Shikha",
    logo: "/logo.webp", // Replace with your actual logo path
    address: "80,Siddheshwari Circular Road, Dhaka, Bangladesh",
    phone: "+8801819271307",
    email: "alokshikha2023@gmail.com",
    website: "https://alokshikha.com",
  };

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
    ["", "delivered", "", "cancelled"].includes(status);

  // 🧾 Get formatted address
  const getFormattedAddress = (order: any) => {
    const { address, city, district, division } = order.shippingInfo || {};
    return `${address}, ${city}, ${district}, ${division}`;
  };

  // 🧾 Calculate product price (total - shipping fee)
  const getProductPrice = (order: any) => {
    return order.price - (order.shippingFee || 0);
  };

  // 🧾 Print Invoice
  const printInvoice = () => {
    const printContent = document.getElementById("invoice-content");
    if (printContent) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        const productPrice = getProductPrice(selectedOrder);
        const shippingFee = selectedOrder.shippingFee || 0;
        const totalAmount = productPrice + shippingFee;

        printWindow.document.write(`
          <html>
            <head>
              <title>Invoice - Order #${selectedOrder?._id}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .company-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
                .company-info { text-align: left; }
                .company-logo { max-width: 150px; max-height: 80px; }
                .company-name { font-size: 28px; font-weight: bold; color: #333; margin-bottom: 5px; }
                .company-tagline { font-size: 14px; color: #666; margin-bottom: 10px; }
                .company-contact { font-size: 12px; color: #555; }
                .invoice-title { text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .invoice-details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
                .detail-section { margin-bottom: 15px; }
                .detail-label { font-weight: bold; color: #666; font-size: 12px; text-transform: uppercase; }
                .detail-value { margin-top: 5px; font-size: 14px; }
                .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                .table th { background-color: #f5f5f5; font-weight: bold; }
                .total-section { text-align: right; margin-top: 20px; font-size: 16px; }
                .grand-total { border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; font-size: 18px; font-weight: bold; }
                .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
                @media print { 
                  body { margin: 0; } 
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              <div class="company-header">
                <div class="company-info">
                  <div class="company-name">${companyInfo.name}</div>
                  <div class="company-tagline">Quality Products & Services</div>
                  <div class="company-contact">
                    ${companyInfo.address} | ${companyInfo.phone}<br>
                    ${companyInfo.email} | ${companyInfo.website}
                  </div>
                </div>
                <div class="company-logo">
                  <img src="${
                    companyInfo.logo
                  }" alt="Company Logo" style="max-width: 150px; max-height: 80px;" onerror="this.style.display='none'">
                </div>
              </div>
              
              <div class="invoice-title">TAX INVOICE</div>
              
              ${printContent.innerHTML}
              
              <div class="footer">
                <p>Thank you for your business!</p>
                <p>For any queries, please contact: ${companyInfo.phone} | ${
                  companyInfo.email
                }</p>
                <p>&copy; ${new Date().getFullYear()} ${
                  companyInfo.name
                }. All rights reserved.</p>
              </div>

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
        onValueChange={(val) =>
          setSelectedTab(val as "course" | "pdf" | "book")
        }
        className="w-full"
      >
        <TabsList className="flex gap-2 mb-4">
          <TabsTrigger value="course">Courses</TabsTrigger>
          <TabsTrigger value="pdf">PDFs</TabsTrigger>
          <TabsTrigger value="book">Products</TabsTrigger>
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
                    <TableHead>Transaction ID</TableHead>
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
                          disabled={isFinalStatus(order.status) || updating}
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
                              ),
                            )}
                          </SelectContent>
                        </Select>
                      </TableCell>

                      <TableCell className="capitalize">
                        {order.paymentMethod}
                      </TableCell>
                      <TableCell className="capitalize">
                        {order.transactionId || "N/A"}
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
              {/* Company Header for Preview */}
              <div className="flex justify-between items-center border-b pb-4">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold">{companyInfo.name}</h2>
                  <p className="text-sm text-gray-600">{companyInfo.address}</p>
                  <p className="text-sm text-gray-600">
                    {companyInfo.phone} | {companyInfo.email}
                  </p>
                </div>
                <div className="w-32 h-18 flex items-center justify-center rounded overflow-hidden">
                  <img
                    src="/logo.webp"
                    alt="Company Logo"
                    className="w-18 h-18 object-cover rounded-full"
                  />
                </div>
              </div>

              {/* Invoice Content */}
              <div id="invoice-content">
                {/* Header */}
                <div className="text-center border-b pb-4 mb-6">
                  <div className="text-xl font-bold">TAX INVOICE</div>
                  <div className="text-sm text-gray-600 mt-2">
                    Order #: {selectedOrder._id} | Date:{" "}
                    {new Date(selectedOrder.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Order & Customer Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-500 uppercase mb-2">
                        CUSTOMER INFORMATION
                      </div>
                      <div className="space-y-1">
                        <div>
                          <strong>Name:</strong> {selectedOrder.user?.name}
                        </div>
                        <div>
                          <strong>Phone:</strong>{" "}
                          {selectedOrder.shippingInfo?.phone}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-gray-500 uppercase mb-2">
                        PAYMENT INFORMATION
                      </div>
                      <div className="space-y-1">
                        <div>
                          <strong>Method:</strong> {selectedOrder.paymentMethod}
                        </div>
                        <div>
                          <strong>Number:</strong>{" "}
                          {selectedOrder.paymentMethod === "bank"
                            ? selectedOrder.bankAccountNumber
                            : selectedOrder.paymentNumber}
                        </div>
                        <div>
                          <strong>Status:</strong>{" "}
                          <span className="capitalize">
                            {selectedOrder.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-500 uppercase mb-2">
                        SHIPPING ADDRESS
                      </div>
                      <div className="space-y-1">
                        <div>
                          <strong>Address:</strong>{" "}
                          {getFormattedAddress(selectedOrder)}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-gray-500 uppercase mb-2">
                        ORDER INFORMATION
                      </div>
                      <div className="space-y-1">
                        <div>
                          <strong>Order ID:</strong> {selectedOrder._id}
                        </div>
                        <div>
                          <strong>Item ID:</strong> {selectedOrder.itemId}
                        </div>
                        <div>
                          <strong>Item Type:</strong>{" "}
                          <span className="capitalize">
                            {selectedOrder.itemType}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <table className="w-full border-collapse border border-gray-300 mb-6">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 p-3 text-left">
                        Description
                      </th>
                      <th className="border border-gray-300 p-3 text-left">
                        Product Price
                      </th>
                      <th className="border border-gray-300 p-3 text-left">
                        Shipping Fee
                      </th>
                      <th className="border border-gray-300 p-3 text-left">
                        Total Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 p-3">
                        <div>
                          <strong>
                            {selectedOrder.itemType.toUpperCase()} Purchase
                          </strong>
                        </div>
                        <div className="text-sm text-gray-600">
                          Item ID: {selectedOrder.itemId}
                        </div>
                      </td>
                      <td className="border border-gray-300 p-3">
                        ৳{getProductPrice(selectedOrder)}
                      </td>
                      <td className="border border-gray-300 p-3">
                        ৳{selectedOrder.shippingFee || 0}
                      </td>
                      <td className="border border-gray-300 p-3">
                        <strong>৳{selectedOrder.price}</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Totals */}
                <div className="text-right space-y-2">
                  <div className="text-lg">
                    Product Price: ৳{getProductPrice(selectedOrder)}
                  </div>
                  <div className="text-lg">
                    Shipping Fee: ৳{selectedOrder.shippingFee || 0}
                  </div>
                  <div className="grand-total text-xl font-bold">
                    Grand Total: ৳{selectedOrder.price}
                  </div>
                </div>

                {/* Order Timeline */}
                <div className="mt-8 pt-4 border-t">
                  <div className="text-sm font-semibold text-gray-500 uppercase mb-2">
                    ORDER TIMELINE
                  </div>
                  <div className="space-y-1 text-sm">
                    <div>
                      <strong>Order Placed:</strong>{" "}
                      {new Date(selectedOrder.createdAt).toLocaleString()}
                    </div>
                    <div>
                      <strong>Last Updated:</strong>{" "}
                      {new Date(selectedOrder.updatedAt).toLocaleString()}
                    </div>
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
