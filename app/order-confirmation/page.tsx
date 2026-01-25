"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle, Loader2, Smartphone, Copy, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { getOrderByOrderNumber, getPaymentSettingByMethod, type OrderTransaction } from "@/lib/api"
import { toast } from "sonner"
import { generateUSSDCode } from "@/lib/payment-utils"
import QRCode from "qrcode"

function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get("orderNumber")
  const paymentMethod = searchParams.get("paymentMethod")
  const [order, setOrder] = useState<OrderTransaction | null>(null)
  const [loading, setLoading] = useState(true)
  const [paymentSetting, setPaymentSetting] = useState<any>(null)
  const [ussdCode, setUssdCode] = useState<string | null>(null)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null)
  const [qrCodeError, setQrCodeError] = useState<string | null>(null)

  useEffect(() => {
    if (orderNumber) {
      fetchOrder()
    } else {
      setLoading(false)
    }
  }, [orderNumber])

  // Generate QR code whenever USSD code is available
  useEffect(() => {
    console.log("QR Code useEffect triggered. ussdCode:", ussdCode, "qrCodeDataUrl:", qrCodeDataUrl, "qrCodeError:", qrCodeError)
    
    if (ussdCode && !qrCodeDataUrl && !qrCodeError) {
      console.log("Starting QR code generation for:", ussdCode)
      setQrCodeError(null)
      
      const generateQR = async () => {
        try {
          console.log("Calling QRCode.toDataURL with:", ussdCode)
          const qrDataUrl: string = await QRCode.toDataURL(ussdCode, {
            width: 256,
            margin: 2
          })
          console.log("QR code generated successfully, length:", qrDataUrl.length, "starts with data:image:", qrDataUrl.startsWith('data:image'))
          console.log("QR code preview (first 100 chars):", qrDataUrl.substring(0, 100))
          
          if (qrDataUrl && qrDataUrl.startsWith('data:image')) {
            console.log("Setting QR code data URL - QR code should now be visible")
            setQrCodeDataUrl(qrDataUrl)
          } else {
            console.error("Invalid QR code data URL format. First 100 chars:", qrDataUrl.substring(0, 100))
            setQrCodeError("Invalid QR code format")
          }
        } catch (error: any) {
          console.error("Error generating QR code in useEffect:", error, error?.message, error?.stack)
          // Try fallback with minimal options
          try {
            console.log("Trying fallback QR code generation with minimal options...")
            const qrDataUrl: string = await QRCode.toDataURL(ussdCode)
            console.log("Fallback QR code generated, length:", qrDataUrl.length)
            if (qrDataUrl && qrDataUrl.startsWith('data:image')) {
              console.log("Fallback QR code is valid, setting it")
              setQrCodeDataUrl(qrDataUrl)
            } else {
              console.error("Fallback QR code is invalid")
              setQrCodeError("Failed to generate valid QR code")
            }
          } catch (fallbackError: any) {
            console.error("Fallback QR code generation failed:", fallbackError, fallbackError?.message, fallbackError?.stack)
            setQrCodeError(fallbackError?.message || "Failed to generate QR code")
            toast.error("Failed to generate QR code. Please use the USSD code manually.")
          }
        }
      }
      generateQR()
    } else {
      console.log("QR code generation skipped. Conditions:", {
        hasUssdCode: !!ussdCode,
        hasQrCodeDataUrl: !!qrCodeDataUrl,
        hasQrCodeError: !!qrCodeError
      })
    }
  }, [ussdCode, qrCodeDataUrl, qrCodeError])

  const fetchOrder = async () => {
    if (!orderNumber) {
      console.log("No order number provided")
      setLoading(false)
      return
    }

    console.log("Fetching order with number:", orderNumber, "paymentMethod from URL:", paymentMethod)

    try {
      const orderData = await getOrderByOrderNumber(orderNumber)
      console.log("Order data fetched:", orderData)
      setOrder(orderData)

      // Use paymentMethod from URL params or from order data
      const methodToUse = paymentMethod || orderData.paymentMethod
      console.log("Payment method to use:", methodToUse, "from URL:", paymentMethod, "from order:", orderData.paymentMethod)

      // Fetch payment setting if payment method is provided and not ON_DELIVERY
      if (methodToUse && methodToUse !== "ON_DELIVERY") {
        console.log("Fetching payment setting for method:", methodToUse)
        try {
          const setting = await getPaymentSettingByMethod(methodToUse)
          console.log("Payment setting fetched:", setting)
          setPaymentSetting(setting)
          
          if (setting?.paymentValue && orderData) {
            console.log("Generating USSD code with:", {
              method: methodToUse,
              paymentValue: setting.paymentValue,
              amount: orderData.totalAmount
            })
            const code = generateUSSDCode(methodToUse, setting.paymentValue, orderData.totalAmount)
            console.log("Generated USSD code:", code)
            setUssdCode(code)
            
            // Set USSD code - QR will be generated in useEffect
            if (code) {
              console.log("USSD code set successfully, QR will be generated in useEffect")
            } else {
              console.warn("No USSD code generated for payment method:", methodToUse, "with paymentValue:", setting.paymentValue)
              toast.error("Failed to generate payment code. Please contact support.")
            }
          } else {
            console.warn("Payment setting missing paymentValue. Setting:", setting, "Order:", orderData)
            if (!setting) {
              console.error(`Payment method ${methodToUse} not found in settings`)
              toast.error(`Payment method ${methodToUse} not configured. Please contact support.`)
            } else if (!setting.paymentValue) {
              console.error(`Payment method ${methodToUse} has no paymentValue`)
              toast.error(`Payment method ${methodToUse} is missing payment details. Please configure it in seller dashboard.`)
            }
          }
        } catch (error: any) {
          console.error("Error fetching payment setting:", error, error?.message, error?.stack)
          toast.error("Failed to load payment information: " + (error?.message || "Unknown error"))
        }
      } else {
        console.log("Payment method is ON_DELIVERY or not set:", methodToUse)
      }
    } catch (error: any) {
      console.error("Error fetching order:", error, error?.message, error?.stack)
      toast.error("Failed to load order details: " + (error?.message || "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  const copyUSSDCode = () => {
    if (ussdCode) {
      navigator.clipboard.writeText(ussdCode)
      toast.success("USSD code copied to clipboard!")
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

              {/* Payment Instructions */}
              {((paymentMethod && paymentMethod !== "ON_DELIVERY") || (order.paymentMethod && order.paymentMethod !== "ON_DELIVERY")) && ussdCode && (
                <div className="border-t pt-4 mt-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    Payment Instructions
                  </h3>
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">To complete your payment:</p>
                          <div className="bg-white p-4 rounded-lg border-2 border-blue-300">
                            <div className="flex items-center justify-between mb-2">
                              <code className="text-lg font-mono font-bold text-blue-700">{ussdCode}</code>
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
                            <p className="text-xs text-muted-foreground">
                              Dial this code on your phone to complete payment via {paymentSetting?.displayName || paymentMethod || order.paymentMethod}
                            </p>
                          </div>
                        </div>

                        {/* QR Code Display */}
                        {ussdCode && (
                          <div className="text-center">
                            <h4 className="text-sm font-semibold mb-3">Scan QR Code to Pay</h4>
                            <div className="inline-block p-4 bg-white rounded-lg border-2 border-blue-300">
                              {qrCodeDataUrl ? (
                                <>
                                  <img
                                    src={qrCodeDataUrl}
                                    alt="Payment QR Code"
                                    className="h-48 w-48 mx-auto border border-gray-200 rounded"
                                    onError={(e) => {
                                      console.error("QR code image failed to load")
                                      setQrCodeError("QR code image failed to load")
                                      e.currentTarget.style.display = 'none'
                                    }}
                                    onLoad={() => {
                                      console.log("QR code image loaded successfully")
                                    }}
                                  />
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Scan with your phone to dial the payment code
                                  </p>
                                </>
                              ) : qrCodeError ? (
                                <>
                                  <div className="h-48 w-48 mx-auto flex flex-col items-center justify-center bg-red-50 rounded border border-red-200">
                                    <QrCode className="h-16 w-16 text-red-400 mb-2" />
                                    <p className="text-xs text-red-600 font-semibold mb-1">QR Code Error</p>
                                    <p className="text-xs text-red-500">{qrCodeError}</p>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Please use the USSD code below instead
                                  </p>
                                </>
                              ) : (
                                <>
                                  <div className="h-48 w-48 mx-auto flex flex-col items-center justify-center bg-gray-50 rounded border border-gray-200">
                                    <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-2" />
                                    <p className="text-xs text-muted-foreground">
                                      Generating QR code...
                                    </p>
                                  </div>
                                </>
                              )}
                              <div className="mt-3 p-2 bg-gray-100 rounded">
                                <p className="text-xs font-semibold mb-1">USSD Code:</p>
                                <p className="text-xs font-mono break-all text-center">{ussdCode}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-yellow-800">
                            <strong>Note:</strong> After dialing the code, confirm the payment. Your order will be processed once payment is confirmed.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {((paymentMethod === "ON_DELIVERY") || (order.paymentMethod === "ON_DELIVERY")) && (
                <div className="border-t pt-4 mt-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-800">
                      <strong>Pay on Delivery:</strong> You will pay when your order is delivered.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-8">
            {((paymentMethod === "ON_DELIVERY") || (order?.paymentMethod === "ON_DELIVERY"))
              ? "Your order has been confirmed and will be delivered soon. Payment will be collected upon delivery."
              : ((paymentMethod && paymentMethod !== "ON_DELIVERY") || (order?.paymentMethod && order.paymentMethod !== "ON_DELIVERY"))
              ? "Please complete payment using the instructions above. Your order will be processed once payment is confirmed."
              : "Your order has been confirmed and will be processed shortly. You will receive an email confirmation with tracking details."}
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

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    }>
      <OrderConfirmationContent />
    </Suspense>
  )
}

