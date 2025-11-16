"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Video, Wallet } from "lucide-react";

const features = [
  {
    id: 1,
    icon: GraduationCap,
    title: "Experienced Teachers",
    description:
      "Get 100% prepared for exams with experienced teachers through regular live and support classes.",
  },
  {
    id: 2,
    icon: Video,
    title: "Best Content",
    description:
      "A multidimensional study plan featuring video lectures, assignments, and live classes.",
  },
  {
    id: 3,
    icon: Wallet,
    title: "Affordable Cost",
    description:
      "Access more course materials and study support than expected at an affordable price.",
  },
];

export default function WhyEnroll() {
  return (
    <section className="w-full bg-[#e0f4f9] pt-20 pb-32">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#0d3b66] mb-10">
          Why Enroll in ALOK SHIKHA Courses?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ id, icon: Icon, title, description }) => (
            <Card
              key={id}
              className="bg-white border-none shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              <CardHeader>
                <div className="flex justify-center mb-3">
                  <div className="bg-[#eff6fe] p-4 rounded-full">
                    <Icon className="w-10 h-10 text-purple-800" />
                  </div>
                </div>
                <CardTitle className="text-xl font-semibold text-[#0d3b66]">
                  {title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
