"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import {
  Package,
  Tag,
  ShoppingCart,
  BarChart3,
  ImageIcon,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
  Gift,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUserStore } from "@/lib/user-store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const menuItems: { id: string; label: string; icon: typeof BarChart3; href?: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "categories", label: "Categories", icon: Tag },
  { id: "products", label: "Products", icon: Package },
  { id: "banners", label: "Banners", icon: ImageIcon },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "employees", label: "Employees", icon: Users },
  { id: "referral", label: "Referral", icon: Gift, href: "/referral" },
  { id: "site-settings", label: "Site Settings", icon: Settings },
  { id: "payment-settings", label: "Payment Settings", icon: Settings },
]

export function SellerSidebar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const user = useUserStore((state) => state.user)
  const logout = useUserStore((state) => state.logout)
  const isSeller = useUserStore((state) => state.isSeller)
  const isOwner = useUserStore((state) => state.isOwner)

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/login")
  }

  // Get current tab from URL; referral is active when on /referral path
  const currentTab = searchParams.get("tab") || "dashboard"
  const isReferralPage = pathname === "/referral"

  // Filter menu items based on permissions
  const visibleMenuItems = menuItems.filter((item) => {
    if (item.id === "employees" && !isSeller() && !isOwner()) {
      return false
    }
    return true
  })

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="bg-white shadow-md border-gray-200 hover:bg-gray-50"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar - all red; only text/icon colors vary */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-64 bg-red-600 border-r border-red-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section - red background, text color only */}
          <div className="p-4 mx-3 mt-3 rounded-xl bg-red-600 shadow-md border border-red-500/50">
            <Link href="/seller/dashboard?tab=categories" className="flex items-center gap-3">
              <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-red-500/50 shadow-sm bg-white/10">
                <Image
                  src="/images/logo.jpg"
                  alt="Shopping Assistant"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-sm text-gray-900 truncate">Seller Dashboard</h2>
                <p className="text-xs text-gray-500 truncate">{user?.name || "Store"}</p>
              </div>
            </Link>
          </div>

          {/* Navigation Menu - red background, text/icon colors only */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {visibleMenuItems.map((item) => {
              const Icon = item.icon
              const href = item.href ?? `/seller/dashboard?tab=${item.id}`
              const isActive = item.id === "referral" ? isReferralPage : currentTab === item.id
              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 bg-red-600 hover:bg-red-700",
                    isActive
                      ? "text-white ring-2 ring-white/80 shadow-md"
                      : "text-gray-900 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0 [currentColor]" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Bottom Actions - red background, text color only */}
          <div className="p-3 space-y-1.5 border-t border-red-500/50">
            <Link
              href="/"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-600 text-gray-900 hover:bg-red-700 hover:text-white transition-all"
            >
              <Home className="h-5 w-5" />
              <span className="font-medium">View Store</span>
            </Link>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start rounded-xl bg-red-600 text-gray-900 hover:bg-red-700 hover:text-white"
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </Button>
          </div>
        </div>

        {/* Mobile Overlay */}
        {isMobileOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </aside>
    </>
  )
}
