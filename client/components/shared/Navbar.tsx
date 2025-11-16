"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, Bell } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { cn } from "@/lib/utils";
import { useGetNoticesQuery } from "@/redux/features/notice/noticeApi";
import Image from "next/image";

const menuItems = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/all-pdfs", label: "PDF" },
  { href: "/all-books", label: "Shop" },
  { href: "/about", label: "About Us" },
];


const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [expandedNotices, setExpandedNotices] = useState<Set<string>>(new Set());
  const [seenNotices, setSeenNotices] = useState<Set<string>>(new Set());

  const user = useAppSelector((state) => state.auth.user);
  const pathname = usePathname();
  const router = useRouter();
  const { data: noticeData } = useGetNoticesQuery();

  useEffect(() => {
    if (user) {
      setCurrentUser(user);
    } else {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    }
  }, [user]);

  // Load seen notices from localStorage for current user
  useEffect(() => {
    if (currentUser?._id) {
      const storageKey = `seenNotices_${currentUser._id}`;
      const storedSeen = localStorage.getItem(storageKey);
      if (storedSeen) {
        try {
          const parsed = JSON.parse(storedSeen);
          setSeenNotices(new Set(parsed));
        } catch (error) {
          console.error("Error parsing seen notices:", error);
        }
      }
    }
  }, [currentUser]);

  // Save seen notices to localStorage
  const saveSeenNotices = (newSeenNotices: Set<string>) => {
    if (currentUser?._id) {
      const storageKey = `seenNotices_${currentUser._id}`;
      localStorage.setItem(storageKey, JSON.stringify(Array.from(newSeenNotices)));
    }
  };

  // Mark notification as seen
  const markAsSeen = (noticeId: string) => {
    const newSeenNotices = new Set(seenNotices);
    newSeenNotices.add(noticeId);
    setSeenNotices(newSeenNotices);
    saveSeenNotices(newSeenNotices);
  };

  // Mark all displayed notifications as seen when opening dropdown
  const markAllDisplayedAsSeen = () => {
    const newSeenNotices = new Set(seenNotices);
    displayedNotifications.forEach((notice: any) => {
      newSeenNotices.add(notice._id);
    });
    setSeenNotices(newSeenNotices);
    saveSeenNotices(newSeenNotices);
  };

  const handleNotificationClick = () => {
    setIsNotificationOpen(!isNotificationOpen);
    if (!isNotificationOpen) {
      // Opening notification - mark all as seen
      setTimeout(() => {
        markAllDisplayedAsSeen();
      }, 500);
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleDashboardClick = () => {
    if (currentUser && currentUser._id) {
      router.push("/user");
    } else {
      router.push("/auth/login");
    }
  };

  const notifications = noticeData?.data || [];
  
  // Count unseen notifications
  const unseenCount = notifications.filter((notice: any) => !seenNotices.has(notice._id)).length;
  
  const displayedNotifications = showAllNotifications 
    ? notifications 
    : notifications.slice(0, 3);

  // মোবাইলের জন্য প্রিভিউ টেক্সট (৬ লাইন)
  const getPreviewText = (text: string) => {
    const lines = text.split('\n');
    if (lines.length <= 6) return text;
    return lines.slice(0, 6).join('\n');
  };

  const hasMoreLines = (text: string) => {
    return text.split('\n').length > 6;
  };

  const toggleExpanded = (noticeId: string) => {
    setExpandedNotices(prev => {
      const newSet = new Set(prev);
      if (newSet.has(noticeId)) {
        newSet.delete(noticeId);
      } else {
        newSet.add(noticeId);
      }
      return newSet;
    });
  };

  return (
    <nav className="bg-[#16466e] text-white fixed w-full z-50 shadow">
      <div className="container mx-auto flex items-center justify-between px-4 py-3 md:w-[70%]">
        {/* Left side (Logo + Menu) */}
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2">
            <Image
  src="/logo.webp"
  alt="ALOK SHIKHA Logo"
  width={64} // md:w-16 = 64px
  height={64}
  className="rounded-full"
/>


            <span className="font-bold text-yellow-400">ALOK SHIKHA</span>
          </Link>

          {/* Desktop Menu - visible only on large screens */}
          <div className="hidden lg:flex items-center space-x-6">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "hover:text-yellow-400 transition-colors duration-200",
                  isActive(item.href) && "text-yellow-400 font-semibold"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right side (Notifications + Login/Register or Dashboard) */}
        <div className="hidden lg:flex items-center space-x-4">
          {/* Notification Bell - Only show when user is logged in */}
          {currentUser && notifications.length > 0 && (
            <div className="relative">
              <button
                onClick={handleNotificationClick}
                className="relative p-2 rounded-full hover:bg-white/10 transition-colors duration-200"
              >
                <Bell size={20} />
                {unseenCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                    {unseenCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotificationOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="font-semibold text-gray-800">Notification</h3>
                  </div>
                  
                  <div className="max-h-96 overflow-y-auto">
                    {displayedNotifications.length > 0 ? (
                      displayedNotifications.map((notice: any, index: number) => {
                        const isUnseen = !seenNotices.has(notice._id);
                        return (
                          <div
                            key={notice._id}
                            className={cn(
                              "p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 relative",
                              index === displayedNotifications.length - 1 && "border-b-0",
                              isUnseen && "bg-blue-50"
                            )}
                          >
                            {isUnseen && (
                              <div className="absolute top-2 right-2">
                                <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                              </div>
                            )}
                            <h4 className="font-medium text-gray-800 mb-1">
                              {notice.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {notice.description}
                            </p>
                            {notice.pdfFile?.url && (
                              <a
                                href={notice.pdfFile.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                              >
                                PDF Download
                              </a>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(notice.createdAt).toLocaleDateString('bn-BD')}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-4 text-center text-gray-500">
                        No notifications available
                      </div>
                    )}
                  </div>

                  {notifications.length > 3 && (
                    <div className="p-3 border-t border-gray-200">
                      <button
                        onClick={() => setShowAllNotifications(!showAllNotifications)}
                        className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium py-2"
                      >
                        {showAllNotifications ? "Show Less" : "Show All"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleDashboardClick}
            className="rounded-md bg-yellow-400 px-4 py-2 font-medium text-black hover:bg-yellow-500 transition-colors duration-200"
          >
            {currentUser ? "Dashboard" : "Login / Register"}
          </button>
        </div>

        {/* Mobile Button - visible on tablet & below */}
        <div className="flex lg:hidden items-center space-x-3">
          {/* Mobile Notification Bell - Only show when user is logged in */}
          {currentUser && notifications.length > 0 && (
            <button
              onClick={handleNotificationClick}
              className="relative p-2 rounded-full hover:bg-white/10 transition-colors duration-200"
            >
              <Bell size={20} />
              {unseenCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {unseenCount}
                </span>
              )}
            </button>
          )}

          <button onClick={() => setIsOpen(true)} className="text-white">
            <Menu size={28} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setIsOpen(false)}
        ></div>

        <div className="absolute right-0 top-0 h-full w-2/3 bg-[#516C83] backdrop-blur-md p-6 flex flex-col space-y-4 overflow-y-auto">
          <button
            onClick={() => setIsOpen(false)}
            className="self-end text-white mb-4"
          >
            <X size={28} />
          </button>

          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "block px-3 py-3 rounded-md transition-colors duration-200 font-medium",
                isActive(item.href)
                  ? "bg-[#276BAF] text-[#FFD700] font-semibold"
                  : "bg-transparent text-white hover:bg-white/10"
              )}
            >
              {item.label}
            </Link>
          ))}

          <div className="mt-4">
            <button
              onClick={() => {
                handleDashboardClick();
                setIsOpen(false);
              }}
              className="block w-full text-center rounded-md bg-yellow-400 px-4 py-3 font-medium text-black hover:bg-yellow-500 transition-colors duration-200"
            >
              {currentUser ? "Dashboard" : "Login / Register"}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Notification Dropdown */}
      {isNotificationOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setIsNotificationOpen(false);
              setExpandedNotices(new Set());
            }}
          ></div>

          {/* Multiple Notification Cards Container */}
          <div className="absolute top-16 right-4 left-4 bg-white rounded-lg shadow-lg max-h-[70vh] flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex-shrink-0">
              <h3 className="font-semibold text-gray-800">Notification</h3>
            </div>

            {/* Scrollable Notification List */}
            <div className="overflow-y-auto flex-1">
              {displayedNotifications.length > 0 ? (
                displayedNotifications.map((notice: any, index: number) => {
                  const isExpanded = expandedNotices.has(notice._id);
                  const isUnseen = !seenNotices.has(notice._id);
                  return (
                    <div
                      key={notice._id}
                      className={cn(
                        "p-4 border-b border-gray-100 relative",
                        index === displayedNotifications.length - 1 && "border-b-0",
                        isUnseen && "bg-blue-50"
                      )}
                    >
                      {isUnseen && (
                        <div className="absolute top-2 right-2">
                          <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                        </div>
                      )}
                      {/* Title */}
                      <h4 className="font-bold text-gray-900 mb-2 text-sm leading-tight break-words">
                        {notice.title}
                      </h4>

                      {/* Description */}
                      <div className="text-sm text-gray-600 leading-relaxed break-words">
                        <div className="whitespace-pre-wrap break-words">
                          {isExpanded ? notice.description : getPreviewText(notice.description)}
                        </div>
                        
                        {/* See More/Less Button */}
                        {hasMoreLines(notice.description) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpanded(notice._id);
                            }}
                            className="text-blue-600 hover:text-blue-800 font-medium mt-2 text-xs block"
                          >
                            {isExpanded ? "Show less" : "Show all..."}
                          </button>
                        )}
                      </div>

                      {/* PDF Download */}
                      {notice.pdfFile?.url && (
                        <div className="mt-3">
                          <a
                            href={notice.pdfFile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                          >
                            PDF Download
                          </a>
                        </div>
                      )}

                      {/* Date */}
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(notice.createdAt).toLocaleDateString('bn-BD')}
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No notifications available
                </div>
              )}
            </div>

            {/* Footer - Show All/Less Button */}
            <div className="p-3 border-t border-gray-200 flex-shrink-0">
              {notifications.length > 3 && (
                <button
                  onClick={() => setShowAllNotifications(!showAllNotifications)}
                  className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium py-2"
                >
                  {showAllNotifications ? "Show Less" : "Show All"}
                </button>
              )}
              <button 
                onClick={() => {
                  setIsNotificationOpen(false);
                  setExpandedNotices(new Set());
                }}
                className="w-full text-center text-xs text-gray-600 hover:text-gray-800 font-medium mt-2 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop for notification dropdown (Desktop) */}
      {isNotificationOpen && (
        <div
          className="fixed inset-0 z-30 hidden lg:block"
          onClick={() => setIsNotificationOpen(false)}
        ></div>
      )}
    </nav>
  );
};

export default Navbar;