"use client";

import { useGetUsersQuery } from "@/redux/features/admin/adminApi";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import { useGetPaymentByStatusQuery } from "@/redux/features/payment/paymentApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Users, DollarSign, FolderKanban, ShoppingCart } from "lucide-react";
import { useGetVideosQuery } from "@/redux/features/video/videoApi";

export default function AdminDashboard() {
  const { data: users, isLoading: usersLoading } = useGetUsersQuery({page: 0, limit: 0});
  const { data: paymentRes, isLoading: paymentLoading } = useGetPaymentByStatusQuery();
  const { data: categories, isLoading: categoryLoading } = useGetCategoriesQuery();
  const {data: videos} = useGetVideosQuery();
 
  const payments = paymentRes?.data || [];
  
  const totalUsers = users?.data?.totalUsers
  
  // ✅ Calculate total income
  const totalIncome = payments.reduce(
  (sum: number, p: any) => sum + ((p.price || 0) - (p.shippingFee || 0)),
  0
);

  // Show loading state
  const isLoading = usersLoading || paymentLoading || categoryLoading;

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-20">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* Total Users */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">Total Users</CardTitle>
            <Users className="w-8 h-8 text-blue-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalUsers}</p>
            <p className="text-sm text-gray-500">Registered users</p>
          </CardContent>
        </Card>

        {/* Total Income */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">Total Income</CardTitle>
            <DollarSign className="w-8 h-8 text-green-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">৳ {totalIncome.toLocaleString()}</p>
            <p className="text-sm text-gray-500">From approved payments</p>
          </CardContent>
        </Card>

        {/* Total Categories */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">Categories</CardTitle>
            <FolderKanban className="w-8 h-8 text-purple-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{categories?.length}</p>
            <p className="text-sm text-gray-500">Available categories</p>
          </CardContent>
        </Card>

        {/* Total Categories */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">Total Videos</CardTitle>
            <FolderKanban className="w-8 h-8 text-purple-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{videos?.length}</p>
            <p className="text-sm text-gray-500">Available categories</p>
          </CardContent>
        </Card>

        {/* Total Orders */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row justify-between items-center pb-2">
            <CardTitle className="text-lg font-semibold">Total Orders</CardTitle>
            <ShoppingCart className="w-8 h-8 text-orange-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{payments.length}</p>
            <p className="text-sm text-gray-500">Approved payments</p>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
