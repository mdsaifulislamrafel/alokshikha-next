"use client";

import { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-hot-toast";
import { useVerifyOTPMutation, useVerifyOtpMutation } from "@/redux/features/auth/authApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const OtpVerificationRegister = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const id = searchParams.get("id")?.toString();
  const path = searchParams.get("path")?.toString();
 

  const [otp, setOtp] = useState(["", "", "", ""]);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [verifyOtp, { isLoading }] = useVerifyOtpMutation();
  const [verifyOTP, {isLoading: otpLoading}] = useVerifyOTPMutation();

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      if (newOtp[index]) {
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleSubmit = async () => {
    if (!id) {
      toast.error("Invalid or missing user ID");
      return;
    }
    const code = otp.join("");
    if (code.length !== 4) {
      toast.error("Invalid OTP");
      return;
    }

    try {
     
      if(path === "forgot-password"){
          const res = await verifyOTP({id, otp:code}).unwrap();
          const {userId, forgotPassword} = res.data;
             if(forgotPassword){
          const searchParams = new URLSearchParams();
          searchParams.set("id", userId);
          toast.success(res.data.message);
          router.push(`/auth/reset-password?${searchParams.toString()}`)
      }
      }else{
           const res = await verifyOtp({ id, code }).unwrap();
      
   
            toast.success("Account verified successfully. Please sign in.");
            router.push("/auth/login");
      }
    
    } catch (err: any) {
      toast.error(err?.data?.message || "OTP verification failed");
      console.error(err);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-muted px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-xl p-6">
        <CardContent>
          <h2 className="text-2xl font-semibold text-center mb-2">
            Verify OTP
          </h2>
          <p className="text-center text-muted-foreground mb-6">
            Enter the 4-digit code sent to{" "}
            <span className="font-medium">Email/Phone</span>
          </p>

          <div className="flex justify-center gap-4 mb-6">
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                value={digit}
                maxLength={1}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                className="w-14 h-14 text-2xl text-center border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            ))}
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full text-base font-medium"
            disabled={isLoading}
          >
            {isLoading ? "Verifying..." : "Verify"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default OtpVerificationRegister;
