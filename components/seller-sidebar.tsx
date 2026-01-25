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
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUserStore } from "@/lib/user-store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "categories", label: "Categories", icon: Tag },
  { id: "products", label: "Products", icon: Package },
  { id: "banners", label: "Banners", icon: ImageIcon },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "employees", label: "Employees", icon: Users },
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

  // Get current tab from URL
  const currentTab = searchParams.get("tab") || "dashboard"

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
          className="bg-white shadow-md"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-gray-900 to-black text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-6 border-b border-gray-800">
            <Link href="/seller/dashboard?tab=categories" className="flex items-center gap-3">
              <div className="relative w-24 h-24 flex-shrink-0">
                <Image
                  src="/images/logo.jpg"
                  alt="Shopping Assistant"
                  fill
                  className="object-contain rounded"
                  priority
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-lg text-white truncate">Seller Dashboard</h2>
                <p className="text-xs text-gray-400 truncate">{user?.name || "Store"}</p>
              </div>
            </Link>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {visibleMenuItems.map((item) => {
              const Icon = item.icon
              const isActive = currentTab === item.id
              return (
                <Link
                  key={item.id}
                  href={`/seller/dashboard?tab=${item.id}`}
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    isActive
                      ? "bg-red-600 text-white shadow-lg"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-gray-800 space-y-2">
            <Link
              href="/"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-all"
            >
              <Home className="h-5 w-5" />
              <span className="font-medium">View Store</span>
            </Link>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start text-gray-300 hover:bg-red-600 hover:text-white"
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </Button>
          </div>
        </div>

        {/* Mobile Overlay */}
        {isMobileOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </aside>
    </>
  )
}
