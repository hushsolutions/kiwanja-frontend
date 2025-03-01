import { useAuth } from "@/lib/hooks/use-auth";
import { useTheme } from "@/lib/theme/theme-provider";
import { Menu, Sun, Moon, Bell, User, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Header({ sidebarOpen, setSidebarOpen }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b h-16">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </Button>

          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-primary" />
          </Button>

          <div className="relative">
            <Button
              variant="ghost"
              className="flex items-center gap-2"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                {user?.full_name?.charAt(0) || "U"}
              </div>
              <span className="hidden md:block">{user?.full_name}</span>
            </Button>

            {showUserMenu && (
              <Card className="absolute right-0 mt-2 w-56 py-2 shadow-lg">
                <div
                  className="px-4 py-2 hover:bg-accent cursor-pointer flex items-center gap-2"
                  onClick={() => {}}
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </div>
                <div
                  className="px-4 py-2 hover:bg-accent cursor-pointer flex items-center gap-2"
                  onClick={() => {}}
                >
                  <Settings className="h-4 w-4" />
                  <span>Settings</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div
                  className="px-4 py-2 hover:bg-accent cursor-pointer flex items-center gap-2 text-destructive"
                  onClick={logout}
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
