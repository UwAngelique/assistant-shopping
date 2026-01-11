"use client"

import type React from "react"
import Link from "next/link"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import type { Product } from "@/lib/api"
import { useCartStore } from "@/lib/cart-store"
import { toast } from "sonner"

interface ProductCardProps {
  product: Product
}

export function ProductCardAPI({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    addItem({
      id: product.id.toString(),
      name: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl || "/placeholder.svg",
      type: "product",
    })

    toast.success(`${product.name} added to your cart`)
  }

  const inStock = product.quantity > 0

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
      <Link href={`/product/${product.id}`}>
        <div className="relative h-64 overflow-hidden bg-gray-100">
          <img
            src={product.imageUrl || "/placeholder.svg"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder.svg"
            }}
          />
          {!inStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-bold text-lg">Out of Stock</span>
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-red-600 transition-colors text-balance">
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2 text-pretty">
          {product.description || "No description available"}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-red-600">RWF {product.price.toFixed(2)}</span>
          <span className="text-sm text-muted-foreground">Stock: {product.quantity}</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full bg-black hover:bg-red-600 text-white"
          disabled={!inStock}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  )
}

