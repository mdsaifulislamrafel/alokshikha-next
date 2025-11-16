"use client";
import { useGetCurrentUserQuery } from '@/redux/features/auth/authApi';
import { useGetPaymentByIdQuery } from '@/redux/features/payment/paymentApi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  FileText, 
  Video, 
  DollarSign,
  Package,
  CheckCircle,
  ShoppingBag,
  Truck
} from "lucide-react";

export default function UserDashboard() {
  const { data: userData, isLoading: isUserLoading } = useGetCurrentUserQuery();
  const userId = userData?.data?._id;
  
  const { data: MyPayments, isLoading } = useGetPaymentByIdQuery(userId ?? "", {
    skip: !userId,
  });

  // Calculate statistics with proper status conditions including shipping fee
  const calculateStats = () => {
    if (!MyPayments) return null;

    const stats = {
      totalCourses: 0,
      totalPdfs: 0,
      totalProducts: 0,
      totalSpent: 0,
      totalItemPrice: 0, // Only item price without shipping
      totalShippingFee: 0, // Only shipping fees
      totalOrders: MyPayments.length
    };

    MyPayments.forEach((payment: any) => {
      const itemPrice = payment.price;
      const shippingFee = payment.shippingFee || 0;
      const totalAmount = itemPrice + shippingFee;

      // For courses and PDFs - count and add money only when approved
      if (payment.itemType === 'course' || payment.itemType === 'pdf') {
        if (payment.status === 'approved') {
          stats.totalSpent += totalAmount;
          stats.totalItemPrice += itemPrice;
          stats.totalShippingFee += shippingFee;
          
          if (payment.itemType === 'course') {
            stats.totalCourses++;
          } else if (payment.itemType === 'pdf') {
            stats.totalPdfs++;
          }
        }
      }
      
      // For products - count and add money only when delivered
      else if (payment.itemType === 'book') {
        if (payment.status === 'delivered') {
          stats.totalSpent += totalAmount;
          stats.totalItemPrice += itemPrice;
          stats.totalShippingFee += shippingFee;
          stats.totalProducts++;
        }
      }
    });

    return stats;
  };

  const stats = calculateStats();

  // Calculate pending amounts and items count including shipping fee
  const calculatePendingStats = () => {
    if (!MyPayments) return { 
      pendingCourses: 0, 
      pendingPdfs: 0, 
      pendingProducts: 0, 
      totalPending: 0,
      pendingItemPrice: 0,
      pendingShippingFee: 0,
      pendingCourseCount: 0,
      pendingPdfCount: 0,
      pendingProductCount: 0
    };

    let pendingCourses = 0;
    let pendingPdfs = 0;
    let pendingProducts = 0;
    let totalPending = 0;
    let pendingItemPrice = 0;
    let pendingShippingFee = 0;
    let pendingCourseCount = 0;
    let pendingPdfCount = 0;
    let pendingProductCount = 0;

    MyPayments.forEach((payment: any) => {
      const itemPrice = payment.price;
      const shippingFee = payment.shippingFee || 0;
      const totalAmount = itemPrice + shippingFee;

      // Courses - pending if not approved
      if (payment.itemType === 'course') {
        if (payment.status !== 'approved') {
          totalPending += totalAmount;
          pendingItemPrice += itemPrice;
          pendingShippingFee += shippingFee;
          pendingCourses += totalAmount;
          pendingCourseCount++;
        }
      }
      
      // PDFs - pending if not approved
      else if (payment.itemType === 'pdf') {
        if (payment.status !== 'approved') {
          totalPending += totalAmount;
          pendingItemPrice += itemPrice;
          pendingShippingFee += shippingFee;
          pendingPdfs += totalAmount;
          pendingPdfCount++;
        }
      }
      
      // Products - pending if not delivered
      else if (payment.itemType === 'book') {
        if (payment.status !== 'delivered') {
          totalPending += totalAmount;
          pendingItemPrice += itemPrice;
          pendingShippingFee += shippingFee;
          pendingProducts += totalAmount;
          pendingProductCount++;
        }
      }
    });

    return { 
      pendingCourses, 
      pendingPdfs, 
      pendingProducts, 
      totalPending,
      pendingItemPrice,
      pendingShippingFee,
      pendingCourseCount,
      pendingPdfCount,
      pendingProductCount
    };
  };

  const pendingStats = calculatePendingStats();

  if (isUserLoading || isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Courses",
      value: stats?.totalCourses || 0,
      icon: Video,
      description: "Approved courses",
      color: "bg-blue-50 text-blue-600 border-blue-200",
      pending: pendingStats.pendingCourseCount > 0 ? `${pendingStats.pendingCourseCount} pending` : null
    },
    {
      title: "Total PDFs",
      value: stats?.totalPdfs || 0,
      icon: FileText,
      description: "Approved PDFs",
      color: "bg-green-50 text-green-600 border-green-200",
      pending: pendingStats.pendingPdfCount > 0 ? `${pendingStats.pendingPdfCount} pending` : null
    },
    {
      title: "Total Products",
      value: stats?.totalProducts || 0,
      icon: ShoppingBag,
      description: "Delivered products",
      color: "bg-purple-50 text-purple-600 border-purple-200",
      pending: pendingStats.pendingProductCount > 0 ? `${pendingStats.pendingProductCount} pending` : null
    },
    {
      title: "Total Spent",
      value: `৳${stats?.totalSpent || 0}`,
      icon: DollarSign,
      description: "Including shipping fees",
      color: "bg-orange-50 text-orange-600 border-orange-200",
      pending: pendingStats.totalPending > 0 ? `৳${pendingStats.totalPending} pending` : null
    }
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {userData?.data?.name || "User"}!
        </h1>
        <p className="text-gray-600">
          Your learning journey and spending summary
        </p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <Card key={index} className="border-2 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-full ${stat.color}`}>
                  <IconComponent className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-gray-500 mt-1">
                  {stat.description}
                </p>
                {stat.pending && (
                  <Badge variant="outline" className="mt-2 text-xs bg-yellow-50 text-yellow-700">
                    {stat.pending}
                  </Badge>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confirmed Payments Breakdown */}
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <h3 className="text-xl font-semibold text-gray-900">Confirmed Payments</h3>
              </div>
              <div className="text-2xl font-bold text-green-600">
                ৳{stats?.totalSpent || 0}
              </div>
            </div>
            
            <div className="space-y-3 bg-white/50 p-4 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Item Price:</span>
                <span className="font-medium">৳{stats?.totalItemPrice || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 flex items-center">
                  <Truck className="h-3 w-3 mr-1" />
                  Shipping Fee:
                </span>
                <span className="font-medium">৳{stats?.totalShippingFee || 0}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span className="text-gray-900">Total Spent:</span>
                <span className="text-green-600">৳{stats?.totalSpent || 0}</span>
              </div>
            </div>

            <div className="text-sm text-gray-600 mt-4">
              • Courses & PDFs: Approved status<br/>
              • Products: Delivered status<br/>
              • Includes all shipping fees
            </div>
          </CardContent>
        </Card>

        {/* Pending Payments Breakdown */}
        {pendingStats.totalPending > 0 && (
          <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Package className="h-5 w-5 text-yellow-600" />
                  <h3 className="text-xl font-semibold text-gray-900">Pending Payments</h3>
                </div>
                <div className="text-2xl font-bold text-yellow-600">
                  ৳{pendingStats.totalPending}
                </div>
              </div>

              <div className="space-y-3 bg-white/50 p-4 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Pending Item Price:</span>
                  <span className="font-medium">৳{pendingStats.pendingItemPrice}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 flex items-center">
                    <Truck className="h-3 w-3 mr-1" />
                    Pending Shipping:
                  </span>
                  <span className="font-medium">৳{pendingStats.pendingShippingFee}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span className="text-gray-900">Total Pending:</span>
                  <span className="text-yellow-600">৳{pendingStats.totalPending}</span>
                </div>
              </div>
              
              {/* Breakdown by category */}
              <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
                {pendingStats.pendingCourses > 0 && (
                  <div className="text-center">
                    <div className="font-semibold text-yellow-700">৳{pendingStats.pendingCourses}</div>
                    <div className="text-yellow-600">Courses</div>
                  </div>
                )}
                {pendingStats.pendingPdfs > 0 && (
                  <div className="text-center">
                    <div className="font-semibold text-yellow-700">৳{pendingStats.pendingPdfs}</div>
                    <div className="text-yellow-600">PDFs</div>
                  </div>
                )}
                {pendingStats.pendingProducts > 0 && (
                  <div className="text-center">
                    <div className="font-semibold text-yellow-700">৳{pendingStats.pendingProducts}</div>
                    <div className="text-yellow-600">Products</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Purchase Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase Summary</CardTitle>
          <CardDescription>
            Detailed breakdown of your purchases including shipping fees
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Courses */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Video className="h-5 w-5 text-blue-600" />
                <h4 className="font-semibold">Courses</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Approved:</span>
                  <Badge variant="default">{stats?.totalCourses || 0}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Pending Approval:</span>
                  <Badge variant="outline">
                    {pendingStats.pendingCourseCount || 0}
                  </Badge>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Counted when status is "approved"<br/>
                  Shipping fee included in total
                </div>
              </div>
            </div>

            {/* PDFs */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-green-600" />
                <h4 className="font-semibold">PDFs</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Approved:</span>
                  <Badge variant="default">{stats?.totalPdfs || 0}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Pending Approval:</span>
                  <Badge variant="outline">
                    {pendingStats.pendingPdfCount || 0}
                  </Badge>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Counted when status is "approved"<br/>
                  Shipping fee included in total
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="h-5 w-5 text-purple-600" />
                <h4 className="font-semibold">Products</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Delivered:</span>
                  <Badge variant="default">{stats?.totalProducts || 0}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Pending Delivery:</span>
                  <Badge variant="outline">
                    {pendingStats.pendingProductCount || 0}
                  </Badge>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Counted when status is "delivered"<br/>
                  Shipping fee included in total
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Fee Note */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Truck className="h-4 w-4" />
              <span>
                <strong>Note:</strong> Shipping fees are included in the total spent amount. 
                Digital items (Courses & PDFs) typically have zero shipping fee, 
                while physical products include applicable shipping charges.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}