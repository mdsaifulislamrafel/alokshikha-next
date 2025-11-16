
'use client';

import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/card";
import { setUser } from "@/redux/features/auth/authSlice";
import { useGoogleAuthMutation } from "@/redux/features/auth/authApi";

const GoogleAuthButton = ({ isLogin = true }: { isLogin?: boolean }) => {
  const [googleAuth] = useGoogleAuthMutation();
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  

  const handleGoogleLogin = async (credentialResponse: any) => {
    try {
      if (!credentialResponse?.credential) {
        throw new Error("No credential received from Google");
      }

      const response = await googleAuth({
        authCode: credentialResponse.credential, // This is actually the ID token
      });

      // Handle error response
      if ('error' in response) {
        const error = response.error as FetchBaseQueryError;
        let errorMessage = "Google authentication failed";
        
        if (error && typeof error === 'object' && 'data' in error) {
          const errorData = error.data as any;
          errorMessage = errorData?.message || errorMessage;
        }

        if(error && error.status === 409){
            throw error;
        }
        
        throw new Error(errorMessage);
      }

      // Handle success response
      if (!response.data) {
        throw new Error("No data received from server");
      }

      const { success, data } = response.data;
      
      if (!success || !data) {
        throw new Error("Authentication failed - missing required fields");
      }

      const { user, accessToken } = data;

      if (!user || !accessToken) {
        throw new Error("Authentication failed - missing user or token");
      }

      dispatch(
        setUser({
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified,
            profileImg: user.profileImg || "",
            phone: user.phone || "",
            address: user.address || "",
            googleId: user.googleId || ""
          },
          token: accessToken
        })
      );

      toast.success("Google authentication successful!");
      setTimeout(() => {
        const role = user.role;

        if (role === "admin") {
          router.push("/admin");
        } else if (role === "instructor") {
          router.push("/instructor");
        }
      }, 500);
    } catch (err: any) {
       const is409 = "status" in err && err.status === 409;
      const userId = err.data.data.userId;
      if (is409) {
         router.push(`/auth/session/${userId}`)
         return;
      }

      toast.error((err.data as any)?.message || "Google Login failed");
    }
  };

  return (
    <Card className="flex justify-center p-4">
      <GoogleLogin
        onSuccess={handleGoogleLogin}
        onError={() => {
          console.error("Google login failed");
          toast.error("Google login failed. Please try again.");
        }}
        useOneTap={false} // Disable one-tap for debugging
        text={isLogin ? "signin_with" : "signup_with"}
        shape="pill"
        size="large"
        theme="outline"
      />
    </Card>
  );
};

export default GoogleAuthButton;