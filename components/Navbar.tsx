"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Plus, LogOut, Menu, UserIcon } from "./Icons";
import { authClient } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Session = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
} | null;

const Navbar: React.FC<{
  activeTab: "board" | "stats";
  onOpenAddJob: () => void;
  onToggleSidebar?: () => void;
  session: Session;
}> = ({ activeTab, onOpenAddJob, onToggleSidebar, session }) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const avatarUrl = session?.user?.image ?? ""; // your url
  const showAvatar = Boolean(avatarUrl) && !avatarFailed;
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const name = session?.user?.name ?? "User";
  const email = session?.user?.email ?? "";

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/auth/login");
          },
          onError: () => {
            toast.error("Failed to sign out");
          },
        },
      });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 md:px-8 py-4 flex items-center justify-between flex-shrink-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-2xl font-bold text-gray-800 hidden md:block">
          {activeTab === "stats" ? "Insights" : "My Applications"}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Add Job */}
        <button
          onClick={onOpenAddJob}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg shadow-sm shadow-indigo-200 transition-all active:scale-95 font-medium cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Job</span>
        </button>

        <div className="h-8 w-px bg-gray-200 mx-2" />

        {/* User dropdown (render client-only to avoid Radix hydration mismatch) */}
        {isMounted ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 px-2 rounded-lg hover:bg-gray-100"
              >
                <div className="h-9 w-9 rounded-full overflow-hidden border border-gray-200 cursor-pointer">
                  {showAvatar ? (
                    <img
                      src={avatarUrl}
                      alt={name}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <div className="h-full w-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">
                      {name
                        .split(" ")
                        .filter(Boolean)
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}
                </div>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="space-y-1">
                <div className="text-sm font-medium leading-none">{name}</div>
                {email ? (
                  <div className="text-xs text-muted-foreground">{email}</div>
                ) : null}
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => router.push("/profile")}>
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => router.push("/settings")}>
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-red-600 focus:text-red-600"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {loggingOut ? "Logging out..." : "Logout"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="h-10 w-10" />
        )}
      </div>
    </header>
  );
};

export default Navbar;
