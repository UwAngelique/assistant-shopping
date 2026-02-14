"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Copy, Share2, DollarSign, Users, TrendingUp, Gift, Loader2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUserStore } from "@/lib/user-store"
import { getReferralCode, getReferralStats, getReferralEarnings, type ReferralStats as ReferralStatsType, type ReferralEarningItem } from "@/lib/api"
import { toast } from "sonner"

export default function ReferralPage() {
  const user = useUserStore((s) => s.user)
  const [referralCode, setReferralCode] = useState("")
  const [stats, setStats] = useState<ReferralStatsType | null>(null)
  const [earnings, setEarnings] = useState<ReferralEarningItem[]>([])
  const [loading, setLoading] = useState(true)
  const [earningsLoading, setEarningsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const baseUrl = typeof window !== "undefined" ? window.location.origin : ""
  const referralLink = referralCode ? `${baseUrl}?ref=${referralCode}` : ""

  useEffect(() => {
    if (!user?.id) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    Promise.all([
      getReferralCode(user.id).then((code) => {
        if (!cancelled) setReferralCode(code)
      }),
      getReferralStats(user.id).then((s) => {
        if (!cancelled) setStats(s)
      }),
      getReferralEarnings(user.id).then((list) => {
        if (!cancelled) setEarnings(list)
      }),
    ]).catch(() => {
      if (!cancelled) toast.error("Failed to load referral data")
    }).finally(() => {
      if (!cancelled) setLoading(false)
      if (!cancelled) setEarningsLoading(false)
    })
    setEarningsLoading(true)
    return () => { cancelled = true }
  }, [user?.id])

  const copyToClipboard = () => {
    if (!referralLink) return
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success("Link copied!")
  }

  const shareReferral = () => {
    if (!referralLink || !navigator.share) return
    navigator
      .share({
        title: "Shopping Assistant",
        text: `Join Shopping Assistant and get amazing deals! Use my referral code: ${referralCode}`,
        url: referralLink,
      })
      .then(() => toast.success("Shared!"))
      .catch(() => {})
  }

  if (!user) {
    return (
      <div className="min-h-screen py-12 flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-6 w-6 text-red-600" />
              Referral Program
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Log in to get your referral link, share it with friends, and earn commission when they make a purchase.
            </p>
            <Button asChild className="w-full">
              <Link href="/login">Log in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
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
          <Card className="bg-white border-0 shadow-lg shadow-gray-200/80">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin text-red-600" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-red-600">
                    RWF {(stats?.totalEarnings ?? 0).toFixed(2)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">From referred purchases</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-lg shadow-gray-200/80">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Referrals</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin text-red-600" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.referredCount ?? 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Total people referred</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-lg shadow-gray-200/80">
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
                {loading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading your code…
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Referral Code</label>
                      <div className="flex gap-2">
                        <Input value={referralCode} readOnly className="text-lg font-mono" />
                        <Button variant="outline" onClick={copyToClipboard} disabled={!referralCode}>
                          <Copy className="h-4 w-4 mr-2" />
                          {copied ? "Copied!" : "Copy link"}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Referral Link</label>
                      <div className="flex gap-2">
                        <Input value={referralLink} readOnly className="text-sm" />
                        <Button variant="outline" onClick={shareReferral} disabled={!referralLink}>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </Button>
                      </div>
                    </div>
                  </>
                )}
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
                {earningsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-red-600" />
                  </div>
                ) : earnings.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No earnings yet. Share your code to start earning!</p>
                ) : (
                  <div className="space-y-4">
                    {earnings.map((earning) => (
                      <div key={earning.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{earning.referredUserEmail}</p>
                          <p className="text-sm text-muted-foreground">
                            {earning.orderNumber} · {earning.createdAt?.slice(0, 10)}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-red-600">RWF {earning.amount.toFixed(2)}</span>
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              earning.status === "PAID" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {earning.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payout Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Total Earnings</span>
                    <span className="font-bold text-red-600">RWF {(stats?.totalEarnings ?? 0).toFixed(2)}</span>
                  </div>
                </div>
                <Button className="w-full bg-black hover:bg-red-600" size="lg" disabled>
                  Request Payout (coming soon)
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Payouts will be available in a future update.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
