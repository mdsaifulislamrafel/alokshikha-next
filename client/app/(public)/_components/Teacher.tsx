"use client";

import { useState } from "react";
import { useGetAllTeachersQuery } from "@/redux/features/teacher/teacherApi";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { ITeacher } from "@/redux/features/teacher/teacher.type";



export default function Teacher() {
  const { data: teachersRes, isLoading, isError } = useGetAllTeachersQuery();
  const [selectedTeacher, setSelectedTeacher] = useState<ITeacher | null>(null);

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-4/5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[150px] w-[150px] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center text-red-500 font-semibold">
        Failed to load teachers.
      </div>
    );
  }

  const teachers = teachersRes?.data || [];

  return (
    <section className="w-full py-12 flex flex-col items-center bg-gradient-to-b from-white to-blue-50">
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
        Meet Our Teachers
      </h2>

      <div className="w-[90%] md:w-[60%]">
        <Swiper
          modules={[Pagination, Autoplay]}
          spaceBetween={5}
          slidesPerView={2}
          pagination={{ clickable: true }}
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          breakpoints={{
             640: { slidesPerView: 2, spaceBetween: 12 }, // small devices
            768: { slidesPerView: 3, spaceBetween: 15 }, // medium devices
            1024: { slidesPerView: 5, spaceBetween: 20 }, // large devices ✅
          }}
          className="pb-10"
        >
          {teachers.map((teacher) => (
            <SwiperSlide key={teacher._id} className="flex">
              <Card
                onClick={() => setSelectedTeacher(teacher)}
                className="md:w-[200px] rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.05] transition-all duration-300 cursor-pointer bg-gradient-to-tr from-blue-100 to-white border border-blue-50 flex flex-col items-center justify-center text-center"
              >
                <img
                  src={teacher.image}
                  alt={teacher.name}
                  className="w-18 h-18 object-cover rounded-full border-2 border-white shadow-sm mb-2"
                />

                <CardHeader className=" w-full">
                  <CardTitle
                    className="text-[13px] font-semibold text-gray-800 truncate text-center w-full"
                  >
                    {teacher.name}
                  </CardTitle>
                </CardHeader>

                <CardContent className="-mt-4.5">
                  <p className="text-gray-600 text-[11px] font-medium text-center">
                    {teacher.subject}
                  </p>
                </CardContent>
              </Card>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Modal */}
      <Dialog
        open={!!selectedTeacher}
        onOpenChange={() => setSelectedTeacher(null)}
      >
        <DialogContent className="max-w-md rounded-2xl bg-gradient-to-tr from-white to-blue-50">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800 text-center">
              {selectedTeacher?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <img
              src={selectedTeacher?.image}
              alt={selectedTeacher?.name}
              className="w-36 h-36 object-cover rounded-full border-4 border-blue-100 shadow-lg"
            />
            <p className="text-gray-700 text-center text-sm">
              <span className="font-semibold">Subject:</span>{" "}
              {selectedTeacher?.subject}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
