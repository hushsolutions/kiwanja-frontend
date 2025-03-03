/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Library,
  CheckSquare,
  Map,
  BarChart3,
  Settings,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    name: "Projects",
    href: "/projects",
    icon: <Library className="h-5 w-5" />,
  },
  {
    name: "Staff",
    href: "/staff",
    icon: <Users className="h-5 w-5" />,
  },
  {
    name: "Tasks",
    href: "/tasks",
    icon: <CheckSquare className="h-5 w-5" />,
  },
  {
    name: "Locations",
    href: "/locations",
    icon: <Map className="h-5 w-5" />,
  },
  // {
  //   name: "Reports",
  //   href: "/reports",
  //   icon: <BarChart3 className="h-5 w-5" />,
  // },
  // {
  //   name: "Settings",
  //   href: "/settings",
  //   icon: <Settings className="h-5 w-5" />,
  // },
];

export default function Sidebar({ isOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Backdrop for mobile */}
      <div
        className={`
          fixed inset-0 z-40 bg-black/50 lg:hidden
          ${isOpen ? "block" : "hidden"}
        `}
      />

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-background border-r 
          transform transition-transform duration-200 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="h-16 border-b flex items-center px-6">
          <Link href="/dashboard" className="flex items-center">
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              Kiwanja
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
                  transition-colors duration-200
                  ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/60 hover:bg-accent hover:text-foreground"
                  }
                `}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Section at bottom */}
        <div className="absolute bottom-0 left-0 right-0 border-t p-4">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                Field Staff
              </p>
              <p className="text-xs text-foreground/60 truncate">Online Now</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
