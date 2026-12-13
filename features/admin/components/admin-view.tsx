"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_CONFIG } from "@/config/app-config";
import {
  type AdminTabId,
  adminMenuItems,
} from "@/features/admin/data/menu-items";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function AdminView({ userName }: { userName: string | null }) {
  const [activeTab, setActiveTab] = useState<AdminTabId>("settings");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const router = useRouter();

  const ActiveSection = adminMenuItems.find(
    (item) => item.id === activeTab,
  )?.Section;

  const handleLogout = async () => {
    await signOut({
      fetchOptions: {
        onRequest: () => setIsLoggingOut(true),
        onSuccess: () => {
          setLogoutDialogOpen(false);
          router.push(APP_CONFIG.ROUTE.HOME);
          toast.success("Logged out successfully!");
        },
        onError: (ctx) => {
          setIsLoggingOut(false);
          toast.error(ctx.error.message || "Logout failed");
        },
      },
    });
  };

  return (
    <div className="app-shell space-y-6 py-2 md:py-4">
      <div className="rounded-md bg-card flex flex-row items-center justify-between px-6 py-4">
        <h2 className="min-w-0 truncate pr-4">
          Welcome back,{" "}
          <b className="text-muted-foreground text-xl truncate">{userName}</b>
        </h2>

        <Button
          variant="outline"
          onClick={() => setLogoutDialogOpen(true)}
          className="w-auto rounded-md shrink-0"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="h-fit md:col-span-1 border-none">
          <CardHeader>
            <CardTitle className="text-lg">Menu</CardTitle>
          </CardHeader>
          <CardContent>
            <nav className="space-y-1">
              {adminMenuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={activeTab === item.id ? "page" : undefined}
                  className={cn(
                    "w-full flex items-center gap-3 cursor-pointer rounded-md px-4 py-3 text-sm font-medium transition-all",
                    activeTab === item.id
                      ? "bg-primary text-muted"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        <div className="md:col-span-3">
          {ActiveSection && <ActiveSection />}
        </div>
      </div>

      <ConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        title="Confirm Logout"
        description="Are you sure you want to logout? You will need to login again to access the admin dashboard."
        confirmLabel="Logout"
        pendingLabel="Logging out..."
        isPending={isLoggingOut}
        onConfirm={handleLogout}
      />
    </div>
  );
}
