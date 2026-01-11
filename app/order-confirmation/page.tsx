"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { getOrderByOrderNumber, type OrderTransaction } from "@/lib/api"
import { toast } from "sonner"

export default function OrderConfirmationPage() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get("orderNumber")
  const [order, setOrder] = useState<OrderTransaction | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (orderNumber) {
      fetchOrder()
    } else {
      setLoading(false)
    }
  }, [orderNumber])

  const fetchOrder = async () => {
    if (!orderNumber) return

    try {
      const orderData = await getOrderByOrderNumber(orderNumber)
      setOrder(orderData)
    } catch (error: any) {
      console.error("Error fetching order:", error)
      toast.error("Failed to load order details")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-8">
          <CheckCircle className="mx-auto h-24 w-24 text-green-600 mb-6" />
          <h1 className="text-4xl font-bold mb-4">Order Confirmed!</h1>
          <p className="text-muted-foreground text-lg mb-2">Thank you for your purchase</p>
        </div>

        {order && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Number:</span>
                <span className="font-semibold">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-semibold capitalize">{order.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="font-bold text-red-600 text-lg">RWF {order.totalAmount.toFixed(2)}</span>
              </div>
              {order.shippingAddress && (
                <div>
                  <span className="text-muted-foreground">Shipping Address:</span>
                  <p className="font-medium">{order.shippingAddress}</p>
                </div>
              )}
              {order.phone && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="font-medium">{order.phone}</span>
                </div>
              )}

              {order.items && order.items.length > 0 && (
                <div className="border-t pt-4 mt-4">
                  <h3 className="font-semibold mb-3">Order Items</h3>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.productName} x {item.quantity}
                        </span>
                        <span className="font-medium">RWF {item.subtotal.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-8">
            Your order has been confirmed and will be processed shortly. You will receive an email confirmation with
            tracking details.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="bg-black hover:bg-red-600">
              <Link href="/">Continue Shopping</Link>
            </Button>
            {order && (
              <Button variant="outline" asChild>
                <Link href={`/orders?userId=${order.user.id}`}>View All Orders</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

