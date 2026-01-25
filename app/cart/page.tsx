"use client"

import { useCartStore } from "@/lib/cart-store"
import { CartItemComponent } from "@/components/cart-item"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBag, Tag, Truck, Smartphone } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { getActivePaymentSettings, type PaymentSettings } from "@/lib/api"

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore()
  const [referralCode, setReferralCode] = useState("")
  const [discount, setDiscount] = useState(0)
  const [paymentMethods, setPaymentMethods] = useState<PaymentSettings[]>([])

  const subtotal = getTotalPrice()
  const shipping = subtotal > 0 ? 10 : 0
  const total = subtotal + shipping - discount

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const methods = await getActivePaymentSettings()
        // Ensure ON_DELIVERY is always included
        const hasOnDelivery = methods.some((m: PaymentSettings) => m.paymentMethod === "ON_DELIVERY")
        if (!hasOnDelivery) {
          methods.push({
            id: 0,
            paymentMethod: "ON_DELIVERY",
            paymentValue: "",
            isActive: true,
            displayName: "Pay on Delivery"
          })
        }
        setPaymentMethods(methods.filter((m: PaymentSettings) => m.isActive))
      } catch (error) {
        console.error("Failed to load payment methods:", error)
      }
    }
    fetchPaymentMethods()
  }, [])

  const applyReferralCode = () => {
    // Mock referral code validation
    if (referralCode.toUpperCase() === "SAVE10") {
      setDiscount(subtotal * 0.1)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="mx-auto h-24 w-24 text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Start shopping to add items to your cart</p>
          <Button asChild className="bg-black hover:bg-red-600">
            <Link href="/">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Cart Items ({items.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {items.map((item) => (
                  <CartItemComponent
                    key={item.id}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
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
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">RWF {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium">RWF {shipping.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span className="font-medium">-RWF {discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-red-600">RWF {total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Referral Code</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter code"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                    />
                    <Button variant="outline" onClick={applyReferralCode}>
                      <Tag className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Payment Methods Preview */}
                {paymentMethods.length > 0 && (
                  <div className="space-y-2 pt-4 border-t">
                    <label className="text-sm font-medium">Available Payment Methods</label>
                    <div className="space-y-2">
                      {paymentMethods.slice(0, 3).map((method) => (
                        <div key={method.id || method.paymentMethod} className="flex items-center gap-2 text-sm text-muted-foreground">
                          {method.paymentMethod === "ON_DELIVERY" && <Truck className="h-4 w-4" />}
                          {(method.paymentMethod === "MOMO_CODE" || method.paymentMethod === "MTN_NUMBER" || method.paymentMethod === "TIGO_NUMBER" || method.paymentMethod === "AIRTEL_NUMBER") && <Smartphone className="h-4 w-4" />}
                          <span>{method.displayName || method.paymentMethod}</span>
                        </div>
                      ))}
                      {paymentMethods.length > 3 && (
                        <p className="text-xs text-muted-foreground">+{paymentMethods.length - 3} more options</p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex-col gap-2">
                <Button className="w-full bg-black hover:bg-red-600 text-white" size="lg" asChild>
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
                <Button variant="outline" className="w-full bg-transparent" asChild>
                  <Link href="/">Continue Shopping</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
