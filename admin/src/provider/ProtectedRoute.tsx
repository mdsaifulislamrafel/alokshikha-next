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
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // 1️⃣ If already logged in and on /auth page → redirect based on role

    // 2️⃣ If not logged in → redirect to login
    if (!user) {
      router.replace("/");
    }

     if (user && pathname.startsWith("/auth")) {
      if (user.role === "admin"){
          router.replace("/admin");
      }else{
         router.replace("/instructor")
      }
    }

    if(user && user.role === 'admin' && pathname.startsWith("/instructor")){
       router.replace("/admin")
    }

  }, [user, pathname, router]);

  return <>{children}</>;
}
