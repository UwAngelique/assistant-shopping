"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useUserStore } from "@/lib/user-store"
import { getUserOrders, getOrderByOrderNumber, type OrderTransaction } from "@/lib/api"
import { toast } from "sonner"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShoppingCart, Package, CheckCircle, Clock, Truck, XCircle, Loader2, Home, LogOut, Gift } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function BuyerDashboardPage() {
  const router = useRouter()
  const user = useUserStore((state) => state.user)
  const logout = useUserStore((state) => state.logout)
  const [orders, setOrders] = useState<OrderTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<OrderTransaction | null>(null)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    fetchOrders()
  }, [user, router])

  const fetchOrders = async () => {
    if (!user?.id) return

    setLoading(true)
    try {
      const data = await getUserOrders(user.id)
      setOrders(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    } catch (error: any) {
      toast.error(error.message || "Failed to load orders")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/login")
  }

  const getStatusIcon = (status: string) => {
    switch (status?.toUpperCase()) {
      case "DELIVERED":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "SHIPPED":
        return <Truck className="h-5 w-5 text-blue-600" />
      case "CONFIRMED":
        return <CheckCircle className="h-5 w-5 text-yellow-600" />
      case "OPEN":
        return <Clock className="h-5 w-5 text-orange-600" />
      case "CANCELLED":
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return <Clock className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "DELIVERED":
        return "bg-green-100 text-green-800 border-green-300"
      case "SHIPPED":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "CONFIRMED":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "OPEN":
        return "bg-orange-100 text-orange-800 border-orange-300"
      case "CANCELLED":
        return "bg-red-100 text-red-800 border-red-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const getPaymentStatusColor = (isPaid: boolean) => {
    return isPaid
      ? "bg-green-100 text-green-800 border-green-300"
      : "bg-red-100 text-red-800 border-red-300"
  }

  const getStatusProgress = (status: string) => {
    const statusOrder = ["OPEN", "CONFIRMED", "SHIPPED", "DELIVERED"]
    const currentIndex = statusOrder.indexOf(status?.toUpperCase() || "OPEN")
    const totalSteps = statusOrder.length
    
    if (currentIndex === -1) return "Status: " + status
    
    const progress = ((currentIndex + 1) / totalSteps) * 100
    
    return (
      <div className="w-full">
        <div className="flex items-center justify-between text-xs mb-1">
          <span>Progress: {Math.round(progress)}%</span>
          <span>{currentIndex + 1} of {totalSteps}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${
              status === "DELIVERED" ? "bg-green-600" :
              status === "SHIPPED" ? "bg-blue-600" :
              status === "CONFIRMED" ? "bg-yellow-600" :
              "bg-orange-600"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === "OPEN" || o.status === "CONFIRMED" || o.status === "PENDING").length,
    shippedOrders: orders.filter(o => o.status === "SHIPPED").length,
    deliveredOrders: orders.filter(o => o.status === "DELIVERED").length,
    totalSpent: orders.filter(o => o.isPaid).reduce((sum, o) => sum + o.totalAmount, 0),
    pendingPayment: orders.filter(o => !o.isPaid).reduce((sum, o) => sum + o.totalAmount, 0),
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user.name}!</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/referral">
                <Gift className="h-4 w-4 mr-2" />
                Referral
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="h-4 w-4 mr-2" />
                Shop
              </Link>
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Shipped</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.shippedOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Delivered</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.deliveredOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">RWF {stats.totalSpent.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">RWF {stats.pendingPayment.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              <CardTitle>My Orders ({orders.length})</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-semibold mb-2">No orders yet</p>
                <p className="mb-4">Start shopping to see your orders here!</p>
                <Button asChild>
                  <Link href="/">Start Shopping</Link>
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Shipping Address</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell>
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-semibold">{order.items?.length || 0} item(s)</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {order.items?.slice(0, 2).map((item, idx) => (
                                <div key={idx}>{item.quantity}x {item.productName}</div>
                              ))}
                              {order.items && order.items.length > 2 && (
                                <div>+{order.items.length - 2} more</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-red-600">RWF {order.totalAmount.toFixed(2)}</TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <div className={`px-2 py-1 rounded text-xs font-semibold inline-block ${getStatusColor(order.status)}`}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(order.status)}
                                {order.status}
                              </div>
                            </div>
                            {/* Order Status Progress */}
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              {getStatusProgress(order.status)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`px-2 py-1 rounded text-xs font-semibold inline-block ${getPaymentStatusColor(order.isPaid || false)}`}>
                            {order.isPaid ? (
                              <div className="flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" />
                                PAID
                              </div>
                            ) : (
                              "UNPAID"
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-sm">
                          {order.shippingAddress || "-"}
                          {order.phone && (
                            <div className="text-xs text-muted-foreground">{order.phone}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (selectedOrder?.id === order.id) {
                                  setSelectedOrder(null)
                                } else {
                                  setSelectedOrder(order)
                                }
                              }}
                            >
                              {selectedOrder?.id === order.id ? "Hide" : "Details"}
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/order-confirmation?orderNumber=${order.orderNumber}&paymentMethod=${order.paymentMethod || ""}`}>
                                View Details
                              </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/orders/track?orderNumber=${order.orderNumber}`}>
                                Track Order
                              </Link>
                            </Button>
                          </div>
                          {selectedOrder?.id === order.id && (
                            <div className="mt-2 p-3 bg-gray-50 rounded border text-xs text-left">
                              <p className="font-semibold mb-2">Order Items:</p>
                              {order.items?.map((item, idx) => (
                                <div key={idx} className="flex justify-between mb-1">
                                  <span>{item.quantity}x {item.productName}</span>
                                  <span className="font-semibold">RWF {item.subtotal.toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

