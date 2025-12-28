"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react"
import { banners as initialBanners } from "@/lib/db"
import type { Banner } from "@/lib/db"
import Link from "next/link"

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>(initialBanners)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<Banner>>({
    title: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    order: banners.length + 1,
    isActive: true,
  })

  const handleSave = () => {
    if (editingId) {
      setBanners(banners.map((b) => (b.id === editingId ? ({ ...b, ...formData } as Banner) : b)))
      setEditingId(null)
    } else {
      const newBanner: Banner = {
        id: String(Date.now()),
        title: formData.title || "",
        description: formData.description || "",
        imageUrl: formData.imageUrl || "",
        linkUrl: formData.linkUrl || "",
        order: formData.order || banners.length + 1,
        isActive: formData.isActive ?? true,
      }
      setBanners([...banners, newBanner])
      setIsAddingNew(false)
    }
    setFormData({
      title: "",
      description: "",
      imageUrl: "",
      linkUrl: "",
      order: banners.length + 1,
      isActive: true,
    })
  }

  const handleEdit = (banner: Banner) => {
    setEditingId(banner.id)
    setFormData(banner)
    setIsAddingNew(false)
  }

  const handleDelete = (id: string) => {
    setBanners(banners.filter((b) => b.id !== id))
  }

  const toggleActive = (id: string) => {
    setBanners(banners.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b)))
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Manage Banners</h1>
            <p className="text-muted-foreground">Update hero slideshow banners</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/admin">Back to Dashboard</Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Banner Form */}
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? "Edit Banner" : isAddingNew ? "Add New Banner" : "Banner Editor"}</CardTitle>
            </CardHeader>
            <CardContent>
              {!isAddingNew && !editingId ? (
                <Button className="w-full bg-black hover:bg-red-600" onClick={() => setIsAddingNew(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Banner
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Banner Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Summer Sale"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Up to 50% off"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Image URL</Label>
                    <Input
                      id="imageUrl"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="/banner-image.jpg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="linkUrl">Link URL</Label>
                    <Input
                      id="linkUrl"
                      value={formData.linkUrl}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                      placeholder="/category/electronics"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="order">Display Order</Label>
                    <Input
                      id="order"
                      type="number"
                      value={formData.order}
                      onChange={(e) => setFormData({ ...formData, order: Number.parseInt(e.target.value) })}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1 bg-black hover:bg-red-600" onClick={handleSave}>
                      {editingId ? "Update" : "Add"} Banner
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAddingNew(false)
                        setEditingId(null)
                        setFormData({
                          title: "",
                          description: "",
                          imageUrl: "",
                          linkUrl: "",
                          order: banners.length + 1,
                          isActive: true,
                        })
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Banner List */}
          <Card>
            <CardHeader>
              <CardTitle>Current Banners ({banners.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {banners
                  .sort((a, b) => a.order - b.order)
                  .map((banner) => (
                    <div
                      key={banner.id}
                      className={`p-4 border rounded-lg ${banner.isActive ? "bg-white" : "bg-gray-100 opacity-60"}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{banner.title}</h3>
                          <p className="text-sm text-muted-foreground">{banner.description}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => toggleActive(banner.id)}>
                            {banner.isActive ? (
                              <Eye className="h-4 w-4 text-green-600" />
                            ) : (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            )}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(banner)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(banner.id)}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Order: {banner.order} | Link: {banner.linkUrl}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
