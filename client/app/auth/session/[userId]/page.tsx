"use client";

import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useSessionLogoutMutation } from "@/redux/features/auth/authApi";
import toast from "react-hot-toast";

export default function SessionLimitPage() {
  const router = useRouter();
  const params = useParams(); // { userId: string }
  const userId = params.userId;

  const [sessionLogout, {isLoading}] = useSessionLogoutMutation();

  const handleLogoutOtherDevices = async () => {
    try {
      await sessionLogout(userId).unwrap();
      toast.success("You are now logged out from all devices")
      router.push("/auth/login"); // redirect after logout
    } catch (err) {
      console.error(err);
      toast.error("Cannot logout from all devices!")
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Session Limit Reached</h1>
        <p className="text-gray-700 mb-6">
          You are already logged in on another device or browser. Please log out from other devices to continue.
        </p>
        <Button onClick={handleLogoutOtherDevices} className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2">
          {isLoading ? "logging out..." : "Logout from other devices"}
        </Button>
      </div>
    </div>
  );
}
