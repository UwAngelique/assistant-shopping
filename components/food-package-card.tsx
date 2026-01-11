"use client"

import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Edit } from "lucide-react"
import type { FoodPackage } from "@/lib/db"
import { useCartStore } from "@/lib/cart-store"
import { useToast } from "@/hooks/use-toast"

interface FoodPackageCardProps {
  package: FoodPackage
}

export function FoodPackageCard({ package: pkg }: FoodPackageCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const { toast } = useToast()

  const handleAddToCart = () => {
    addItem({
      id: pkg.id,
      name: pkg.name,
      price: pkg.price,
      quantity: 1,
      imageUrl: pkg.imageUrl || "/placeholder.svg",
      type: "package",
    })

    toast({
      title: "Package added to cart",
      description: `${pkg.name} added to your cart`,
    })
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-56 overflow-hidden bg-gray-100">
        <img src={pkg.imageUrl || "/placeholder.svg"} alt={pkg.name} className="w-full h-full object-cover" />
        {pkg.customizable && <Badge className="absolute top-2 right-2 bg-red-600 text-white">Customizable</Badge>}
      </div>
      <CardContent className="p-4">
        <h3 className="font-bold text-xl mb-3">{pkg.name}</h3>
        <div className="mb-3">
          <p className="text-sm text-muted-foreground mb-2">Includes:</p>
          <ul className="space-y-1">
            {pkg.items.map((item, index) => (
              <li key={index} className="text-sm flex items-center">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="text-2xl font-bold text-red-600">RWF {pkg.price.toFixed(2)}</div>
      </CardContent>
      <CardFooter className="p-4 pt-0 gap-2">
        <Button className="flex-1 bg-black hover:bg-red-600 text-white" onClick={handleAddToCart}>
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
        {pkg.customizable && (
          <Button variant="outline" size="icon">
            <Edit className="w-4 h-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
