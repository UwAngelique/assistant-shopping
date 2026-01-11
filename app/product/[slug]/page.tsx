"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Heart, Share2, Minus, Plus, Loader2 } from "lucide-react"
import Link from "next/link"
import { getProducts, getCategories, type Product, type Category } from "@/lib/api"
import { useCartStore } from "@/lib/cart-store"
import { toast } from "sonner"

export default function ProductPage() {
  const params = useParams()
  const productId = params.slug as string
  const [product, setProduct] = useState<Product | null>(null)
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    fetchProduct()
  }, [productId])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const products = await getProducts()
      const foundProduct = products.find((p) => p.id.toString() === productId)
      
      if (!foundProduct) {
        toast.error("Product not found")
        return
      }

      setProduct(foundProduct)
      
      if (foundProduct.category) {
        setCategory(foundProduct.category)
      } else {
        // Try to get category from categories list
        const categories = await getCategories()
        // Category should be in product.category, but just in case
        setCategory(null)
      }
    } catch (error: any) {
      console.error("Error fetching product:", error)
      toast.error(error.message || "Failed to load product")
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!product) return

    addItem({
      id: product.id.toString(),
      name: product.name,
      price: product.price,
      quantity: quantity,
      imageUrl: product.imageUrl || "/placeholder.svg",
      type: "product",
    })
    
    toast.success(`${quantity} x ${product.name} added to your cart`)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-lg">Product not found</p>
      </div>
    )
  }

  const inStock = product.quantity > 0
  const maxQuantity = product.quantity

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-red-600">
            Home
          </Link>
          {category && (
            <>
              <span>/</span>
              <Link href={`/category/${category.id}`} className="hover:text-red-600">
                {category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
              <img
                src={product.imageUrl || "/placeholder.svg"}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.svg"
                }}
              />
              {!inStock && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Badge className="bg-red-600 text-white text-lg px-4 py-2">Out of Stock</Badge>
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <p className="text-muted-foreground text-lg">{product.description || "No description available"}</p>
            </div>

            <div className="flex items-baseline gap-4">
              <span className="text-4xl font-bold text-red-600">RWF {product.price.toFixed(2)}</span>
              {!inStock && <Badge variant="destructive">Out of Stock</Badge>}
            </div>

            {/* Quantity Selector */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Quantity</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={!inStock}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                    disabled={!inStock || quantity >= maxQuantity}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {maxQuantity} available
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  size="lg"
                  className="flex-1 bg-black hover:bg-red-600 text-white"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                <Button size="lg" variant="outline">
                  <Heart className="w-5 h-5" />
                </Button>
                <Button size="lg" variant="outline">
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Product Details */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-3">Product Details</h3>
              <dl className="space-y-2">
                {category && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Category</dt>
                    <dd className="font-medium">{category.name}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Availability</dt>
                  <dd className="font-medium">{inStock ? "In Stock" : "Out of Stock"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Stock Quantity</dt>
                  <dd className="font-medium">{product.quantity}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Product ID</dt>
                  <dd className="font-medium">#{product.id}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
