"use client";

import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import { useGetPaymentByIdQuery } from "@/redux/features/payment/paymentApi";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Loader2 } from "lucide-react";
import { IPayment } from "@/redux/features/payment/paymentTypes";

const Page = () => {
  const { data: userData, isLoading: isUserLoading } = useGetCurrentUserQuery();
  const userId = userData?.data?._id;

  const { data: paymentResponse, isLoading } = useGetPaymentByIdQuery(userId ?? "", {
    skip: !userId,
  });


  // FIX: Since paymentResponse is already IPayment[], use it directly
  const paymentsData: IPayment[] = Array.isArray(paymentResponse) 
    ? paymentResponse 
    : (paymentResponse as any)?.data || [];


  // Filter only PDF items with approved status
  const filteredPayments = paymentsData.filter(
    (payment: IPayment) => 
      payment.itemType === "pdf" && 
      payment.status === "approved" &&
      (payment as any).itemId?.fileUrl
  );


  if (isUserLoading || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2">লোড হচ্ছে...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">আমার PDF সংগ্রহ</h1>
        <p className="text-gray-600 mt-2">আপনার কেনা সকল PDF বইগুলো এখানে পাওয়া যাবে</p>
      </div>

      {filteredPayments.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">কোন PDF পাওয়া যায়নি</h3>
          <p className="text-gray-500 mt-1">
            {paymentsData.length > 0 
              ? "আপনার PDF গুলো approved হয়নি অথবা PDF হিসেবে চিহ্নিত নয়" 
              : "আপনি এখনো কোনো PDF কিনেননি"
            }
          </p>
          <div className="mt-4 text-xs text-gray-400">
            <p>Total Payments: {paymentsData.length}</p>
            <p>User ID: {userId}</p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="font-semibold">বইয়ের নাম</TableHead>
                <TableHead className="font-semibold">বর্ণনা</TableHead>
                <TableHead className="font-semibold">ফাইল সাইজ</TableHead>
                <TableHead className="font-semibold">মূল্য</TableHead>
                <TableHead className="font-semibold">স্ট্যাটাস</TableHead>
                <TableHead className="font-semibold text-right">একশন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment: IPayment) => (
                <TableRow key={payment._id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-blue-500" />
                      <div>
                        <span className="block">{(payment as any).itemId?.title || "Unnamed PDF"}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-600 max-w-xs">
                    {(payment as any).itemId?.description || "কোন বর্ণনা নেই"}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {(payment as any).itemId?.fileSize || "N/A"}
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-green-600">
                      ৳{payment.price}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="secondary" 
                      className="bg-green-100 text-green-800 hover:bg-green-100"
                    >
                      Approved
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      onClick={() => window.open((payment as any).itemId.fileUrl, '_blank')}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      size="sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      ডাউনলোড
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {filteredPayments.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-2">ডাউনলোড নির্দেশিকা:</h4>
          <ul className="text-blue-800 text-sm space-y-1">
            <li>• ডাউনলোড বাটনে ক্লিক করলে PDF নতুন ট্যাবে খুলবে</li>
            <li>• PDF ভিউয়ার থেকে ডাউনলোড অপশন সিলেক্ট করুন</li>
            <li>• কোনো সমস্যা হলে আবার ডাউনলোড করতে পারবেন</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default Page;