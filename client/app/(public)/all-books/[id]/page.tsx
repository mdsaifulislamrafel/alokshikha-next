"use client";

import Image from "next/image";
import { Calendar, CheckCircle2, Layers, ListTree, ShoppingBasket, ShoppingCart, User } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetBookByIdQuery } from "@/redux/features/book/bookApi";
import Link from "next/link";
import { useAppSelector } from "@/redux/hooks";

const BookDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: bookRes, isLoading } = useGetBookByIdQuery(id ?? skipToken);
  const book = bookRes?.data || null;
  const { user } = useAppSelector((state) => state.auth);

  const handleBuyClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    bookId: string,
    price: number
  ) => {
    if (!user) {
      e.preventDefault(); // stop Link navigation
      const redirectUrl = `/payment?type=book&id=${bookId}&price=${price}`;
      router.push(`/auth/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );
  }

  if (!book)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        No information found.
      </div>
    );

  // ✅ Dynamic feature list
  const features = [
    "High-quality Products",
    "Detailed educational content",
    "Secure processing",
    "Delivery across Bangladesh",
    book.pageCount ? `${book.pageCount} pages` : undefined,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        {/* ✅ Left: Image Preview */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="relative w-full h-96 rounded-t-xl overflow-hidden">
            <Image
              src={book.image || "/images/book-placeholder.png"}
              alt={book.name || "Book Preview"}
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* ✅ Right: Purchase Card */}
        <div className="bg-white rounded-xl shadow p-6 sticky top-24">
          {/* Price */}
          <div className="text-center mb-5">
            <h2 className="text-3xl font-bold text-gray-900">
              {book?.price ? `৳${book.price}` : "Free"}
            </h2>
            {/* <p className="text-gray-600 text-base mt-1">Hardcover Products with delivery</p> */}
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <Link
              href={{
                pathname: "/payment",
                query: { type: "book", id: book?.id, price: book?.price },
              }}
              onClick={(e) => handleBuyClick(e, book?.id, book?.price)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
            >
              Buy this Product
            </Link>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-gray-900 font-semibold mb-3 text-base">
              What you will get from this Products:
            </h3>
            <ul className="space-y-2">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-gray-700"
                >
                  <CheckCircle2 className="text-blue-500 mt-0.5" size={18} />
                  <span className="text-sm leading-relaxed">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ✅ Book Info Section */}
      <div className="max-w-5xl mx-auto mt-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          {book.title}
        </h2>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Calendar size={16} /> Published: {book.createdAt?.slice(0, 10) || "N/A"}
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-6 leading-relaxed">
          {book.description || "Detailed description of this book will be available soon."}
        </p>

        {/* <div className="flex flex-wrap items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm flex items-center gap-1">
            <Layers size={14} /> Category: {book.category?.name || "N/A"}
          </span>
          <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm flex items-center gap-1">
            <ListTree size={14} /> Subcategory: {book.subcategory?.name || "N/A"}
          </span>
        </div> */}
      </div>
    </div>
  );
};

export default BookDetailPage;
