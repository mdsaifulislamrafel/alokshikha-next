"use client";

import { useState, useEffect } from "react";
import { useGetFiltersQuery } from "@/redux/features/filter/filterApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import { ICategory } from "@/redux/features/category/category.types";
import { IFilter } from "@/redux/features/filter/filterTypes";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  gtmViewCourseList,
  gtmFilterClick,
  gtmCourseCardClick,
} from "@/lib/gtm";

interface SelectedTags {
  [subject: string]: string;
}

interface VisibleCourses {
  [subject: string]: number;
}

export default function Course() {
  const { data: filterRes, isLoading } = useGetFiltersQuery();
  const [selectedTags, setSelectedTags] = useState<SelectedTags>({});
  const [visibleCourses, setVisibleCourses] = useState<VisibleCourses>({});

  // ✅ GTM: কোর্স লিস্ট লোড হলে dataLayer push
  useEffect(() => {
    if (!filterRes?.data) return;
    const filters: IFilter[] = filterRes.data;
    filters.forEach((filter) => {
      const categories = filter.categories || [];
      gtmViewCourseList({
        subject: filter.subject,
        courseIds: categories.map((c: ICategory) => c._id),
        courseNames: categories.map((c: ICategory) => c.name),
      });
    });
  }, [filterRes]);

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Skeleton className="h-10 w-64" />
      </div>
    );
  }

  const filters: IFilter[] = filterRes?.data || [];

  const handleFilterClick = (subject: string, tag: string): void => {
    // ✅ GTM: ফিল্টার ক্লিক ট্র্যাক
    gtmFilterClick({ subject, tag });

    setSelectedTags((prev) => ({
      ...prev,
      [subject]: tag,
    }));
    setVisibleCourses((prev) => ({
      ...prev,
      [subject]: 5,
    }));
  };

  const handleLoadMore = (subject: string): void => {
    setVisibleCourses((prev) => ({
      ...prev,
      [subject]: (prev[subject] || 5) + 5,
    }));
  };

  // ✅ GTM: কোর্স কার্ড ক্লিক ট্র্যাক
  const handleCourseCardClick = (course: ICategory, subject?: string): void => {
    gtmCourseCardClick({
      courseId: course._id,
      courseName: course.name,
      price: course.price,
      subject,
    });
  };

  const formatTags = (tags?: string[]): string[] => {
    if (!tags || !Array.isArray(tags)) return [];
    return tags
      .filter((tag) => tag && typeof tag === "string")
      .flatMap((tag) =>
        tag
          .replace(/[\[\]"]/g, "")
          .split(",")
          .map((t) => t.trim())
      )
      .filter(Boolean);
  };

  return (
    <div className="bg-[#F3F8FE]">
      <section className="py-10 md:w-[75%] mx-auto px-6 rounded-md">
        <h2 className="text-3xl font-extrabold text-[#0E3166] text-center mb-10">
          Our Courses
        </h2>

        <div className="space-y-16">
          {filters.map((filter: IFilter) => {
            const subject = filter.subject;
            const allTags = ["all", ...formatTags(filter.subjectTags)];
            const activeTag = selectedTags[subject] || "all";
            const currentVisibleCount = visibleCourses[subject] || 5;

            const filteredCourses: ICategory[] =
              activeTag === "all"
                ? filter.categories
                : filter.categories?.filter((course: ICategory) => {
                    if (
                      !course.searchTags ||
                      !Array.isArray(course.searchTags)
                    ) {
                      return false;
                    }
                    return course.searchTags.some(
                      (tag: string) =>
                        tag.toLowerCase().trim() ===
                        activeTag.toLowerCase().trim()
                    );
                  }) || [];

            const visibleCoursesList = filteredCourses.slice(
              0,
              currentVisibleCount
            );
            const hasMoreCourses = filteredCourses.length > currentVisibleCount;

            return (
              <div key={filter._id}>
                <h3 className="text-2xl font-bold text-[#0E3166] mb-4">
                  {subject}
                </h3>

                {/* Filter Buttons */}
                <Swiper
                  slidesPerView="auto"
                  spaceBetween={8}
                  breakpoints={{
                    640: { spaceBetween: 8 },
                    768: { spaceBetween: 10 },
                    1024: { spaceBetween: 12 },
                  }}
                  className="!px-1 mb-6"
                >
                  <SwiperSlide style={{ width: "auto" }}>
                    <Button
                      variant={activeTag === "all" ? "default" : "outline"}
                      className={`rounded-full px-6 py-2 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                        activeTag === "all"
                          ? "bg-[#0E3166] text-white hover:bg-[#0E3166]/90 shadow-lg scale-105"
                          : "border-2 border-[#0E3166] text-[#0E3166] hover:bg-[#0E3166]/10"
                      }`}
                      onClick={() => handleFilterClick(subject, "all")}
                    >
                      {subject} All
                    </Button>
                  </SwiperSlide>

                  {allTags
                    .filter((tag) => tag !== "all")
                    .map((tag: string) => (
                      <SwiperSlide key={tag} style={{ width: "auto" }}>
                        <Button
                          variant={activeTag === tag ? "default" : "outline"}
                          className={`rounded-full px-6 py-2 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                            activeTag === tag
                              ? "bg-[#0E3166] text-white hover:bg-[#0E3166]/90 shadow-lg scale-105"
                              : "border-2 border-[#0E3166] text-[#0E3166] hover:bg-[#0E3166]/10"
                          }`}
                          onClick={() => handleFilterClick(subject, tag)}
                        >
                          {tag.toUpperCase()}
                        </Button>
                      </SwiperSlide>
                    ))}
                </Swiper>

                {/* Mobile View */}
                <div className="block md:hidden">
                  {visibleCoursesList?.length ? (
                    visibleCoursesList.map((course: ICategory) => (
                      <Card
                        key={course._id}
                        className="overflow-hidden rounded-md shadow-md hover:shadow-xl transition-all h-[160px] mb-8"
                      >
                        {/* ✅ GTM: onClick handler যোগ করা হয়েছে */}
                        <Link
                          href={`/courseDetails/${course._id}`}
                          onClick={() => handleCourseCardClick(course, subject)}
                        >
                          <div className="flex -mt-6 ml-2">
                            <img
                              src={course.image}
                              alt={course.name}
                              className="w-[180px] h-[150px] object-cover"
                            />

                            <div className="flex-1 p-2">
                              <div className="flex flex-wrap gap-2">
                                {course.searchTags.map(
                                  (tag: string, index: number) => (
                                    <span
                                      key={index}
                                      className="px-1 py-1 bg-gray-200 rounded text-[8px]"
                                    >
                                      {tag}
                                    </span>
                                  )
                                )}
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
                                  className="bg-yellow-400 w-[120px] hover:bg-yellow-500 text-[#0E3166] font-semibold"
                                >
                                  View Details <ArrowRight />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </Link>
                      </Card>
                    ))
                  ) : (
                    <div className="w-full py-10">
                      <p className="text-gray-500 text-center">
                        Not Courses Found
                      </p>
                    </div>
                  )}

                  {hasMoreCourses && (
                    <div className="flex justify-center mt-6">
                      <Button
                        onClick={() => handleLoadMore(subject)}
                        className="bg-[#0E3166] text-white hover:bg-[#0E3166]/90"
                      >
                        View All Courses (
                        {filteredCourses.length - currentVisibleCount} more)
                      </Button>
                    </div>
                  )}
                </div>

                {/* Desktop View */}
                <div className="hidden md:block relative">
                  <Swiper
                    spaceBetween={20}
                    slidesPerView={1}
                    modules={[Navigation, Autoplay]}
                    navigation={{
                      nextEl: `.swiper-button-next-${filter._id}`,
                      prevEl: `.swiper-button-prev-${filter._id}`,
                    }}
                    autoplay={{
                      delay: 3000,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }}
                    loop={true}
                    breakpoints={{
                      640: { slidesPerView: 2 },
                      768: { slidesPerView: 3 },
                      1024: { slidesPerView: 4 },
                    }}
                  >
                    {filteredCourses?.length ? (
                      filteredCourses.map((course: ICategory) => (
                        <SwiperSlide key={course._id}>
                          <Card className="overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-all h-full flex flex-col">
                            {/* ✅ GTM: onClick handler যোগ করা হয়েছে */}
                            <Link
                              href={`/courseDetails/${course._id}`}
                              onClick={() =>
                                handleCourseCardClick(course, subject)
                              }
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
                                  {course.searchTags.map(
                                    (tag: string, index: number) => (
                                      <span
                                        key={index}
                                        className="flex-shrink-0 px-2 py-1 bg-gray-200 rounded text-sm whitespace-nowrap"
                                        style={{ minWidth: "max-content" }}
                                      >
                                        {tag}
                                      </span>
                                    )
                                  )}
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
                                    বিস্তারিত দেখুন <ArrowRight />
                                  </Button>
                                </CardContent>
                              </div>
                            </Link>
                          </Card>
                        </SwiperSlide>
                      ))
                    ) : (
                      <SwiperSlide>
                        <div className="w-full py-10">
                          <p className="text-gray-500 text-center">
                            কোনো কোর্স পাওয়া যায়নি
                          </p>
                        </div>
                      </SwiperSlide>
                    )}
                  </Swiper>

                  <button
                    className={`swiper-button-prev-${filter._id} absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white text-[#0E3166] w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 -ml-5`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <button
                    className={`swiper-button-next-${filter._id} absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white text-[#0E3166] w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 -mr-5`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <style jsx global>{`
        .swiper-slide {
          height: auto;
        }
        .swiper-slide > div {
          height: 100%;
        }
      `}</style>
    </div>
  );
}