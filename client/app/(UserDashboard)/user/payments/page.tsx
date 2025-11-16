"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAppSelector } from "@/redux/hooks";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetPaymentByIdQuery } from "@/redux/features/payment/paymentApi";
import { IPayment } from "@/redux/features/payment/paymentTypes";
import LoadingState from "@/components/shared/LoadingState";



export default function Payments() {
  const { user } = useAppSelector((state) => state.auth);

  const { data: payments = [], isLoading } = useGetPaymentByIdQuery(user?._id ?? skipToken);
  

  const filteredPayments = {
    course: payments?.filter((p: any) => p.itemType === "course"),
    pdf: payments?.filter((p: any) => p.itemType === "pdf"),
    book: payments?.filter((p: any) => p.itemType === "book"),
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">আমার পেমেন্টসমূহ</h1>

      <Tabs defaultValue="course" className="w-full">
        <TabsList className="flex gap-2 mb-4">
          <TabsTrigger value="course">Course</TabsTrigger>
          <TabsTrigger value="pdf">Pdf</TabsTrigger>
          <TabsTrigger value="book">Products</TabsTrigger>
        </TabsList>

        {isLoading ? (
          <LoadingState /> 
        ) : (
          <>
            {/* কোর্স */}
            <TabsContent value="course">
              <PaymentTable payments={filteredPayments.course} emptyText="কোনো কোর্স পেমেন্ট পাওয়া যায়নি" />
            </TabsContent>

            {/* পিডিএফ */}
            <TabsContent value="pdf">
              <PaymentTable payments={filteredPayments.pdf} emptyText="কোনো পিডিএফ পেমেন্ট পাওয়া যায়নি" />
            </TabsContent>

            {/* বই */}
            <TabsContent value="book">
              <PaymentTable payments={filteredPayments.book} emptyText="কোনো প্রডাক্ট পেমেন্ট পাওয়া যায়নি" />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}

function PaymentTable({ payments, emptyText }: { payments: IPayment[]; emptyText: string }) {
  if (!payments || payments.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-gray-500 border rounded-md">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>পরিমাণ</TableHead>
            <TableHead>স্ট্যাটাস</TableHead>
            <TableHead>পেমেন্ট পদ্ধতি</TableHead>
            <TableHead>তারিখ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((p, i) => (
            <TableRow key={p._id}>
              <TableCell>{i + 1}</TableCell>
              <TableCell>৳{p.price}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    ["approved", "delivered"].includes(p.status)
                      ? "default"
                      : ["rejected", "cancelled"].includes(p.status)
                      ? "destructive"
                      : "outline"
                  }
                  className="capitalize"
                >
                  {p.status}
                </Badge>
              </TableCell>
              <TableCell className="capitalize">{p.paymentMethod}</TableCell>
              <TableCell>{new Date(p.createdAt).toLocaleDateString("bn-BD")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

