"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Edit, Trash2, Eye, EyeOff, Loader2, Upload } from "lucide-react"
import { getAllBanners, addBanner, updateBanner, deleteBanner, uploadImage, type Banner, type BannerRequest } from "@/lib/api"
import Link from "next/link"
import { toast } from "sonner"

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<BannerRequest>>({
    title: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    order: 1,
    isActive: true,
  })
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    setLoading(true)
    try {
      const data = await getAllBanners()
      setBanners(data || [])
    } catch (error: any) {
      console.error("Error fetching banners:", error)
      toast.error(error.message || "Failed to load banners")
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file")
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB")
      return
    }

    setUploadingImage(true)
    try {
      const imageUrl = await uploadImage(file)
      setFormData({ ...formData, imageUrl })
      toast.success("Image uploaded successfully")
    } catch (error: any) {
      console.error("Error uploading image:", error)
      toast.error(error.message || "Failed to upload image")
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSave = async () => {
    if (!formData.title || formData.title.trim() === "") {
      toast.error("Banner title is required")
      return
    }

    setSaving(true)
    try {
      if (editingId) {
        // Update existing banner
        const updated = await updateBanner(editingId, formData as BannerRequest)
        setBanners(banners.map((b) => (b.id === editingId ? updated : b)))
        toast.success("Banner updated successfully")
        setEditingId(null)
      } else {
        // Create new banner
        const newBanner = await addBanner(formData as BannerRequest)
        setBanners([...banners, newBanner])
        toast.success("Banner created successfully")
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
    } catch (error: any) {
      console.error("Error saving banner:", error)
      toast.error(error.message || "Failed to save banner")
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (banner: Banner) => {
    setEditingId(banner.id)
    setFormData({
      title: banner.title,
      description: banner.description || "",
      imageUrl: banner.imageUrl || "",
      linkUrl: banner.linkUrl || "",
      order: banner.order || 1,
      isActive: banner.isActive ?? true,
    })
    setIsAddingNew(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this banner?")) {
      return
    }

    try {
      await deleteBanner(id)
      setBanners(banners.filter((b) => b.id !== id))
      toast.success("Banner deleted successfully")
    } catch (error: any) {
      console.error("Error deleting banner:", error)
      toast.error(error.message || "Failed to delete banner")
    }
  }

  const toggleActive = async (banner: Banner) => {
    try {
      const updated = await updateBanner(banner.id, {
        ...banner,
        isActive: !banner.isActive,
      } as BannerRequest)
      setBanners(banners.map((b) => (b.id === banner.id ? updated : b)))
      toast.success(`Banner ${updated.isActive ? "activated" : "deactivated"}`)
    } catch (error: any) {
      console.error("Error updating banner:", error)
      toast.error(error.message || "Failed to update banner")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Manage Banners</h1>
            <p className="text-muted-foreground">Update hero slideshow banners</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={fetchBanners} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              Refresh
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin">Back to Dashboard</Link>
            </Button>
          </div>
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
                    <Label htmlFor="title">Banner Title *</Label>
                    <Input
                      id="title"
                      value={formData.title || ""}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Summer Sale"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description || ""}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Up to 50% off"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image">Upload Image</Label>
                    <div className="flex gap-2">
                      <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="flex-1"
                      />
                      {uploadingImage && <Loader2 className="h-4 w-4 animate-spin self-center" />}
                    </div>
                    {formData.imageUrl && (
                      <div className="mt-2">
                        <img
                          src={formData.imageUrl}
                          alt="Preview"
                          className="w-full h-32 object-cover rounded border"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/placeholder.svg"
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Image URL (or upload above)</Label>
                    <Input
                      id="imageUrl"
                      value={formData.imageUrl || ""}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="http://localhost:8080/images/banner.jpg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="linkUrl">Link URL</Label>
                    <Input
                      id="linkUrl"
                      value={formData.linkUrl || ""}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                      placeholder="/category/electronics"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="order">Display Order</Label>
                    <Input
                      id="order"
                      type="number"
                      value={formData.order || 1}
                      onChange={(e) => setFormData({ ...formData, order: Number.parseInt(e.target.value) || 1 })}
                      min={1}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={formData.isActive ?? true}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded"
                    />
                    <Label htmlFor="isActive" className="cursor-pointer">
                      Active (visible on homepage)
                    </Label>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1 bg-black hover:bg-red-600"
                      onClick={handleSave}
                      disabled={saving || !formData.title?.trim()}
                    >
                      {saving ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          {editingId ? "Update" : "Add"} Banner
                        </>
                      )}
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
                      disabled={saving}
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
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : banners.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No banners found</p>
                  <p className="text-sm text-muted-foreground mt-2">Click "Add New Banner" to create one</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {banners
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((banner) => (
                      <div
                        key={banner.id}
                        className={`p-4 border rounded-lg ${banner.isActive ? "bg-white" : "bg-gray-100 opacity-60"}`}
                      >
                        {banner.imageUrl && (
                          <img
                            src={banner.imageUrl}
                            alt={banner.title}
                            className="w-full h-24 object-cover rounded mb-2"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/placeholder.svg"
                            }}
                          />
                        )}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">{banner.title}</h3>
                            {banner.description && (
                              <p className="text-sm text-muted-foreground">{banner.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleActive(banner)}
                              title={banner.isActive ? "Deactivate" : "Activate"}
                            >
                              {banner.isActive ? (
                                <Eye className="h-4 w-4 text-green-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-gray-400" />
                              )}
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(banner)} title="Edit">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(banner.id)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Order: {banner.order || 0} {banner.linkUrl && `| Link: ${banner.linkUrl}`}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
