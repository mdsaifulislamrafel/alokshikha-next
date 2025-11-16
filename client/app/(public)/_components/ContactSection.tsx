"use client";

import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSendMessageMutation } from "@/redux/features/contact/contactApi";
import toast from "react-hot-toast";

const contactSchema = z.object({
  name: z.string().min(3, "Name is required").trim(),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Invalid phone number"),
  message: z.string().min(5, "Message is required"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function DashboardSection() {
  const [sendMessage, { isLoading: sending }] = useSendMessageMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      await sendMessage(data).unwrap();
      toast.success("Your message has been sent successfully");
      reset();
    } catch (error: any) {
      console.log(error?.data);
      toast.error(error.data?.data?.message || "Failed to send message");
    }
  };

  const stats = [
    { number: "900K+", label: "Subscribers", color: "text-red-500" },
    { number: "1900+", label: "Video Lectures", color: "text-blue-500" },
    { number: "80 Million+", label: "YouTube Views", color: "text-purple-500" },
    { number: "30+", label: "Teachers", color: "text-emerald-500" },
    { number: "Question Solutions", label: "Board Questions & Solutions", color: "text-amber-500" },
  ];

  return (
    <div className="w-full">
      {/* Stats Section */}
      <section className="bg-[#f2f8ff] pt-10 pb-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-white shadow-lg rounded-2xl p-6 flex flex-wrap justify-between items-center text-center">
            {stats.map((item, index) => (
              <div key={index} className="flex-1 min-w-[140px] py-4">
                <h3 className={`text-2xl font-bold ${item.color}`}>
                  {item.number}
                </h3>
                <p className="text-sm text-gray-700">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="w-full bg-[#eff6fe] flex justify-center items-center px-4 py-16">
        <div className="flex flex-col md:flex-row gap-8 w-full h-full max-w-6xl">
          {/* Left Card */}
          <Card className="bg-[#dff3f9] border-none md:w-2/5 w-full">
            <CardContent>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                Call us anytime
              </h2>
              <p className="text-gray-700 mb-6 leading-relaxed">
                Call now for inquiries about courses, classes, study, promo codes, or any other information.
              </p>

              <div className="mt-20">
                <div className="flex items-center gap-3 bg-white border border-gray-200 px-4 py-2 rounded-lg w-fit">
                  <Phone className="text-red-500 w-5 h-5" />
                  <span className="font-semibold text-red-500 text-lg">
                    01601929244
                  </span>
                </div>
                <p className="text-gray-500 mt-3 text-sm">
                  (10:00 AM to 10:00 PM)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Right Card */}
          <Card className="bg-[#dff3f9] border-none md:w-3/5 w-full">
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Share your feedback
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <Input
                    {...register("name")}
                    className="bg-white py-5 border border-black focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-0"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <Input
                    {...register("phone")}
                    className="bg-white py-5 border border-black focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Your Message</label>
                  <Textarea
                    {...register("message")}
                    className="bg-white py-7 border border-black focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                  {errors.message && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="bg-[#083d56] hover:bg-[#062d42] text-white px-6"
                >
                  {sending ? "Sending..." : "Send"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
