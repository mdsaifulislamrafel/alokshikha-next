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
    <div className="w-full bg-[#eff6fe] flex justify-center py-6">
      {banners.length > 0 ? (
        <div className="relative w-[95%] max-w-[1200px]">
          
          {/* Aspect Ratio Wrapper */}
          <div className="relative w-full aspect-[1920/738] rounded-md overflow-hidden bg-white">

            {/* Navigation Overlay (FIXED CENTER) */}
            <div className="pointer-events-none absolute inset-0 z-20 grid grid-cols-2 items-center">
              <div className="flex justify-start pl-3 pointer-events-auto">
                <button className="swiper-button-prev bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition">
                  <ChevronLeft size={20} />
                </button>
              </div>
              <div className="flex justify-end pr-3 pointer-events-auto">
                <button className="swiper-button-next bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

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
              fadeEffect={{ crossFade: true }}
              className="w-full h-full"
            >
              {banners.map((banner: any, idx: number) => (
                <SwiperSlide key={idx}>
                  <Link
                    href={
                      banner?.bannerCategory?._id
                        ? `/courseDetails/${banner.bannerCategory._id}`
                        : "#"
                    }
                    className="block w-full h-full"
                  >
                    <Image
                      src={banner.bannerImage}
                      alt={`Banner ${idx + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 1200px"
                      className="object-contain md:object-cover"
                      priority={idx === 0}
                    />
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

          </div>
        </div>
      ) : (
        <div className="h-[200px] flex items-center justify-center text-gray-500">
          No banners found
        </div>
      )}
    </div>
  );
}
