import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./provider";
import { Toaster } from "react-hot-toast";
import ReduxProvider from "@/provider/ReduxProvider";


export const metadata: Metadata = {
  title: "Alok Shikha - Online Class",
  description:
    "Discover a wide range of products at unbeatable prices. Shop now for electronics, fashion, home goods, and more with fast shipping and excellent customer service.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ReduxProvider>
          <Toaster />
          <Providers>
            
            {children}
            
          </Providers>
        </ReduxProvider>
      </body>
    </html>
  );
}
