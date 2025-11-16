"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FileIcon, LockIcon, Search, Tag } from "lucide-react";
import { useGetPDFsQuery } from "@/redux/features/pdf/pdfApi";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAppSelector } from "@/redux/hooks";

const PdfHeroSection = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All PDFs");
  const [sortOption, setSortOption] = useState("Newest");

  const paths = pathname.split("/").filter(Boolean);
  const { data: pdfs, isLoading } = useGetPDFsQuery();

  const { user } = useAppSelector((state) => state.auth);

  // const labelMap: Record<string, string> = {
  //   "all-pdfs": "PDFs",
  //   category: "Category",
  //   math: "Math",
  //   english: "English",
  //   bangla: "Bangla",
  // };

  const handleBuyClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    pdfId: string,
    price: number
  ) => {
    if (!user) {
      e.preventDefault(); // stop Link navigation
      const redirectUrl = `/payment?type=pdf&id=${pdfId}&price=${price}`;
      router.push(`/auth/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  };

  const filteredPDFs = pdfs
    ?.filter((pdf: any) => {
      const matchesSearch = pdf.title
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === "All PDFs" ||
        pdf.category?.categoryName === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    ?.sort((a: any, b: any) => {
      if (sortOption === "Newest")
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      if (sortOption === "Oldest")
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      if (sortOption === "Popular") return b.downloadCount - a.downloadCount;
      return 0;
    });

  return (
    <div className="bg-gray-50 min-h-screen pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Breadcrumb */}
        {/* <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
          {paths.length === 0 ? (
            <span className="font-medium text-gray-700">Home</span>
          ) : (
            <>
              <span
                onClick={() => router.push("/")}
                className="hover:text-blue-600 cursor-pointer"
              >
                Home
              </span>
              {paths.map((segment, index) => {
                const isLast = index === paths.length - 1;
                const href = "/" + paths.slice(0, index + 1).join("/");
                return (
                  <div key={index} className="flex items-center gap-2">
                    <span>/</span>
                    {isLast ? (
                      <span className="font-medium text-gray-700">
                        {labelMap[segment] || segment}
                      </span>
                    ) : (
                      <span
                        onClick={() => router.push(href)}
                        className="hover:text-blue-600 cursor-pointer"
                      >
                        {labelMap[segment] || segment}
                      </span>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div> */}

        {/* Hero Section */}
        <div className="bg-[#2E3A59] text-white rounded-2xl px-6 py-12 text-center shadow-lg">
          <div className="inline-flex items-center gap-2 text-sm bg-white/10 px-4 py-1 rounded-full mb-3">
            <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
            <span>Our PDFs</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Best <span className="text-blue-400">PDFs</span> for your studies
          </h1>

          <p className="text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Premium PDFs created by our expert teachers to help you prepare for
            exams. Study anytime and boost your knowledge.
          </p>
        </div>

        {/* Filter/Search Bar */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          {/* <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full md:w-48 focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option>All PDFs</option>
            <option>Bangla</option>
            <option>English</option>
            <option>Math</option>
          </select> */}

          <div className="relative w-full md:flex-1">
            <Search
              className="absolute left-3 top-2.5 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search PDFs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full md:w-52 focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option>Newest</option>
            <option>Oldest</option>
            <option>Popular</option>
          </select> */}
        </div>

        {/* PDF Cards */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <p className="col-span-full text-center text-gray-500">
              Loading...
            </p>
          ) : filteredPDFs?.length ? (
            filteredPDFs?.map((pdf: any) => (
              <div
                key={pdf._id}
                className="bg-white rounded-2xl shadow hover:shadow-md transition p-4 flex flex-col"
              >
                <div className="relative w-full h-48 rounded-xl overflow-hidden mb-4">
                  <Image
                    src={pdf.category?.image || "/images/pdf-placeholder.png"}
                    alt={pdf.title}
                    fill
                    className="object-cover"
                  />
                </div>

                <h3 className="font-semibold text-lg mb-1 line-clamp-1">
                  {pdf.title}
                </h3>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                  {pdf.description || "This PDF has no detailed description."}
                </p>

                <div className="flex flex-col space-y-2 py-3">
                  <div className="flex items-center space-x-2">
                    <FileIcon size={16} className="text-blue-500" />
                    <p className="text-sm">PDF File</p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <LockIcon size={16} className="text-blue-500" />
                    <p className="text-sm">Secure Download</p>
                  </div>
                </div>

                <div className="mt-auto pt-3 border-t flex items-center justify-between">
                  <div className="flex items-center gap-1 text-blue-600 font-semibold">
                    <Tag size={16} />
                    <span>{pdf.price ? `৳${pdf.price}` : "Free"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/all-pdfs/${pdf?._id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-lg"
                    >
                      View Details
                    </Link>

                    <Link
                      href={{
                        pathname: "/payment",
                        query: { type: "pdf", id: pdf?._id, price: pdf?.price },
                      }}
                      onClick={(e) => handleBuyClick(e, pdf?._id, pdf?.price)}
                      className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded-lg"
                    >
                      Buy
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500">
              No PDFs found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfHeroSection;
