"use client";

import dynamic from "next/dynamic";
import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetFiltersQuery } from "@/redux/features/filter/filterApi";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

// ✅ Memoized for rendering optimization
function CategoriesComponent() {
  const { data: filterRes, isLoading } = useGetFiltersQuery(undefined, {
    // ✅ Avoid unnecessary re-fetching
    refetchOnMountOrArgChange: false,
    refetchOnReconnect: false,
    refetchOnFocus: false,
  });

  const filters = filterRes?.data || [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-[#0E3166]" />
      </div>
    );
  }

  return (
    <section className="w-full bg-[#F3F8FE] py-10 px-4 sm:px-6">
      {/* Title */}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E3166] text-center mb-8 sm:mb-10">
        Our Categories
      </h2>

      {/* Categories Grid */}
      <div className="w-full grid grid-cols-2 md:flex md:flex-wrap justify-center gap-3 sm:gap-4 md:gap-6">
        {filters.map((filter: any) => (
          <Link
            key={filter._id}
            href={`/courses?filter=${filter._id}`}
            className="block"
          >
            <Card className="group hover:-translate-y-1 transition-transform duration-300 shadow-sm hover:shadow-md rounded-xl sm:rounded-2xl border-none bg-white cursor-pointer w-full h-full">
              <CardContent className="flex items-center gap-2 sm:gap-4 p-3 sm:px-5 sm:py-6 w-full">
                {/* Icon */}
                <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center rounded-lg sm:rounded-xl group-hover:scale-105 transition-transform">
                  {filter.classImage ? (
                    <Image
                      src={filter.classImage}
                      alt={filter.subject || filter.className}
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      className="w-10 h-10 sm:w-14 sm:h-14 object-contain" // All images same size
                    />
                  ) : (
                    <span className="text-2xl sm:text-4xl">🎓</span> // Emoji size also adjusted
                  )}
                </div>

                {/* Text */}
                <div className="flex flex-col justify-center flex-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#0E3166] mb-0.5 sm:mb-1 truncate">
                    {filter.className}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-gray-600 leading-tight sm:leading-snug line-clamp-2">
                    লেকচার ভিডিও, লাইভ ক্লাস, প্রাইভেটনোট
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ✅ Memoize component to prevent re-renders
export default memo(CategoriesComponent);
