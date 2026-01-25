"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Save } from "lucide-react"
import { getActiveSiteSettings, saveSiteSetting, type SiteSettings } from "@/lib/api"
import Link from "next/link"
import { toast } from "sonner"

export default function AdminSiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const data = await getActiveSiteSettings()
      setSettings(data || {})
    } catch (error: any) {
      console.error("Error fetching settings:", error)
      toast.error(error.message || "Failed to load settings")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Save all settings
      const settingsToSave = [
        { key: "about_us", value: settings.about_us || "", isActive: settings.show_about_us !== "false" },
        { key: "contact_email", value: settings.contact_email || "", isActive: settings.show_contact_us !== "false" },
        { key: "contact_phone", value: settings.contact_phone || "", isActive: settings.show_contact_us !== "false" },
        { key: "contact_address", value: settings.contact_address || "", isActive: settings.show_contact_us !== "false" },
        { key: "facebook_url", value: settings.facebook_url || "", isActive: settings.show_connect_with_us !== "false" },
        { key: "twitter_url", value: settings.twitter_url || "", isActive: settings.show_connect_with_us !== "false" },
        { key: "instagram_url", value: settings.instagram_url || "", isActive: settings.show_connect_with_us !== "false" },
        { key: "show_about_us", value: settings.show_about_us !== "false" ? "true" : "false", isActive: true },
        { key: "show_contact_us", value: settings.show_contact_us !== "false" ? "true" : "false", isActive: true },
        { key: "show_connect_with_us", value: settings.show_connect_with_us !== "false" ? "true" : "false", isActive: true },
      ]

      const promises = settingsToSave.map((setting) =>
        saveSiteSetting(setting.key, setting.value, setting.isActive)
      )

      await Promise.all(promises)
      toast.success("Settings saved successfully")
      // Refresh settings to get updated values
      await fetchSettings()
    } catch (error: any) {
      console.error("Error saving settings:", error)
      toast.error(error.message || "Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  const updateSetting = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value })
  }

  const toggleSection = (key: string) => {
    const currentValue = settings[key]
    updateSetting(key, currentValue === "false" ? "true" : "false")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Site Settings</h1>
            <p className="text-muted-foreground">Manage footer content and visibility</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/admin">Back to Dashboard</Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* About Us Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>About Us</CardTitle>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.show_about_us !== "false"}
                    onChange={() => toggleSection("show_about_us")}
                    className="rounded"
                  />
                  <span className="text-sm">Show in footer</span>
                </label>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="about_us">About Us Text</Label>
                  <Textarea
                    id="about_us"
                    value={settings.about_us || ""}
                    onChange={(e) => updateSetting("about_us", e.target.value)}
                    placeholder="Enter your about us description..."
                    rows={5}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Us Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Contact Us</CardTitle>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.show_contact_us !== "false"}
                    onChange={() => toggleSection("show_contact_us")}
                    className="rounded"
                  />
                  <span className="text-sm">Show in footer</span>
                </label>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="contact_email">Email</Label>
                  <Input
                    id="contact_email"
                    type="email"
                    value={settings.contact_email || ""}
                    onChange={(e) => updateSetting("contact_email", e.target.value)}
                    placeholder="support@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_phone">Phone</Label>
                  <Input
                    id="contact_phone"
                    type="tel"
                    value={settings.contact_phone || ""}
                    onChange={(e) => updateSetting("contact_phone", e.target.value)}
                    placeholder="+1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_address">Address</Label>
                  <Textarea
                    id="contact_address"
                    value={settings.contact_address || ""}
                    onChange={(e) => updateSetting("contact_address", e.target.value)}
                    placeholder="Enter your address..."
                    rows={3}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Connect With Us Section */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Connect With Us (Social Media)</CardTitle>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.show_connect_with_us !== "false"}
                    onChange={() => toggleSection("show_connect_with_us")}
                    className="rounded"
                  />
                  <span className="text-sm">Show in footer</span>
                </label>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="facebook_url">Facebook URL</Label>
                  <Input
                    id="facebook_url"
                    type="url"
                    value={settings.facebook_url || ""}
                    onChange={(e) => updateSetting("facebook_url", e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter_url">Twitter URL</Label>
                  <Input
                    id="twitter_url"
                    type="url"
                    value={settings.twitter_url || ""}
                    onChange={(e) => updateSetting("twitter_url", e.target.value)}
                    placeholder="https://twitter.com/yourhandle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram_url">Instagram URL</Label>
                  <Input
                    id="instagram_url"
                    type="url"
                    value={settings.instagram_url || ""}
                    onChange={(e) => updateSetting("instagram_url", e.target.value)}
                    placeholder="https://instagram.com/yourhandle"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleSave} disabled={saving} className="bg-black hover:bg-red-600">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save All Settings
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
