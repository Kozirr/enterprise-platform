"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import { usePermission } from "@/lib/hooks/usePermission";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ClipboardList,
  BarChart3,
  Boxes,
  LogOut,
  Menu,
  User,
  ShoppingBag,
} from "lucide-react";

function DashboardNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { isAdmin, isSeller } = usePermission();

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, public: true },
    { href: "/products", label: "Browse Products", icon: ShoppingBag, public: true },
    { href: "/cart", label: "Cart", icon: ShoppingCart, public: true },
    { href: "/orders", label: "My Orders", icon: ClipboardList, public: true },
    { href: "/dashboard/products", label: "Manage Products", icon: Package, adminOnly: false },
    { href: "/dashboard/orders", label: "Manage Orders", icon: ClipboardList, adminOnly: false },
    { href: "/dashboard/inventory", label: "Inventory", icon: Boxes, adminOnly: false },
    { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, adminOnly: true },
  ];

  const visibleItems = navItems.filter((item) => {
    if (item.public) return true;
    if (item.adminOnly) return isAdmin;
    return isSeller;
  });

  return (
    <div className="flex h-full flex-col border-r bg-background">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <ShoppingBag className="h-5 w-5" />
          EnterpriseShop
        </Link>
      </div>

      <div className="flex-1 overflow-auto py-4">
        <nav className="grid gap-1 px-4">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t p-4">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user?.name || user?.email}</span>
            <Badge variant="secondary" className="w-fit text-[10px]">
              {user?.role}
            </Badge>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <User className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Please sign in to access the dashboard</p>
        <Link href="/login">
          <Button>Go to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 lg:block">
        <DashboardNav />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet>
        <SheetTrigger className="lg:hidden">
          <Button variant="ghost" size="icon" className="absolute left-4 top-3 z-50">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <DashboardNav />
        </SheetContent>
      </Sheet>

      <main className="flex-1 overflow-auto">
        <div className="container py-6 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
