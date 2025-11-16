"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector } from "@/redux/hooks";


export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAppSelector((state) => state.auth); // assuming you have user + loading state

  useEffect(() => {
   
    if (!user && pathname.startsWith("/user")) {
      router.replace("/auth/login");
    }

    // If user tries to access login page → redirect to admin
    if (user && pathname.startsWith("/auth")) {
      router.replace("/user");
    }
  }, [user, pathname, router]);

  return <>{children}</>;
}
