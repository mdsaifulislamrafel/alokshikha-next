"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Settings,
  Menu,
  X,
  LogOut,
  ListOrdered,
  Home,
  User,
  VideoIcon,
  FileText,
  Book,
  Image,
  MessageCircle,
  ShoppingCart,
  ChevronDown,
  ChevronRight,
  Notebook,
  FileQuestion,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import { cn } from "../../../lib/utils";
import { useState, useEffect } from "react";
import { useAppDispatch } from "../../../redux/hooks";
import { logout } from "../../../redux/features/auth/authSlice";
import toast from "react-hot-toast";
import { useLogoutUserMutation } from "../../../redux/features/auth/authApi";
import ProtectedRoute from "@/provider/ProtectedRoute";

// Type definitions
type SidebarItem = {
  title: string;
  href?: string;
  icon: React.ComponentType<any>;
  children?: {
    title: string;
    href: string;
    icon: React.ComponentType<any>;
  }[];
};

const sidebarItems: SidebarItem[] = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Manage Banner",
    href: "/admin/banner",
    icon: Image,
  },

  {
    title: "Manage Content",
    icon: ListOrdered,
    children: [
      {
        title: "Manage Categories",
        href: "/admin/category",
        icon: ListOrdered,
      },
      {
        title: "Manage Subcategories",
        href: "/admin/subcategory",
        icon: ListOrdered,
      },
      {
        title: "Manage Videos",
        href: "/admin/videos",
        icon: VideoIcon,
      },
      {
        title: "Manage Classes",
        href: "/admin/filters",
        icon: ListOrdered,
      },
    ],
  },
  {
    title: "Quiz",
    href: "/admin/quiz",
    icon: FileQuestion,
  },
  {
    title: "Quiz Reports",
    href: "/admin/quiz/report",
    icon: FileQuestion,
  },
  {
    title: "Manage All Products",
    icon: ShoppingCart,
    children: [
      {
        title: "Manage Products",
        href: "/admin/books",
        icon: Book,
      },
      {
        title: "Manage PDF",
        href: "/admin/pdfs",
        icon: FileText,
      },
      {
        title: "Manage Orders",
        href: "/admin/orders",
        icon: ShoppingCart,
      },
    ],
  },
  {
    title: "Manage Users",
    icon: User,
    children: [
      {
        title: "Manage roles",
        href: "/admin/users",
        icon: User,
      },
      {
        title: "Manage Instructors",
        href: "/admin/instructor-category",
        icon: User,
      },
      {
        title: "Teachers",
        href: "/admin/teachers",
        icon: User,
      },
    ],
  },

  {
    title: "shipping Fee",
    href: "/admin/shippingfee",
    icon: ShoppingCart,
  },
  {
    title: "Contact",
    href: "/admin/contact",
    icon: MessageCircle,
  },
  {
    title: "Manage Notice",
    href: "/admin/notice",
    icon: Notebook,
  },
  {
    title: "Settings",
    href: "/admin/profile",
    icon: Settings,
  },
  {
    title: "Home",
    href: "https://alokshikha.com",
    icon: Home,
  },
];

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [openParent, setOpenParent] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const [logoutUser] = useLogoutUserMutation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const toggleParent = (title: string) => {
    setOpenParent(openParent === title ? null : title);
  };

  const handleMenuItemClick = () => {
    if (isMobile) {
      setDrawerOpen(false);
    }
  };

  const handleLogout = async () => {
    dispatch(logout());
    await logoutUser();
    toast.success("Logged out successfully");
    router.push("/");
  };

  const isActive = (href: string) => pathname === href;

  // Check if item has children and they exist
  const hasChildren = (
    item: SidebarItem
  ): item is SidebarItem & {
    children: NonNullable<SidebarItem["children"]>;
  } => {
    return !!item.children && item.children.length > 0;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Header with Toggle Button */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 p-4 flex justify-between items-center">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDrawer}
            className="mr-4 cursor-pointer"
          >
            {drawerOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
          <h2 className="text-xl font-bold text-gray-800">Admin Dashboard</h2>
        </div>
      </div>

      {/* Sidebar/Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-40 
        w-64 bg-white border-r border-gray-200 h-screen transition-transform duration-300 ease-in-out
        ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="pt-20 px-6">
          <nav className="px-4 space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isParentOpen = openParent === item.title;

              if (hasChildren(item)) {
                return (
                  <div key={item.title} className="space-y-1">
                    <Button
                      variant="ghost"
                      className="w-full justify-between cursor-pointer"
                      onClick={() => toggleParent(item.title)}
                    >
                      <div className="flex items-center">
                        <Icon className="mr-2 h-4 w-4" />
                        {item.title}
                      </div>
                      {isParentOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>

                    {isParentOpen && (
                      <div className="ml-4 space-y-1 border-l-2 border-gray-200 pl-2">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          const isChildActive = isActive(child.href);

                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={handleMenuItemClick}
                            >
                              <Button
                                variant={isChildActive ? "default" : "ghost"}
                                className={cn(
                                  "w-full justify-start cursor-pointer text-sm",
                                  isChildActive &&
                                    "bg-primary text-primary-foreground"
                                )}
                              >
                                <ChildIcon className="mr-2 h-4 w-4" />
                                {child.title}
                              </Button>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href!}
                  onClick={handleMenuItemClick}
                >
                  <Button
                    variant={isActive(item.href!) ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start cursor-pointer",
                      isActive(item.href!) &&
                        "bg-primary text-primary-foreground"
                    )}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {item.title}
                  </Button>
                </Link>
              );
            })}
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="w-full justify-start cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      </div>

      {/* Overlay when drawer is open (mobile only) */}
      {drawerOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={toggleDrawer}
        />
      )}

      {/* Main Content */}
      <main
        className={`flex-1 overflow-auto pt-16 transition-all duration-300 ${
          drawerOpen ? "lg:ml-64" : ""
        }`}
        onClick={() => {
          if (isMobile && drawerOpen) {
            setDrawerOpen(false);
          }
        }}
      >
        <div className="container mx-auto p-4 md:py-8">
          <ProtectedRoute>{children}</ProtectedRoute>
        </div>
      </main>
    </div>
  );
}
