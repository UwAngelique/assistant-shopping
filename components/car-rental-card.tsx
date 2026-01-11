"use client"

import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"
import type { CarRental } from "@/lib/db"
import { useCartStore } from "@/lib/cart-store"
import { useToast } from "@/hooks/use-toast"

interface CarRentalCardProps {
  car: CarRental
}

export function CarRentalCard({ car }: CarRentalCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const { toast } = useToast()

  const handleBookNow = () => {
    addItem({
      id: car.id,
      name: `${car.brand} ${car.model}`,
      price: car.pricePerDay,
      quantity: 1,
      imageUrl: car.imageUrl || "/placeholder.svg",
      type: "car",
    })

    toast({
      title: "Car rental added",
      description: `${car.brand} ${car.model} added to your cart`,
    })
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-56 overflow-hidden bg-gray-100">
        <img
          src={car.imageUrl || "/placeholder.svg"}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-cover"
        />
        {!car.available && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Not Available</span>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-bold text-xl">{car.brand}</h3>
            <p className="text-muted-foreground">{car.model}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-red-600">RWF {car.pricePerDay}</div>
            <div className="text-xs text-muted-foreground">per day</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {car.features.map((feature, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {feature}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full bg-black hover:bg-red-600 text-white"
          disabled={!car.available}
          onClick={handleBookNow}
        >
          <Calendar className="w-4 h-4 mr-2" />
          Book Now
        </Button>
      </CardFooter>
    </Card>
  )
}
