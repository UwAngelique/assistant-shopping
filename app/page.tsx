"use client"

import { useState, useEffect } from "react"
import { HeroSlideshow } from "@/components/hero-slideshow"
import { CategoryCardAPI } from "@/components/category-card-api"
import { ProductCardAPI } from "@/components/product-card-api"
import { getActiveBanners, getCategoriesWithProducts, getFeaturedProducts, type Category, type Product, type Banner } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { ArrowRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function HomePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      console.log("🔍 Checking backend connection...")
      console.log("📍 Backend URL: http://localhost:8080")
      
      const [bannersData, categoriesData, productsData] = await Promise.all([
        getActiveBanners(),
        getCategoriesWithProducts(),
        getFeaturedProducts(),
      ])
      
      setBanners(bannersData || [])
      setCategories(categoriesData || [])
      // Show featured products
      setProducts(productsData || [])
      
      console.log("✅ Backend connection successful!")
      console.log("📊 Backend Data Summary:")
      console.log(`   - Banners: ${bannersData?.length || 0}`)
      console.log(`   - Categories: ${categoriesData?.length || 0}`)
      console.log(`   - Products: ${productsData?.length || 0}`)
      console.log("📦 Full data:", {
        banners: bannersData,
        categories: categoriesData,
        products: productsData,
      })
    } catch (error: any) {
      console.error("❌ Backend connection failed!")
      console.error("🔴 Error details:", error)
      console.error("📍 Attempted URL: http://localhost:8080")
      console.error("💡 Make sure the backend server is running on port 8080")
      
      // Show user-friendly error message
      if (error.message?.includes("fetch") || error.message?.includes("connect")) {
        toast.error("Cannot connect to backend. Please ensure the server is running on http://localhost:8080")
      } else {
        toast.error(error.message || "Failed to load data from backend")
      }
      // Set empty arrays on error to prevent crashes
      setBanners([])
      setCategories([])
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Slideshow */}
      <HeroSlideshow banners={banners} />

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Shop by Category</h2>
            <p className="text-muted-foreground text-lg text-balance">
              Discover our wide range of products across different categories
            </p>
            {!loading && categories.length > 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                {categories.length} {categories.length === 1 ? 'category' : 'categories'} available
              </p>
            )}
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg mb-4">No categories available yet</p>
              <p className="text-sm text-muted-foreground">Categories will appear here once they are added</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <CategoryCardAPI key={category.id} category={category} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Featured Products</h2>
              <p className="text-muted-foreground text-lg">Check out our hand-picked selection</p>
            </div>
            <Button variant="outline" asChild className="hidden md:flex bg-transparent">
              <Link href="/products">
                View All Products <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products available yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCardAPI key={product.id} product={product} />
              ))}
            </div>
          )}
          <div className="text-center mt-8 md:hidden">
            <Button asChild>
              <Link href="/products">
                View All Products <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Referral CTA */}
      <section className="py-16 bg-red-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Earn Money with Referrals</h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto text-pretty">
            Share your referral code with friends and earn commissions on every purchase they make. Start earning today!
          </p>
          <Button size="lg" variant="outline" className="bg-white text-red-600 hover:bg-gray-100" asChild>
            <Link href="/referral">Get Your Referral Code</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
