"use client"

import { ReactNode, Suspense } from "react"
import { SellerSidebar } from "@/components/seller-sidebar"

function SellerSidebarWrapper() {
  return <SellerSidebar />
}

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Suspense fallback={
        <aside className="w-64 bg-gradient-to-b from-gray-900 to-black text-white">
          <div className="p-6 border-b border-gray-800">
            <div className="h-24 w-24 bg-gray-800 rounded animate-pulse" />
          </div>
        </aside>
      }>
        <SellerSidebarWrapper />
      </Suspense>
      <main className="flex-1 overflow-y-auto">
        <div className="h-full">{children}</div>
      </main>
    </div>
  )
}
