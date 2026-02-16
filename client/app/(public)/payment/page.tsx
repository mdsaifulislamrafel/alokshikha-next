"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import {
  getAllDivisions,
  getCitiesByDistrict,
  getDistrictsByDivision,
} from "./_helpers/locationData";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useGetShippingFeeQuery } from "@/redux/features/shippingFee/shippingFeeApi";
import { useCreatePaymentMutation } from "@/redux/features/payment/paymentApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import LoadingState from "@/components/shared/LoadingState";
import { HandCoins } from "lucide-react";

// ✅ Dynamic Zod Schema
const getPaymentFormSchema = (type: string | null, method: string) =>
  z
    .object({
      paymentNumber: z.string().optional(),
      bankAccountNumber: z.string().optional(),
      transactionId: z.string().optional(),
      address: z.string().optional(),
      division: z.string().optional(),
      district: z.string().optional(),
      city: z.string().optional(),
      phone: z
        .string()
        .regex(/^01[3-9]\d{8}$/, "মোবাইল নাম্বার সঠিক নয়")
        .optional(),
    })
    .superRefine((data, ctx) => {
      const isBook = type === "book";
      const isBank = method === "bank";
      const isCash = method === "cash";

      if (isBook) {
        if (!data.address)
          ctx.addIssue({
            code: "custom",
            path: ["address"],
            message: "ঠিকানা প্রয়োজন",
          });
        if (!data.division)
          ctx.addIssue({
            code: "custom",
            path: ["division"],
            message: "বিভাগ প্রয়োজন",
          });
        if (!data.district)
          ctx.addIssue({
            code: "custom",
            path: ["district"],
            message: "জেলা প্রয়োজন",
          });
        if (!data.city)
          ctx.addIssue({
            code: "custom",
            path: ["city"],
            message: "শহর/উপজেলা প্রয়োজন",
          });
        if (!data.phone)
          ctx.addIssue({
            code: "custom",
            path: ["phone"],
            message: "মোবাইল নাম্বার প্রয়োজন",
          });
      }

      if (!isCash) {
        if (isBank) {
          if (!data.bankAccountNumber)
            ctx.addIssue({
              code: "custom",
              path: ["bankAccountNumber"],
              message: "ব্যাংক একাউন্ট নাম্বার প্রয়োজন",
            });
        } else {
          if (!data.paymentNumber)
            ctx.addIssue({
              code: "custom",
              path: ["paymentNumber"],
              message: "পেমেন্ট নাম্বার প্রয়োজন",
            });
        }
      }
    });

// ✅ Payment Methods + Instructions
const paymentMethods = [
  {
    id: "bkash",
    name: "বিকাশ (bKash)",
    icon: "📱",
    color: "bg-pink-500",
    lightColor: "bg-pink-50",
    borderColor: "border-pink-400",
    darkBorderColor: "dark:border-pink-800",
    instructions: `
bKash পেমেন্ট করার নিয়ম:
1. *247# ডায়াল করুন
2. Send Money অপশন সিলেক্ট করুন
3. নাম্বার: 01819271307
4. রেফারেন্স হিসেবে আপনার নাম লিখুন
5. পেমেন্ট শেষে ট্রানজেকশন আইডি দিন।
`,
  },
  {
    id: "nagad",
    name: "নগদ (Nagad)",
    icon: "📲",
    color: "bg-orange-500",
    lightColor: "bg-orange-50",
    borderColor: "border-orange-400",
    darkBorderColor: "dark:border-orange-800",
    instructions: `
Nagad পেমেন্ট করার নিয়ম:
1. *167# ডায়াল করুন
2. "Send Money" অপশন সিলেক্ট করুন
3. নাম্বার: 01819271307
4. রেফারেন্স হিসেবে আপনার নাম লিখুন
5. পেমেন্ট শেষে ট্রানজেকশন আইডি দিন।
`,
  },
  //   {
  //     id: "rocket",
  //     name: "রকেট (Rocket)",
  //     icon: "🚀",
  //     color: "bg-purple-500",
  //     lightColor: "bg-purple-50",
  //     borderColor: "border-purple-400",
  //     darkBorderColor: "dark:border-purple-800",
  //     instructions: `
  // Rocket পেমেন্ট করার নিয়ম:
  // 1. *322# ডায়াল করুন
  // 2. "Payment" অপশন সিলেক্ট করুন
  // 3. মার্চেন্ট নাম্বার: 01712345678
  // 4. রেফারেন্স হিসেবে আপনার নাম লিখুন
  // 5. পেমেন্ট শেষে ট্রানজেকশন আইডি দিন।
  // `,
  //   },
  //   {
  //     id: "bank",
  //     name: "ব্যাংক ট্রান্সফার (Bank)",
  //     icon: "🏦",
  //     color: "bg-blue-500",
  //     lightColor: "bg-blue-50",
  //     borderColor: "border-blue-400",
  //     darkBorderColor: "dark:border-blue-800",
  //     instructions: `
  // ব্যাংক ট্রান্সফার করার নিয়ম:
  // 1. ব্যাংক: Dutch-Bangla Bank Limited (DBBL)
  // 2. একাউন্ট নাম: Tech Solutions Ltd
  // 3. একাউন্ট নাম্বার: 1234567890123
  // 4. পেমেন্ট সম্পন্ন হলে রেফারেন্স নাম্বার দিন।
  // `,
  //   },
];

export default function Payment() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  const price = Number(searchParams.get("price")) || 0;

  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");

  const { data: shippingFeeRes, isLoading: loadingFee } =
    useGetShippingFeeQuery();
  const defaultFee = { shippingFee: 60, shippingFeeOutside: 120 };
  const shippingFee = shippingFeeRes?.data || defaultFee;

  const deliveryFee =
    type === "book"
      ? district === "Dhaka"
        ? shippingFee.shippingFee
        : shippingFee.shippingFeeOutside
      : 0;

  const total = type === "book" ? price + deliveryFee : price;

  const schema = useMemo(
    () => getPaymentFormSchema(type, paymentMethod),
    [type, paymentMethod],
  );
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const [createPayment, { isLoading: creating }] = useCreatePaymentMutation();

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      if (!id || !type) return toast.error("Missing item ID or type");

      const payload: any = {
        itemId: id,
        paymentMethod,
        price: total,
        shippingFee: deliveryFee,
        itemType: type,
      };

      if (paymentMethod !== "cash") {
        if (paymentMethod === "bank") {
          payload.bankAccountNumber = data.bankAccountNumber;
        } else {
          payload.paymentNumber = data.paymentNumber;
        }

        if (data.transactionId) payload.transactionId = data.transactionId;
      }

      if (type === "book") {
        payload.shippingInfo = {
          address: data.address!,
          division: data.division!,
          district: data.district!,
          city: data.city!,
          phone: data.phone!,
        };
      }
      console.log(payload);
      await createPayment(payload).unwrap();
      toast.success("Payment successful!");
      reset();
      router.push("/");
    } catch (error: any) {
      toast.error(error?.data?.message || "Payment failed. Please try again.");
    }
  };

  const currentMethod = paymentMethods.find((m) => m.id === paymentMethod);

  if (loadingFee) return <LoadingState />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-lg mx-auto bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md space-y-6">
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white mb-4">
          পেমেন্ট করুন
        </h2>

        {/* Payment Info Box */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 dark:from-amber-900/20 dark:to-yellow-900/20 dark:border-amber-800/50 rounded-xl p-6 shadow-sm">
          <div className="flex flex-col">
            <span className="font-medium text-amber-800 dark:text-amber-300 text-lg">
              পেমেন্ট নিশ্চিত করার নাম্বার :
            </span>
            <span className="text-xl font-bold text-amber-900 dark:text-amber-200 mt-1">
              01819271307
            </span>

            <span className="font-bold my-2 text-cyan-400 text-md">
              মোট টাকার পরিমান : <span className="text-2xl">৳ {total}</span>
            </span>

            {type === "book" && (
              <span className="font-bold my-2 text-cyan-400 text-sm">
                *শিপিং চার্জ : <span>৳ {deliveryFee}</span>
              </span>
            )}

            <span className="text-sm text-amber-700 dark:text-amber-400 mt-2">
              পেমেন্ট করার আগে এই নাম্বারে কল করে নিশ্চিত করুন।
            </span>
          </div>
        </div>

        {/* Payment Method Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {paymentMethods.map((m) => (
            <button
              key={m.id}
              onClick={() => setPaymentMethod(m.id)}
              type="button"
              className={`flex flex-col items-center justify-center border rounded-lg p-3 transition-all duration-200 ${
                paymentMethod === m.id
                  ? `${m.color} text-white scale-105`
                  : `${m.lightColor} ${m.borderColor} dark:${m.darkBorderColor}`
              }`}
            >
              <span className="text-2xl">{m.icon}</span>
              <span className="text-sm mt-1">{m.name}</span>
            </button>
          ))}
          {type === "book" && (
            <button
              onClick={() => setPaymentMethod("cash")}
              type="button"
              className={`flex flex-col items-center justify-center border rounded-lg p-3 transition-all duration-200 ${
                paymentMethod === "cash"
                  ? `bg-blue-500 text-white scale-105`
                  : `bg-blue-50 border-blue-400 dark:border-blue-800`
              }`}
            >
              <span className="text-2xl">
                <HandCoins size={36} />
              </span>
              <span className="text-sm mt-1">Cash on Delivery</span>
            </button>
          )}
        </div>

        {/* Dynamic Instructions */}
        {currentMethod && currentMethod.id !== "cash" && (
          <div
            className={`border ${currentMethod.borderColor} dark:${currentMethod.darkBorderColor} ${currentMethod.lightColor} rounded-xl p-5 shadow-sm`}
          >
            <h3 className="font-semibold text-lg mb-3">
              💡 {currentMethod.name} পেমেন্ট নির্দেশনা:
            </h3>
            <pre className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-200">
              {currentMethod.instructions}
            </pre>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Payment Number / Bank Account */}
          {paymentMethod !== "cash" && (
            <>
              <div>
                <Label>
                  {paymentMethod === "bank"
                    ? "ব্যাংক একাউন্ট নাম্বার *"
                    : "পেমেন্ট নাম্বার *"}
                </Label>
                <Input
                  {...register(
                    paymentMethod === "bank"
                      ? "bankAccountNumber"
                      : "paymentNumber",
                  )}
                  placeholder={
                    paymentMethod === "bank"
                      ? "ব্যাংক একাউন্ট নাম্বার লিখুন"
                      : "পেমেন্ট নাম্বার লিখুন"
                  }
                />
                <p className="text-red-500 text-sm">
                  {errors.bankAccountNumber?.message ||
                    errors.paymentNumber?.message}
                </p>
              </div>

              <div>
                <Label>
                  {paymentMethod === "bank"
                    ? "রেফারেন্স নাম্বার (ঐচ্ছিক)"
                    : "ট্রানজেকশন আইডি (ঐচ্ছিক)"}
                </Label>
                <Input {...register("transactionId")} />
              </div>
            </>
          )}

          {/* Shipping Info (if book) */}
          {type === "book" && (
            <>
              <div>
                <Label>Division *</Label>
                <Select
                  onValueChange={(v) => {
                    setDivision(v);
                    setDistrict("");
                    setCity("");
                    setValue("division", v);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select division" />
                  </SelectTrigger>
                  <SelectContent>
                    {getAllDivisions().map((div) => (
                      <SelectItem key={div} value={div}>
                        {div}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-red-500 text-sm">
                  {errors.division?.message}
                </p>
              </div>

              <div>
                <Label>District *</Label>
                <Select
                  disabled={!division}
                  onValueChange={(v) => {
                    setDistrict(v);
                    setCity("");
                    setValue("district", v);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {getDistrictsByDivision(division).map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-red-500 text-sm">
                  {errors.district?.message}
                </p>
              </div>

              <div>
                <Label>City / Upazila *</Label>
                <Select
                  disabled={!district}
                  onValueChange={(v) => {
                    setCity(v);
                    setValue("city", v);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select city/upazila" />
                  </SelectTrigger>
                  <SelectContent>
                    {getCitiesByDistrict(division, district).map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-red-500 text-sm">{errors.city?.message}</p>
              </div>

              <div>
                <Label>ঠিকানা *</Label>
                <Textarea
                  {...register("address")}
                  placeholder="সম্পূর্ণ ঠিকানা"
                />
                <p className="text-red-500 text-sm">
                  {errors.address?.message}
                </p>
              </div>

              <div>
                <Label>মোবাইল নাম্বার *</Label>
                <Input {...register("phone")} placeholder="01XXXXXXXXX" />
                <p className="text-red-500 text-sm">{errors.phone?.message}</p>
              </div>
            </>
          )}

          <Button
            type="submit"
            disabled={creating}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
          >
            {creating ? "নিশ্চিত হচ্ছে..." : "নিশ্চিত করুন"}
          </Button>
        </form>
      </div>
    </div>
  );
}
