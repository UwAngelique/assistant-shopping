"use client"

import type React from "react"

import { useCartStore } from "@/lib/cart-store"
import { useUserStore } from "@/lib/user-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createOrder } from "@/lib/api"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCartStore()
  const user = useUserStore((state) => state.user)
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    phone: "",
    shippingAddress: "",
  })

  useEffect(() => {
    if (!user) {
      toast.error("Please login to continue")
      router.push("/login")
      return
    }

    if (items.length === 0) {
      router.push("/cart")
      return
    }

    // Pre-fill form with user data
    if (user.phone) {
      setFormData((prev) => ({ ...prev, phone: user.phone || "" }))
    }
    if (user.address) {
      setFormData((prev) => ({ ...prev, shippingAddress: user.address || "" }))
    }
  }, [user, items, router])

  const subtotal = getTotalPrice()
  const shipping = 10
  const total = subtotal + shipping

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      toast.error("Please login to continue")
      router.push("/login")
      return
    }

    if (!formData.shippingAddress.trim()) {
      toast.error("Shipping address is required")
      return
    }

    setLoading(true)
    try {
      const orderItems = items.map((item) => ({
        productName: item.name,
        price: item.price,
        quantity: item.quantity,
      }))

      const order = await createOrder({
        userId: user.id,
        items: orderItems,
        shippingAddress: formData.shippingAddress,
        phone: formData.phone || undefined,
      })

      clearCart()
      toast.success("Order placed successfully!")
      router.push(`/order-confirmation?orderNumber=${order.orderNumber}`)
    } catch (error: any) {
      toast.error(error.message || "Failed to place order")
    } finally {
      setLoading(false)
    }
  }

  if (!user || items.length === 0) {
    return null
  }

  if (items.length === 0) {
    router.push("/cart")
    return null
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* User Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="userName">Name</Label>
                    <Input id="userName" value={user.name} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="userEmail">Email</Label>
                    <Input id="userEmail" type="email" value={user.email} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter your phone number"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="shippingAddress">Full Address</Label>
                    <Input
                      id="shippingAddress"
                      value={formData.shippingAddress}
                      onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                      placeholder="Street address, City, State, ZIP Code"
                      required
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {item.name} x{item.quantity}
                        </span>
                        <span className="font-medium">RWF {(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">RWF {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium">RWF {shipping.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-red-600">RWF {total.toFixed(2)}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-black hover:bg-red-600 text-white"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Place Order"
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
