"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useGetFiltersQuery } from "@/redux/features/filter/filterApi";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { gtmSubjectTabClick, gtmCourseCardClick } from "@/lib/gtm";

export default function Course() {
  const { data: filterRes, isLoading } = useGetFiltersQuery();
  const searchParams = useSearchParams();
  const filterId = searchParams.get("filter");

  const [activeSubject, setActiveSubject] = useState("all");

  useEffect(() => {
    if (filterId && filterRes?.data) {
      const filter = filterRes.data.find((f: any) => f._id === filterId);
      if (filter) {
        setActiveSubject(filter.subject.trim());
      }
    }
  }, [filterId, filterRes]);

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Skeleton className="h-10 w-64" />
      </div>
    );
  }

  const filters = filterRes?.data || [];

  const courses = useMemo(() => {
    const filtered =
      activeSubject === "all"
        ? filters.flatMap((filter: any) => filter.categories || [])
        : filters.find((f: any) => f.subject.trim() === activeSubject.trim())
            ?.categories || [];

    const seenIds = new Set();
    return filtered.filter((course: any) => {
      if (seenIds.has(course._id)) return false;
      seenIds.add(course._id);
      return true;
    });
  }, [activeSubject, filters]);

  // ✅ GTM: Subject ট্যাব ক্লিক হ্যান্ডলার
  const handleSubjectClick = (subject: string, isAll = false) => {
    gtmSubjectTabClick({ subject, isAll });
    setActiveSubject(isAll ? "all" : subject.trim());
  };

  // ✅ GTM: কোর্স কার্ড ক্লিক হ্যান্ডলার
  const handleCourseCardClick = (course: any) => {
    gtmCourseCardClick({
      courseId: course._id,
      courseName: course.name,
      price: course.price,
      subject: activeSubject,
    });
  };

  return (
    <div className="bg-[#F3F8FE] min-h-screen">
      <section className="pb-10 md:w-full mx-auto px-4 md:px-6">

        {/* Subject Filter Tabs */}
        <div className="sticky top-[80px] md:top-[80px] z-40 bg-[#F3F8FE] pt-4 pb-6 -mx-4 px-4 md:-mx-6 md:px-6 shadow-sm mt-4">
          <Swiper
            slidesPerView="auto"
            spaceBetween={8}
            breakpoints={{
              640: { spaceBetween: 8 },
              768: { spaceBetween: 10 },
              1024: { spaceBetween: 12 },
            }}
            className="!px-1"
          >
            <SwiperSlide style={{ width: "auto" }}>
              {/* ✅ GTM: All Courses বাটনে handleSubjectClick */}
              <Button
                variant={activeSubject === "all" ? "default" : "outline"}
                className={`rounded-full px-6 py-2 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                  activeSubject === "all"
                    ? "bg-[#0E3166] text-white hover:bg-[#0E3166]/90 shadow-lg scale-105"
                    : "border-2 border-[#0E3166] text-[#0E3166] hover:bg-[#0E3166]/10"
                }`}
                onClick={() => handleSubjectClick("all", true)}
              >
                All Courses
              </Button>
            </SwiperSlide>

            {filters.map((filter: any) => (
              <SwiperSlide key={filter._id} style={{ width: "auto" }}>
                {/* ✅ GTM: Subject বাটনে handleSubjectClick */}
                <Button
                  variant={
                    activeSubject.trim() === filter.subject.trim()
                      ? "default"
                      : "outline"
                  }
                  className={`rounded-full px-6 py-2 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                    activeSubject.trim() === filter.subject.trim()
                      ? "bg-[#0E3166] text-white hover:bg-[#0E3166]/90 shadow-lg scale-105"
                      : "border-2 border-[#0E3166] text-[#0E3166] hover:bg-[#0E3166]/10"
                  }`}
                  onClick={() => handleSubjectClick(filter.subject)}
                >
                  {filter.className}
                </Button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Courses Display */}
        <div className="mt-6" key={activeSubject}>
          {courses?.length ? (
            <>
              {/* Mobile View */}
              <div className="block md:hidden space-y-4">
                {courses.map((course: any) => (
                  <Card
                    key={course._id}
                    className="overflow-hidden rounded-md shadow-md hover:shadow-xl transition-all h-[160px]"
                  >
                    {/* ✅ GTM: কোর্স কার্ড ক্লিক */}
                    <Link
                      href={`/courseDetails/${course._id}`}
                      onClick={() => handleCourseCardClick(course)}
                    >
                      <div className="flex -mt-6 ml-2">
                        <img
                          src={course.image}
                          alt={course.name}
                          className="w-[180px] h-[150px] object-cover"
                        />
                        <div className="flex-1 p-2">
                          <div className="flex flex-wrap gap-2">
                            {course.searchTags?.map((tag: string, index: number) => (
                              <span
                                key={index}
                                className="px-1 py-1 bg-gray-200 rounded text-[8px]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <CardTitle className="text-sm font-bold text-[#0E3166] line-clamp-2">
                            {course.name}
                          </CardTitle>
                          <p className="text-sm text-gray-600 line-clamp-2 mb-1 w-[125px]">
                            {course.description}
                          </p>
                          <div className="flex justify-end items-center">
                            <Button
                              size="sm"
                              className="bg-yellow-400 w-[140px] hover:bg-yellow-500 text-[#0E3166] font-semibold"
                            >
                              View Details <ArrowRight />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </Card>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {courses.map((course: any) => (
                  <Card
                    key={course._id}
                    className="overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-all h-full flex flex-col cursor-pointer"
                  >
                    {/* ✅ GTM: কোর্স কার্ড ক্লিক */}
                    <Link
                      href={`/courseDetails/${course._id}`}
                      onClick={() => handleCourseCardClick(course)}
                    >
                      <img
                        src={course.image}
                        alt={course.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="flex-1 p-4 flex flex-col">
                        <div
                          className="flex w-full gap-2 overflow-x-auto max-w-full mb-3"
                          style={{
                            scrollbarWidth: "thin",
                            msOverflowStyle: "auto",
                          }}
                        >
                          {course.searchTags.map((tag: string, index: number) => (
                            <span
                              key={index}
                              className="flex-shrink-0 px-2 py-1 bg-gray-200 rounded text-sm whitespace-nowrap"
                              style={{ minWidth: "max-content" }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <CardHeader className="flex-grow-0">
                          <CardTitle className="text-lg font-bold text-[#0E3166] line-clamp-2">
                            {course.name}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-between flex-grow">
                          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                            {course.description?.slice(0, 100)}...
                          </p>
                          <Button
                            size="sm"
                            className="bg-yellow-400 w-[140px] hover:bg-yellow-500 text-[#0E3166] font-semibold mt-auto"
                          >
                            View Details <ArrowRight />
                          </Button>
                        </CardContent>
                      </div>
                    </Link>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <div className="w-full py-20 text-center text-gray-500">
              No courses found for{" "}
              {activeSubject === "all" ? "any subject" : activeSubject}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}