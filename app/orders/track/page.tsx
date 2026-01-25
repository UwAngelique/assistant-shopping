"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getOrderByOrderNumber, type OrderTransaction } from "@/lib/api"
import { toast } from "sonner"
import Link from "next/link"
import { CheckCircle, Clock, Truck, XCircle, Package, Loader2, ArrowLeft } from "lucide-react"

export default function OrderTrackingPage() {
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

  const getStatusSteps = () => {
    return [
      { status: "OPEN", label: "Order Placed", icon: Package, description: "Your order has been received" },
      { status: "CONFIRMED", label: "Confirmed", icon: CheckCircle, description: "Order confirmed and being prepared" },
      { status: "SHIPPED", label: "Shipped", icon: Truck, description: "Order is on the way" },
      { status: "DELIVERED", label: "Delivered", icon: CheckCircle, description: "Order has been delivered" },
    ]
  }

  const getCurrentStatusIndex = (status: string) => {
    const steps = getStatusSteps()
    return steps.findIndex(step => step.status === status?.toUpperCase()) || 0
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Order not found</p>
            <Button asChild>
              <Link href="/buyer/dashboard">Back to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const statusSteps = getStatusSteps()
  const currentIndex = getCurrentStatusIndex(order.status)

  return (
    <div className="min-h-screen py-12 bg-gray-50">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-6">
          <Button variant="ghost" asChild className="mb-4">
            <Link href="/buyer/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <h1 className="text-4xl font-bold mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">Order Number: {order.orderNumber}</p>
        </div>

        <div className="grid gap-6">
          {/* Order Status Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = index <= currentIndex
                  const isCurrent = index === currentIndex
                  const isPending = index > currentIndex

                  return (
                    <div key={step.status} className="flex items-start gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? "bg-green-100 text-green-600"
                          : isCurrent
                          ? "bg-blue-100 text-blue-600 animate-pulse"
                          : "bg-gray-100 text-gray-400"
                      }`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1 pt-2">
                        <div className={`font-semibold ${
                          isCompleted ? "text-green-600" :
                          isCurrent ? "text-blue-600" :
                          "text-gray-400"
                        }`}>
                          {step.label}
                        </div>
                        <div className="text-sm text-muted-foreground">{step.description}</div>
                        {isCurrent && (
                          <div className="mt-1 text-xs text-blue-600 font-medium">Current Status</div>
                        )}
                      </div>
                      {index < statusSteps.length - 1 && (
                        <div className={`absolute left-6 w-0.5 h-12 ${
                          isCompleted ? "bg-green-300" : "bg-gray-200"
                        }`} style={{ marginTop: "3rem" }} />
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Order Details */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Number:</span>
                  <span className="font-semibold">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Date:</span>
                  <span className="font-medium">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount:</span>
                  <span className="font-bold text-red-600 text-lg">RWF {order.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Status:</span>
                  <span className={`font-semibold ${
                    order.isPaid ? "text-green-600" : "text-red-600"
                  }`}>
                    {order.isPaid ? "PAID" : "UNPAID"}
                  </span>
                </div>
                {order.paymentMethod && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method:</span>
                    <span className="font-medium">{order.paymentMethod.replace(/_/g, " ")}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Shipping Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {order.shippingAddress && (
                  <div>
                    <span className="text-muted-foreground">Address:</span>
                    <p className="font-medium mt-1">{order.shippingAddress}</p>
                  </div>
                )}
                {order.phone && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone:</span>
                    <span className="font-medium">{order.phone}</span>
                  </div>
                )}
                {order.user && (
                  <div>
                    <span className="text-muted-foreground">Customer:</span>
                    <p className="font-medium mt-1">{order.user.name}</p>
                    <p className="text-sm text-muted-foreground">{order.user.email}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Items */}
          {order.items && order.items.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-sm text-muted-foreground">
                          Quantity: {item.quantity} × RWF {item.price.toFixed(2)}
                        </div>
                      </div>
                      <div className="font-bold text-red-600">
                        RWF {item.subtotal.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button asChild className="flex-1">
              <Link href="/buyer/dashboard">Back to Dashboard</Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link href={`/order-confirmation?orderNumber=${order.orderNumber}&paymentMethod=${order.paymentMethod || ""}`}>
                View Full Details
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
