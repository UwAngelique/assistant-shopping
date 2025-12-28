"use client"

import Link from "next/link"
import { ShoppingCart, Search, Menu, User, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useState, useEffect } from "react"
import { useCartStore } from "@/lib/cart-store"
import Image from "next/image"

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const getTotalItems = useCartStore((state) => state.getTotalItems)

  useEffect(() => {
    setCartCount(getTotalItems())
  }, [getTotalItems])

  useEffect(() => {
    const unsubscribe = useCartStore.subscribe((state) => {
      setCartCount(state.getTotalItems())
    })
    return unsubscribe
  }, [])

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-36 items-center justify-between gap-4">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/images/logo.jpg"
              alt="Shopping Assistant"
              width={450}
              height={128}
              className="h-32 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link href="/category/electronics" className="text-sm font-medium hover:text-red-600 transition-colors">
              Electronics
            </Link>
            <Link href="/category/kids-kits" className="text-sm font-medium hover:text-red-600 transition-colors">
              Kids Kits
            </Link>
            <Link href="/category/car-rentals" className="text-sm font-medium hover:text-red-600 transition-colors">
              Car Rentals
            </Link>
            <Link href="/category/food-packages" className="text-sm font-medium hover:text-red-600 transition-colors">
              Food Packages
            </Link>
          </nav>

          {/* Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search products..." className="pl-10" />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hover:text-red-600" asChild>
              <Link href="/referral">
                <Gift className="h-5 w-5" />
                <span className="sr-only">Referral</span>
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:text-red-600">
                  <User className="h-5 w-5" />
                  <span className="sr-only">Account</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/login">Login</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/register">Register</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin">Admin</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" size="icon" className="relative hover:text-red-600" asChild>
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
                <span className="sr-only">Cart</span>
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Menu</span>
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col gap-4">
              <Link
                href="/category/electronics"
                className="text-sm font-medium hover:text-red-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Electronics
              </Link>
              <Link
                href="/category/kids-kits"
                className="text-sm font-medium hover:text-red-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Kids Kits
              </Link>
              <Link
                href="/category/car-rentals"
                className="text-sm font-medium hover:text-red-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Car Rentals
              </Link>
              <Link
                href="/category/food-packages"
                className="text-sm font-medium hover:text-red-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Food Packages
              </Link>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search products..." className="pl-10" />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
