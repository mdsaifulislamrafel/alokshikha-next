"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetPDFByIdQuery } from "@/redux/features/pdf/pdfApi";
import { useAppSelector } from "@/redux/hooks";
import { Calendar, CheckCircle2, Layers, ListTree } from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const PdfDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);

  const { data: pdf, isLoading } = useGetPDFByIdQuery(id ?? skipToken);

  const handleBuyClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    pdfId: string,
    price: number
  ) => {
    if (!user) {
      e.preventDefault();
      const redirectUrl = `/payment?type=pdf&id=${pdfId}&price=${price}`;
      router.push(`/auth/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="h-96 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!pdf) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        No information found.
      </div>
    );
  }

  const features = [
    "High-quality PDF document",
    "Detailed educational content",
    "Lifetime access",
    "Mobile & desktop support",
    pdf.fileSize,
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        {/* Left: Image Preview */}
        <Card className="overflow-hidden rounded-2xl shadow-md">
          <div className="relative w-full h-96 bg-gray-100">
            <Image
              src={pdf.category?.image || "/images/pdf-placeholder.png"}
              alt={pdf.title || "PDF Preview"}
              fill
              className="object-cover"
            />
          </div>
        </Card>

        {/* Right: Purchase Card */}
        <Card className="p-6 sticky top-24 shadow-lg border border-gray-200">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gray-900">
              ৳ {pdf.price || "—"}
            </CardTitle>
            <p className="text-gray-600 text-sm mt-1">{pdf.title}</p>
          </CardHeader>

          <CardContent>
            {/* Buy Button */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <Link
                href={{
                  pathname: "/payment",
                  query: { type: "pdf", id: pdf?._id, price: pdf?.price },
                }}
                onClick={(e) => handleBuyClick(e, pdf?._id, pdf?.price)}
                className="w-full sm:w-auto"
              >
                <Button
                  className="
                    w-full sm:w-auto 
                    text-lg font-semibold 
                    bg-gradient-to-r from-green-500 via-emerald-500 to-green-600 
                    hover:from-green-600 hover:to-emerald-600 
                    transition-all duration-300 ease-in-out
                    shadow-md hover:shadow-lg 
                    rounded-xl
                    flex items-center justify-center gap-2
                    px-6 py-5
                    text-white
                  "
                >
                  <CheckCircle2
                    size={20}
                    className="text-white animate-pulse"
                  />
                  Buy Now
                </Button>
              </Link>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-gray-900 font-semibold mb-3 text-base">
                What you'll get in this PDF:
              </h3>
              <ul className="space-y-2">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2 text-gray-700">
                    <CheckCircle2 className="text-green-500 mt-0.5" size={18} />
                    <span className="text-sm leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Description Section */}
      <div className="max-w-5xl mx-auto mt-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">{pdf.title}</h2>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Calendar size={16} /> {pdf.createdAt?.slice(0, 10) || "N/A"}
          </div>
          <div className="flex items-center gap-1">
            <Layers size={16} /> {pdf.fileSize || "0.11 MB"}
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-6 leading-relaxed">
          {pdf.description}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Badge
            variant="secondary"
            className="bg-purple-100 text-purple-700 px-3 py-1 flex items-center gap-1"
          >
            <Layers size={14} /> Category: {pdf.category?.name || "N/A"}
          </Badge>
          <Badge
            variant="secondary"
            className="bg-blue-100 text-blue-700 px-3 py-1 flex items-center gap-1"
          >
            <ListTree size={14} /> Subcategory: {pdf.subcategory?.name || "N/A"}
          </Badge>
        </div>
      </div>
    </div>
  );
};

export default PdfDetailPage;
