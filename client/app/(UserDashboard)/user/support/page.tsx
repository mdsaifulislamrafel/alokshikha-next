"use client"

import LoadingState from "@/components/shared/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetPaymentByIdQuery } from "@/redux/features/payment/paymentApi";
import { ISupport, useGetSupportsQuery } from "@/redux/features/support/supportApi"
import { useAppSelector } from "@/redux/hooks";
import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo } from "react";

export default function Support() {
    const {user} = useAppSelector((state) => state.auth)
   
    const {data: supportRes, isLoading: supporLoading} = useGetSupportsQuery();
    const supports = supportRes?.data || [];
    const {data: courses, isLoading} = useGetPaymentByIdQuery(user?._id ?? skipToken)
    const myCourses = courses?.filter((course) => course.itemType === "course" && course.status === "approved");
  

  const mySupportSession = supports.filter((support) =>
  myCourses?.some(
    (course) =>
      support.category._id === course.itemId._id && support.isActive === true
  )
);

function convertTo12Hour(time: string) {
  const [hourStr, minute] = time.split(":");
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${ampm}`;
}

// 🗓️ Format date and time in Bangla-friendly way
function formatDateTime(dateStr: Date) {
  const date = new Date(dateStr);
  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: true,
  });
}

if(supporLoading){
   <LoadingState />
}

  if (!mySupportSession || mySupportSession.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500 text-lg">
        ⚠️ কোনো সাপোর্ট সেশন পাওয়া যায়নি
      </div>
    );
  }

  return (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mySupportSession.map((session) => (
        <Card key={session._id} className="shadow-lg rounded-2xl border border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              {session.isActive ? (
                <span className="text-green-500">🟢 সাপোর্ট চালু আছে</span>
              ) : (
                <span className="text-red-500">🔴 সাপোর্ট বন্ধ</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-700">
            <p>
              <span className="font-semibold">× সেশন আইডি:</span>{" "}
              {session._id}
            </p>
            <p>
              <span className="font-semibold">📅 তৈরি হয়েছে:</span>{" "}
              {formatDateTime(session.createdAt)}
            </p>
            <p>
              <span className="font-semibold">⏰ সাপোর্ট সময়:</span>{" "}
              {convertTo12Hour(session.supportStartTime)} -{" "}
              {convertTo12Hour(session.supportEndTime)}
            </p>
            <p>
              <span className="font-semibold">✅ স্ট্যাটাস:</span>{" "}
              {session.isActive ? "সাপোর্ট চালু আছে" : "সাপোর্ট বন্ধ"}
            </p>

            {session.isActive && (
              <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm">
                  সাপোর্ট সেশন এখন উপলব্ধ। আপনি এখনই মিটিংয়ে যোগ দিতে পারেন।
                </p>
              </div>
            )}

            <div className="mt-4">
              <p className="font-semibold">🔗 মিটিং লিংক:</p>
              <a
                href={session.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-blue-600 hover:underline font-medium"
              >
                মিটিংয়ে যোগ দিন →
              </a>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
