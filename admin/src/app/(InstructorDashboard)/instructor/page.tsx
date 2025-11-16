"use client";

import { useGetPdfPaymentsByInstructorQuery } from "@/redux/features/payment/paymentApi";
import useDataHook from "@/redux/hooks/useDataHook";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FolderKanban, DollarSign } from "lucide-react";

export default function InstructorDashboard() {
  const { assignedCategories } = useDataHook();

  const { data: pdfPaymentRes, isLoading: pdfLoading } =
    useGetPdfPaymentsByInstructorQuery();

  const pdfPayments = pdfPaymentRes?.data || [];

  // ✅ Calculate total income (exclude shipping fee)
  const totalIncome = pdfPayments.reduce(
    (sum: number, p: any) =>
      sum + ((p.price || 0) - (p.shippingFee || 0)),
    0
  );

  if (pdfLoading) {
    return (
      <div className="w-full flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Instructor Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Assigned Categories */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">
              Assigned Categories
            </CardTitle>
            <FolderKanban className="w-8 h-8 text-purple-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{assignedCategories.length}</p>
            <p className="text-sm text-gray-500">Categories you teach</p>
          </CardContent>
        </Card>

        {/* Total PDF Income */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">
              Total PDF Income
            </CardTitle>
            <DollarSign className="w-8 h-8 text-green-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">৳ {totalIncome.toLocaleString()}</p>
            <p className="text-sm text-gray-500">Income from sold PDFs</p>
          </CardContent>
        </Card>

        {/* Total PDFs Sold */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">
              Total PDFs Sold
            </CardTitle>
            <FolderKanban className="w-8 h-8 text-blue-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{pdfPayments.length}</p>
            <p className="text-sm text-gray-500">PDF orders received</p>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
