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
import { createOrder, getActivePaymentSettings, type PaymentSettings } from "@/lib/api"
import { toast } from "sonner"
import { Loader2, CreditCard, Smartphone, Truck, QrCode, Copy } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import Swal from "sweetalert2"
import { generateUSSDCode } from "@/lib/payment-utils"
import QRCode from "qrcode"

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCartStore()
  const user = useUserStore((state) => state.user)
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [paymentMethods, setPaymentMethods] = useState<PaymentSettings[]>([])
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    shippingAddress: "",
  })
  const [ussdCode, setUssdCode] = useState<string | null>(null)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null)
  const [generatingQR, setGeneratingQR] = useState(false)

  useEffect(() => {
    if (items.length === 0) {
      router.push("/cart")
      return
    }

    // Pre-fill form with user data if logged in
    if (user) {
      if (user.name) {
        setFormData((prev) => ({ ...prev, name: user.name || "" }))
      }
      if (user.email) {
        setFormData((prev) => ({ ...prev, email: user.email || "" }))
      }
      if (user.phone) {
        setFormData((prev) => ({ ...prev, phone: user.phone || "" }))
      }
      if (user.address) {
        setFormData((prev) => ({ ...prev, shippingAddress: user.address || "" }))
      }
    }

    // Fetch payment methods
    const fetchPaymentMethods = async () => {
      try {
        const methods = await getActivePaymentSettings()
        // Ensure ON_DELIVERY is always included and active
        const hasOnDelivery = methods.some(m => m.paymentMethod === "ON_DELIVERY")
        if (!hasOnDelivery) {
          methods.push({
            id: 0,
            paymentMethod: "ON_DELIVERY",
            paymentValue: "",
            isActive: true,
            displayName: "Pay on Delivery"
          })
        }
        setPaymentMethods(methods)
        // Set default to ON_DELIVERY if available, otherwise first active method
        const onDelivery = methods.find(m => m.paymentMethod === "ON_DELIVERY")
        if (onDelivery && onDelivery.isActive) {
          setSelectedPaymentMethod("ON_DELIVERY")
        } else if (methods.length > 0) {
          setSelectedPaymentMethod(methods[0].paymentMethod)
        }
      } catch (error) {
        console.error("Failed to load payment methods:", error)
      }
    }
    fetchPaymentMethods()
  }, [user, items, router])

  const subtotal = getTotalPrice()
  const shipping = 10
  const total = subtotal + shipping

  // Generate QR code when mobile money payment method is selected
  useEffect(() => {
    const generatePaymentQR = async () => {
      // Reset QR code when payment method changes
      setUssdCode(null)
      setQrCodeDataUrl(null)

      // Only generate for mobile money methods (not ON_DELIVERY)
      if (selectedPaymentMethod && selectedPaymentMethod !== "ON_DELIVERY") {
        const selectedMethod = paymentMethods.find(m => m.paymentMethod === selectedPaymentMethod)
        
        if (selectedMethod?.paymentValue && total > 0) {
          setGeneratingQR(true)
          try {
            // Generate USSD code
            const code = generateUSSDCode(selectedPaymentMethod, selectedMethod.paymentValue, total)
            if (code) {
              setUssdCode(code)
              
              // Generate QR code
              try {
                const qrDataUrl = await QRCode.toDataURL(code, {
                  width: 256,
                  margin: 2
                })
                setQrCodeDataUrl(qrDataUrl)
              } catch (error) {
                console.error("Error generating QR code:", error)
              }
            }
          } catch (error) {
            console.error("Error generating payment code:", error)
          } finally {
            setGeneratingQR(false)
          }
        }
      }
    }

    generatePaymentQR()
  }, [selectedPaymentMethod, paymentMethods, total])

  const copyUSSDCode = () => {
    if (ussdCode) {
      navigator.clipboard.writeText(ussdCode)
      toast.success("USSD code copied to clipboard!")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate guest checkout fields if not logged in
    if (!user) {
      if (!formData.name.trim()) {
        toast.error("Name is required")
        return
      }
      if (!formData.email.trim()) {
        toast.error("Email is required")
        return
      }
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        toast.error("Please enter a valid email address")
        return
      }
    }

    if (!formData.shippingAddress.trim()) {
      toast.error("Shipping address is required")
      return
    }

    if (!selectedPaymentMethod) {
      toast.error("Please select a payment method")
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
        ...(user ? { userId: user.id } : {}),
        items: orderItems,
        shippingAddress: formData.shippingAddress,
        phone: formData.phone || undefined,
        paymentMethod: selectedPaymentMethod,
        // Guest checkout fields
        ...(!user ? {
          guestName: formData.name,
          guestEmail: formData.email,
          guestAddress: formData.shippingAddress,
        } : {}),
      })

      clearCart()
      
      // Show SweetAlert success notification
      await Swal.fire({
        title: "Order Placed Successfully!",
        text: `Your order #${order.orderNumber} has been confirmed. You will be redirected to view order details.`,
        icon: "success",
        confirmButtonText: "View Order Details",
        confirmButtonColor: "#dc2626",
        allowOutsideClick: false,
        allowEscapeKey: false,
        showClass: {
          popup: "animate-in fade-in-0 zoom-in-95 duration-200"
        },
        hideClass: {
          popup: "animate-out fade-out-0 zoom-out-95 duration-200"
        }
      })
      
      router.push(`/order-confirmation?orderNumber=${order.orderNumber}&paymentMethod=${selectedPaymentMethod}`)
    } catch (error: any) {
      toast.error(error.message || "Failed to place order")
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        {/* Login/Guest Choice Section */}
        {!user && (
          <Card className="mb-6 border-2 border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Continue as Guest or Sign In</h3>
                  <p className="text-sm text-muted-foreground">
                    Sign in for faster checkout and order tracking, or continue as a guest.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/login")}
                  className="ml-4"
                >
                  Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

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
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      required={!user}
                      disabled={!!user}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email address"
                      required={!user}
                      disabled={!!user}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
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

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select your preferred payment method. Pay on Delivery is always available.
                  </p>
                </CardHeader>
                <CardContent>
                  {paymentMethods.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No payment methods available. Please contact support.</p>
                    </div>
                  ) : (
                    <RadioGroup value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                      <div className="space-y-3">
                        {paymentMethods
                          .filter(method => method.isActive)
                          .map((method) => (
                            <div key={method.id || method.paymentMethod} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                              <RadioGroupItem value={method.paymentMethod} id={method.paymentMethod} />
                              <Label
                                htmlFor={method.paymentMethod}
                                className="flex-1 cursor-pointer flex items-center gap-3"
                              >
                                {method.paymentMethod === "ON_DELIVERY" && <Truck className="h-5 w-5 text-gray-600" />}
                                {method.paymentMethod === "MOMO_CODE" && <Smartphone className="h-5 w-5 text-blue-600" />}
                                {method.paymentMethod === "MTN_NUMBER" && <Smartphone className="h-5 w-5 text-yellow-600" />}
                                {method.paymentMethod === "TIGO_NUMBER" && <Smartphone className="h-5 w-5 text-red-600" />}
                                {method.paymentMethod === "AIRTEL_NUMBER" && <Smartphone className="h-5 w-5 text-purple-600" />}
                                <div>
                                  <div className="font-medium">{method.displayName || method.paymentMethod}</div>
                                  {method.paymentValue && method.paymentMethod !== "ON_DELIVERY" && (
                                    <div className="text-sm text-muted-foreground">{method.paymentValue}</div>
                                  )}
                                  {method.paymentMethod === "ON_DELIVERY" && (
                                    <div className="text-sm text-muted-foreground">Pay when your order arrives</div>
                                  )}
                                </div>
                              </Label>
                            </div>
                          ))}
                      </div>
                    </RadioGroup>
                  )}

                  {/* QR Code Display for Mobile Money Payments */}
                  {selectedPaymentMethod && selectedPaymentMethod !== "ON_DELIVERY" && (
                    <div className="mt-6 pt-6 border-t">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <QrCode className="h-5 w-5 text-blue-600" />
                          Payment Instructions
                        </h3>
                        
                        {generatingQR ? (
                          <div className="text-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">Generating payment QR code...</p>
                          </div>
                        ) : ussdCode && qrCodeDataUrl ? (
                          <div className="space-y-4">
                            <div className="text-center">
                              <p className="text-sm font-medium mb-3">Scan QR Code to Pay</p>
                              <div className="inline-block p-4 bg-white rounded-lg border-2 border-blue-300">
                                <img
                                  src={qrCodeDataUrl}
                                  alt="Payment QR Code"
                                  className="h-48 w-48 mx-auto border border-gray-200 rounded"
                                />
                                <p className="text-xs text-muted-foreground mt-2">
                                  Scan with your phone to dial the payment code
                                </p>
                              </div>
                            </div>
                            
                            <div className="bg-white p-4 rounded-lg border-2 border-blue-300">
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-medium">USSD Code:</p>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={copyUSSDCode}
                                  className="ml-2"
                                >
                                  <Copy className="h-4 w-4 mr-1" />
                                  Copy
                                </Button>
                              </div>
                              <code className="text-lg font-mono font-bold text-blue-700 break-all block">
                                {ussdCode}
                              </code>
                              <p className="text-xs text-muted-foreground mt-2">
                                Or dial this code manually on your phone
                              </p>
                            </div>

                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                              <p className="text-sm text-yellow-800">
                                <strong>Note:</strong> After completing payment, click "Place Order" to confirm your order.
                              </p>
                            </div>
                          </div>
                        ) : ussdCode ? (
                          <div className="bg-white p-4 rounded-lg border-2 border-blue-300">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm font-medium">USSD Code:</p>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={copyUSSDCode}
                                className="ml-2"
                              >
                                <Copy className="h-4 w-4 mr-1" />
                                Copy
                              </Button>
                            </div>
                            <code className="text-lg font-mono font-bold text-blue-700 break-all block">
                              {ussdCode}
                            </code>
                            <p className="text-xs text-muted-foreground mt-2">
                              Dial this code on your phone to complete payment
                            </p>
                          </div>
                        ) : (
                          <div className="text-center py-4 text-muted-foreground">
                            <p className="text-sm">Unable to generate payment code. Please contact support.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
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
