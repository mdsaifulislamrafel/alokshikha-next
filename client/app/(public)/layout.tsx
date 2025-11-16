import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-20">{children}</div>
      <Footer />
    </>
  );
}
