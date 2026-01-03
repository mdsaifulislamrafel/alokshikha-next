"use client";

import { useGetBannerQuery } from "@/redux/features/banner/bannerApi";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function Banner() {
  const { data } = useGetBannerQuery();
  const banners = data?.data || [];

  return (
    <div className="w-full bg-[#eff6fe] flex justify-center py-8 relative">
      {banners?.length > 0 ? (
        <div className="overflow-hidden w-[90%] sm:w-[600px] md:w-[700px] lg:w-[1100px] rounded-sm relative">
          {/* Navigation Buttons */}
          <button className="swiper-button-prev absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition">
            <ChevronLeft size={20} className="text-white" />
          </button>
          <button className="swiper-button-next absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/60 text-white p-2 rounded-full transition">
            <ChevronRight size={20} className="text-white" />
          </button>

          {/* Swiper */}
          <Swiper
            modules={[Autoplay, EffectFade, Navigation]}
            navigation={{
              nextEl: ".swiper-button-next",
              prevEl: ".swiper-button-prev",
            }}
            effect="fade"
            loop
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            fadeEffect={{
              crossFade: true,
            }}
            className="w-full h-[250px] sm:h-[300px] md:h-[350px] lg:h-[470px]"
          >
            {banners.map((banner: any, idx: number) => (
              <SwiperSlide key={idx}>
                <div className="relative w-full h-full">
                  {/* লিংক আনকমেন্ট করুন এবং ডেটা ভ্যালিডেশন যোগ করুন */}
                  <Link
                    href={
                      banner?.bannerCategory?._id
                        ? `/courseDetails/${banner.bannerCategory._id}`
                        : "#" // ফallback হিসেবে hash ব্যবহার
                    }
                    className="block w-full h-full"
                  >
                    <Image
                      src={banner.bannerImage}
                      alt={`Banner ${idx + 1}`}
                      quality={100}
                      sizes="(max-width: 640px) 100vw,
       (max-width: 1024px) 90vw,
       1100px"
                      fill
                      className="object-cover transition-opacity duration-700 ease-in-out cursor-pointer"
                      priority={idx === 0}
                    />
                  </Link>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      ) : (
        <div className="h-[250px] flex items-center justify-center text-gray-500">
          No banners found
        </div>
      )}
    </div>
  );
}
