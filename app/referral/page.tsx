"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Copy, Share2, DollarSign, Users, TrendingUp, Gift } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ReferralPage() {
  const [referralCode] = useState("SHOP2024ABC")
  const [copied, setCopied] = useState(false)

  const referralLink = `https://shoppingassistant.com?ref=${referralCode}`

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareReferral = () => {
    if (navigator.share) {
      navigator
        .share({
          title: "Shopping Assistant",
          text: `Join Shopping Assistant and get amazing deals! Use my referral code: ${referralCode}`,
          url: referralLink,
        })
        .catch(() => {})
    }
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-red-100 rounded-full mb-4">
            <Gift className="h-12 w-12 text-red-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Earn Money with Referrals</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Share your referral code with friends and earn commissions on every purchase they make. Start earning today!
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">$243.50</div>
              <p className="text-xs text-green-600 flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12% this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Referrals</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">23</div>
              <p className="text-xs text-muted-foreground mt-1">Total people referred</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Commission Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">10%</div>
              <p className="text-xs text-muted-foreground mt-1">On all purchases</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="share" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="share">Share Your Code</TabsTrigger>
            <TabsTrigger value="earnings">Earnings History</TabsTrigger>
          </TabsList>

          <TabsContent value="share" className="space-y-6">
            {/* Referral Code Card */}
            <Card>
              <CardHeader>
                <CardTitle>Your Referral Code</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Referral Code</label>
                  <div className="flex gap-2">
                    <Input value={referralCode} readOnly className="text-lg font-mono" />
                    <Button variant="outline" onClick={copyToClipboard}>
                      <Copy className="h-4 w-4 mr-2" />
                      {copied ? "Copied!" : "Copy"}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Referral Link</label>
                  <div className="flex gap-2">
                    <Input value={referralLink} readOnly className="text-sm" />
                    <Button variant="outline" onClick={shareReferral}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* How It Works */}
            <Card>
              <CardHeader>
                <CardTitle>How It Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold">
                      1
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Share Your Code</h3>
                      <p className="text-sm text-muted-foreground">
                        Share your unique referral code or link with friends, family, and followers
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold">
                      2
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">They Make a Purchase</h3>
                      <p className="text-sm text-muted-foreground">
                        When someone uses your code to make a purchase, you earn a commission
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold">
                      3
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Earn Rewards</h3>
                      <p className="text-sm text-muted-foreground">
                        Get 10% commission on every purchase made by your referrals
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Benefits */}
            <Card className="bg-gradient-to-br from-red-600 to-black text-white">
              <CardHeader>
                <CardTitle>Referral Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <span className="text-red-300 mt-0.5">✓</span>
                    <span>Earn 10% commission on all purchases</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-300 mt-0.5">✓</span>
                    <span>Your referrals get 5% discount on first order</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-300 mt-0.5">✓</span>
                    <span>Unlimited referrals - no cap on earnings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-300 mt-0.5">✓</span>
                    <span>Fast payouts - receive earnings within 7 days</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-300 mt-0.5">✓</span>
                    <span>Track your earnings in real-time</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="earnings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { date: "2024-01-15", referral: "john@example.com", amount: 29.99, status: "paid" },
                    { date: "2024-01-14", referral: "jane@example.com", amount: 14.99, status: "paid" },
                    { date: "2024-01-13", referral: "bob@example.com", amount: 49.99, status: "pending" },
                    { date: "2024-01-12", referral: "alice@example.com", amount: 19.99, status: "paid" },
                    { date: "2024-01-11", referral: "charlie@example.com", amount: 39.99, status: "paid" },
                  ].map((earning, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{earning.referral}</p>
                        <p className="text-sm text-muted-foreground">{earning.date}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-red-600">RWF {earning.amount.toFixed(2)}</span>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            earning.status === "paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {earning.status.charAt(0).toUpperCase() + earning.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payout Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Available Balance</span>
                    <span className="font-bold text-red-600">$243.50</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Pending Balance</span>
                    <span className="font-medium">$49.99</span>
                  </div>
                  <div className="border-t pt-2 mt-2 flex justify-between">
                    <span className="font-semibold">Total Earnings</span>
                    <span className="font-bold text-lg">$293.49</span>
                  </div>
                </div>
                <Button className="w-full bg-black hover:bg-red-600" size="lg">
                  Request Payout
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Minimum payout: $50 | Processing time: 5-7 business days
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
