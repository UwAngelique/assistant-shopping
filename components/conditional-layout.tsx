"use client"

import { usePathname } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import type { ReactNode } from "react"

export function ConditionalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isSellerRoute = pathname?.startsWith("/seller")
  const isAuthRoute = pathname === "/login" || pathname === "/register"

  // Don't show header/footer for seller routes (they have their own layout)
  if (isSellerRoute) {
    return <>{children}</>
  }

  // Don't show header/footer for auth routes (login/register)
  if (isAuthRoute) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}
