"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { ProductCardAPI } from "@/components/product-card-api"
import { getCategories, getProducts, type Category, type Product } from "@/lib/api"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function CategoryPage() {
  const params = useParams()
  const categoryId = params.slug as string
  const [category, setCategory] = useState<Category | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchData()
  }, [categoryId])

  useEffect(() => {
    filterProducts()
  }, [products, searchTerm])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [categoriesData, productsData] = await Promise.all([
        getCategories(),
        getProducts(),
      ])
      
      const foundCategory = categoriesData.find(
        (cat) => cat.id.toString() === categoryId
      )
      
      if (!foundCategory) {
        toast.error("Category not found")
        return
      }

      setCategory(foundCategory)
      
      // Filter products by category
      const categoryProducts = productsData.filter(
        (product) => product.category && product.category.id === foundCategory.id
      )
      
      setProducts(categoryProducts)
      setFilteredProducts(categoryProducts)
    } catch (error: any) {
      console.error("Error fetching data:", error)
      toast.error(error.message || "Failed to load category")
    } finally {
      setLoading(false)
    }
  }

  const filterProducts = () => {
    if (!searchTerm.trim()) {
      setFilteredProducts(products)
      return
    }

    const filtered = products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    setFilteredProducts(filtered)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-lg">Category not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Category Hero */}
      <div className="relative h-64 overflow-hidden">
        {category.imageUrl ? (
          <>
            <img
              src={category.imageUrl}
              alt={category.name}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                // Fallback to gradient if image fails
                (e.target as HTMLImageElement).style.display = 'none'
                const parent = (e.target as HTMLImageElement).parentElement
                if (parent) {
                  const gradient = parent.querySelector('.gradient-fallback')
                  if (gradient) {
                    (gradient as HTMLElement).style.display = 'block'
                  }
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
          </>
        ) : (
          <div className="gradient-fallback absolute inset-0 bg-gradient-to-r from-black to-red-900" />
        )}
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">{category.name}</h1>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Products</h2>
          <div className="text-muted-foreground">{filteredProducts.length} products</div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search products in this category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              {searchTerm ? "No products found matching your search." : "No products available in this category yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCardAPI key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
