"use client";

import React, { useState } from "react";
import {
  useGetPaymentsByItemTypeQuery,
  useUpdateOrderStatusMutation,
  useUpdatePaymentDetailsMutation,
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
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  X,
  CalendarIcon,
  Pencil,
} from "lucide-react";
import toast from "react-hot-toast";
import { useDebounce } from "@/hooks/useDebounce";
import { useDeletePaymentMutation } from "@/redux/features/payment/paymentApi";
import { Trash2 } from "lucide-react";

const PAYMENT_METHODS = ["bkash", "nagad", "rocket", "bank", "cash"];

export default function OrderManagementPage() {
  const [selectedTab, setSelectedTab] = useState<"course" | "pdf" | "book">(
    "course",
  );
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Edit Payment Details State
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [editPaymentMethod, setEditPaymentMethod] = useState("");
  const [editTransactionId, setEditTransactionId] = useState("");
  const [editPaymentNumber, setEditPaymentNumber] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchInput, 500);

  const {
    data: paymentsRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetPaymentsByItemTypeQuery({
    itemType: selectedTab,
    page,
    search: debouncedSearch,
    filterDate,
  });

  const [updateStatus] = useUpdateOrderStatusMutation();
  const [updatePaymentDetails, { isLoading: updatingDetails }] =
    useUpdatePaymentDetailsMutation();
  const [deletePayment, { isLoading: deleting }] = useDeletePaymentMutation();

  const payments = paymentsRes?.data || [];
  const pagination = paymentsRes?.pagination;

  const companyInfo = {
    name: "MPC Academy",
    logo: "/logo.webp",
    address: "Malibug, Dhaka",
    phone: "+8801911334810",
    email: "mpcacademybd@gmail.com",
    website: "https://mpcacademybd.com",
  };

  const handleTabChange = (val: string) => {
    setSelectedTab(val as "course" | "pdf" | "book");
    setPage(1);
    setSearchInput("");
    setFilterDate("");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    setPage(1);
  };

  const clearSearch = () => {
    setSearchInput("");
    setPage(1);
  };

  const handleFilterDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilterDate(e.target.value);
    setPage(1);
  };

  const clearFilterDate = () => {
    setFilterDate("");
    setPage(1);
  };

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

  // Edit Dialog Open
  const openEditDialog = (order: any) => {
    setEditingOrder(order);
    setEditPaymentMethod(order.paymentMethod || "");
    setEditTransactionId(order.transactionId || "");
    setEditPaymentNumber(
      order.paymentMethod === "bank"
        ? order.bankAccountNumber || ""
        : order.paymentNumber || "",
    );
    setIsEditDialogOpen(true);
  };

  // Edit Submit
  const handleUpdatePaymentDetails = async () => {
    if (!editingOrder) return;
    try {
      await updatePaymentDetails({
        id: editingOrder._id,
        paymentMethod: editPaymentMethod,
        transactionId: editTransactionId,
        paymentNumber: editPaymentNumber,
      }).unwrap();
      toast.success("Payment details updated successfully!");
      setIsEditDialogOpen(false);
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update payment details");
    }
  };

  const handleDeletePayment = async () => {
    if (!confirmDeleteId) return;
    try {
      await deletePayment(confirmDeleteId).unwrap();
      toast.success("Payment deleted successfully!");
      setConfirmDeleteId(null);
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete payment");
    }
  };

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

  const getFormattedAddress = (order: any) => {
    const { address, city, district, division } = order.shippingInfo || {};
    return [address, city, district, division].filter(Boolean).join(", ");
  };

  const getProductPrice = (order: any) =>
    order.price - (order.shippingFee || 0);

  const printInvoice = () => {
    const printContent = document.getElementById("invoice-content");
    if (printContent) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Invoice - Order #${selectedOrder?._id}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .company-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
                .company-name { font-size: 28px; font-weight: bold; color: #333; margin-bottom: 5px; }
                .company-contact { font-size: 12px; color: #555; }
                .invoice-title { text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                .table th { background-color: #f5f5f5; font-weight: bold; }
                .grand-total { border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; font-size: 18px; font-weight: bold; }
                .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
                @media print { .no-print { display: none; } }
              </style>
            </head>
            <body>
              <div class="company-header">
                <div>
                  <div class="company-name">${companyInfo.name}</div>
                  <div class="company-contact">${companyInfo.address} | ${companyInfo.phone}<br>${companyInfo.email} | ${companyInfo.website}</div>
                </div>
                <img src="${companyInfo.logo}" alt="Logo" style="max-width:150px;max-height:80px;" onerror="this.style.display='none'">
              </div>
              <div class="invoice-title">TAX INVOICE</div>
              ${printContent.innerHTML}
              <div class="footer">
                <p>Thank you for your business!</p>
                <p>&copy; ${new Date().getFullYear()} ${companyInfo.name}. All rights reserved.</p>
              </div>
              <div class="no-print" style="margin-top:20px;text-align:center;">
                <button onclick="window.print()" style="padding:10px 20px;background:#007bff;color:white;border:none;border-radius:5px;cursor:pointer;">Print</button>
                <button onclick="window.close()" style="padding:10px 20px;background:#dc3545;color:white;border:none;border-radius:5px;cursor:pointer;margin-left:10px;">Close</button>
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

  const renderPageNumbers = () => {
    if (!pagination) return null;
    const { totalPages, currentPage } = pagination;
    const pages: (number | "...")[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      ) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Order Management</h1>

      <Tabs
        value={selectedTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="flex gap-2 mb-4">
          <TabsTrigger value="course">Courses</TabsTrigger>
          <TabsTrigger value="pdf">PDFs</TabsTrigger>
          <TabsTrigger value="book">Products</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab}>
          {/* Search + Date Filter */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by transaction ID, status, method..."
                value={searchInput}
                onChange={handleSearchChange}
                className="pl-9 pr-9"
              />
              {searchInput && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 pointer-events-none" />
              <Input
                type="date"
                value={filterDate}
                onChange={handleFilterDateChange}
                className="pl-9 w-[170px]"
                title="Filter by date"
              />
            </div>

            {filterDate && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilterDate}
                className="gap-1"
              >
                <X className="w-3 h-3" />
                Clear Date
              </Button>
            )}

            {pagination && (
              <span className="text-sm text-muted-foreground whitespace-nowrap ml-auto">
                মোট: {pagination.totalCount} টি
              </span>
            )}
          </div>

          {isLoading || isFetching ? (
            <LoadingState />
          ) : payments && payments.length > 0 ? (
            <>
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
                      <TableHead>Edit</TableHead>
                      <TableHead>Actions</TableHead>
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
                        <TableCell>
                          {((pagination?.currentPage ?? 1) - 1) * 10 +
                            index +
                            1}
                        </TableCell>
                        <TableCell className="capitalize">
                          {order.user?.name || "N/A"}
                        </TableCell>
                        <TableCell>৳{order.price}</TableCell>
                        <TableCell>
                          <Select
                            onValueChange={(value) =>
                              handleStatusChange(order._id, value)
                            }
                          >
                            <SelectTrigger className="w-[140px] capitalize">
                              <SelectValue placeholder={order.status} />
                            </SelectTrigger>
                            <SelectContent>
                              {getStatusOptions(
                                order.itemType,
                                order.status,
                              ).map((statusOption) => (
                                <SelectItem
                                  key={statusOption}
                                  value={statusOption}
                                  className="capitalize"
                                >
                                  {statusOption}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="capitalize">
                          {order.paymentMethod}
                        </TableCell>
                        <TableCell>{order.transactionId || "N/A"}</TableCell>
                        <TableCell>
                          {order.paymentMethod === "bank"
                            ? order.bankAccountNumber || "N/A"
                            : order.paymentNumber || "N/A"}
                        </TableCell>
                        <TableCell>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </TableCell>
                        {/* Edit Button */}
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-8 h-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openEditDialog(order)}
                              title="Edit payment details"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-8 h-8 text-muted-foreground hover:text-destructive"
                              onClick={() => setConfirmDeleteId(order._id)}
                              title="Delete payment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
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

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setPage(1)}
                      disabled={!pagination.hasPrevPage}
                    >
                      <ChevronsLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setPage((p) => p - 1)}
                      disabled={!pagination.hasPrevPage}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    {renderPageNumbers()?.map((p, i) =>
                      p === "..." ? (
                        <span
                          key={`ellipsis-${i}`}
                          className="px-2 text-muted-foreground"
                        >
                          ...
                        </span>
                      ) : (
                        <Button
                          key={p}
                          variant={
                            pagination.currentPage === p ? "default" : "outline"
                          }
                          size="icon"
                          className="w-8 h-8"
                          onClick={() => setPage(p as number)}
                        >
                          {p}
                        </Button>
                      ),
                    )}
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={!pagination.hasNextPage}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setPage(pagination.totalPages)}
                      disabled={!pagination.hasNextPage}
                    >
                      <ChevronsRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-muted-foreground py-10">
              {debouncedSearch
                ? `"${debouncedSearch}" এর জন্য কোনো payment পাওয়া যায়নি।`
                : filterDate
                  ? `${filterDate} তারিখে কোনো payment পাওয়া যায়নি।`
                  : "No payments found for this category."}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ✅ Edit Payment Details Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Payment Details</DialogTitle>
          </DialogHeader>
          {editingOrder && (
            <div className="space-y-4 pt-2">
              {/* Payment Method */}
              <div className="space-y-1">
                <label className="text-sm font-medium">Payment Method</label>
                <Select
                  value={editPaymentMethod}
                  onValueChange={setEditPaymentMethod}
                >
                  <SelectTrigger className="w-full capitalize">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((method) => (
                      <SelectItem
                        key={method}
                        value={method}
                        className="capitalize"
                      >
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Transaction ID */}
              <div className="space-y-1">
                <label className="text-sm font-medium">Transaction ID</label>
                <Input
                  value={editTransactionId}
                  onChange={(e) => setEditTransactionId(e.target.value)}
                  placeholder="Enter transaction ID"
                />
              </div>

              {/* Payment Number */}
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  {editPaymentMethod === "bank"
                    ? "Bank Account Number"
                    : "Payment Number"}
                </label>
                <Input
                  value={editPaymentNumber}
                  onChange={(e) => setEditPaymentNumber(e.target.value)}
                  placeholder={
                    editPaymentMethod === "bank"
                      ? "Enter bank account number"
                      : "Enter payment number"
                  }
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={handleUpdatePaymentDetails}
                  disabled={updatingDetails}
                  className="flex-1"
                >
                  {updatingDetails ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog
        open={!!confirmDeleteId}
        onOpenChange={() => setConfirmDeleteId(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              আপনি কি নিশ্চিত এই payment টি delete করতে চান? এই কাজটি আর undo
              করা যাবে না।
            </p>
            <div className="flex gap-3">
              <Button
                variant="destructive"
                onClick={handleDeletePayment}
                disabled={deleting}
                className="flex-1"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details & Invoice</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-4">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold">{companyInfo.name}</h2>
                  <p className="text-sm text-gray-600">{companyInfo.address}</p>
                  <p className="text-sm text-gray-600">
                    {companyInfo.phone} | {companyInfo.email}
                  </p>
                </div>
                <img
                  src="/logo.webp"
                  alt="Logo"
                  className="w-18 h-18 object-cover rounded-full"
                />
              </div>

              <div id="invoice-content">
                <div className="text-center border-b pb-4 mb-6">
                  <div className="text-xl font-bold">TAX INVOICE</div>
                  <div className="text-sm text-gray-600 mt-2">
                    Order #: {selectedOrder._id} | Date:{" "}
                    {new Date(selectedOrder.createdAt).toLocaleDateString()}
                  </div>
                </div>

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
                      <div>
                        <strong>Address:</strong>{" "}
                        {getFormattedAddress(selectedOrder)}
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

                <div className="text-right space-y-2">
                  <div className="text-lg">
                    Product Price: ৳{getProductPrice(selectedOrder)}
                  </div>
                  <div className="text-lg">
                    Shipping Fee: ৳{selectedOrder.shippingFee || 0}
                  </div>
                  <div className="text-xl font-bold border-t pt-2">
                    Grand Total: ৳{selectedOrder.price}
                  </div>
                </div>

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
