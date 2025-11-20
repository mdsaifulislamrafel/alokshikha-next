// app/components/Footer.tsx
import Link from "next/link";
import { Facebook, Youtube, Phone, Mail, MapPin, Heart } from "lucide-react";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="bg-[#16466e] text-white">
      <div className="container mx-auto px-4 md:pl-20 py-10 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-32">
        {/* Left Section */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Image
              src="/logo.webp"
              alt="ALOK SHIKHA Logo"
              width={64} // md:w-16 = 64px
              height={64}
              className="rounded-full"
            />
            <span className="font-bold text-yellow-400 text-lg">
              ALOK SHIKHA
            </span>
          </div>
          <p className="mb-2">Trade License: TRAD/DNCC/025540/2023</p>
          <h3 className="font-semibold mb-2">Connect with us</h3>
          <div className="flex space-x-4">
            <Link
              href="https://www.facebook.com/alokshikhaofficial"
              target="_blank"
            >
              <Facebook className="w-5 h-5 hover:text-yellow-400" />
            </Link>
            <Link
              href="https://www.youtube.com/@AlokShikhaofficial"
              target="_blank"
            >
              <Youtube className="w-5 h-5 hover:text-yellow-400" />
            </Link>
          </div>
        </div>

        {/* Contact Section */}
        <div className="md:ml-5">
          <h3 className="font-semibold mb-4">Contact</h3>
          <p className="flex items-center space-x-2 mb-2">
            <Phone className="w-5 h-5 text-yellow-400" />
            <span>01733327171</span>
          </p>
          <p className="flex items-center space-x-2 mb-2">
            <Mail className="w-5 h-5 text-yellow-400" />
            <span>alokshikha2023@gmail.com</span>
          </p>
          <p className="flex items-start space-x-2">
            <MapPin className="w-5 h-5 text-yellow-400 mt-1" />
            <span>80,Siddheshwari Circular Road, Dhaka, Bangladesh</span>
          </p>
        </div>

        {/* Company Section */}
        <div className="md:ml-8">
          <h3 className="font-semibold mb-4">Company</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/about" className="hover:text-yellow-400">
                Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-yellow-400">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-yellow-400">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-yellow-400">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-2 py-2 md:w-[80%] mx-auto">
        <p className="text-sm text-center">
          Copyright © {new Date().getFullYear()} ALOK SHIKHA, All Rights
          Reserved.
        </p>

        <a href="https://lenscafestudio.com" target="_blank">
          <div className="flex items-center gap-1 text-gray-400 text-sm">
            <span>Developed by</span>
            <Heart className="w-4 h-4 text-red-500" />
            <span>LensCafe Studio</span>
          </div>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
