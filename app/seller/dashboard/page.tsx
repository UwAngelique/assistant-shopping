"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Package, Tag, Loader2, Edit, BarChart3, ShoppingCart, DollarSign, CheckCircle, XCircle, Upload, X, Users, LogOut, Search, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react"
import {
  addCategory,
  updateCategory,
  deleteCategory,
  addProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getProducts,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
  getSalesReport,
  getProductStatistics,
  getPaymentStatistics,
  uploadImage,
  addEmployee,
  getEmployees,
  updateEmployee,
  updateEmployeePassword,
  deleteEmployee,
  getAllBanners,
  addBanner,
  updateBanner,
  deleteBanner,
  type Category,
  type Product,
  type OrderTransaction,
  type User,
  type Banner,
  type BannerRequest,
} from "@/lib/api"
import { useUserStore } from "@/lib/user-store"
import { toast } from "sonner"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function SellerDashboardPage() {
  const router = useRouter()
  const user = useUserStore((state) => state.user)
  const logout = useUserStore((state) => state.logout)
  const canAccessSellerDashboard = useUserStore((state) => state.canAccessSellerDashboard)
  const isSeller = useUserStore((state) => state.isSeller)
  const isEmployee = useUserStore((state) => state.isEmployee)
  const isOwner = useUserStore((state) => state.isOwner)

  // Redirect if not authorized
  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    if (!canAccessSellerDashboard()) {
      toast.error("Access denied. Seller account or employee access required.")
      router.push("/buyer/dashboard")
    }
  }, [user, canAccessSellerDashboard, router])

  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<OrderTransaction[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"categories" | "products" | "orders" | "reports" | "employees">("categories")
  
  // Reports
  const [salesReport, setSalesReport] = useState<any>(null)
  const [productStats, setProductStats] = useState<any>(null)
  const [paymentStats, setPaymentStats] = useState<any>(null)

  // Employees
  const [employees, setEmployees] = useState<User[]>([])
  const [showEmployeeForm, setShowEmployeeForm] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null)
  const [employeeForm, setEmployeeForm] = useState({
    email: "",
    password: "",
    name: "",
    employeeRole: "STAFF",
    phone: "",
  })

  // Category form state
  const [categoryName, setCategoryName] = useState("")
  const [categoryImageUrl, setCategoryImageUrl] = useState("")
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [uploadingCategoryImage, setUploadingCategoryImage] = useState(false)

  // Product form state
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    categoryId: "",
    imageUrl: "",
  })
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  
  // Product table search and pagination
  const [productSearch, setProductSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Banner state
  const [banners, setBanners] = useState<Banner[]>([])
  const [bannerForm, setBannerForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    order: 1,
    isActive: true,
  })
  const [showBannerForm, setShowBannerForm] = useState(false)
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null)
  const [uploadingBannerImage, setUploadingBannerImage] = useState(false)

  useEffect(() => {
    if (canAccessSellerDashboard()) {
      fetchCategories()
      fetchProducts()
      fetchOrders()
      fetchReports()
      fetchBanners()
      // Only seller owners can manage employees
      if (isSeller() || isOwner()) {
        fetchEmployees()
      }
    }
  }, [canAccessSellerDashboard, isSeller, isOwner])

  const fetchCategories = async () => {
    try {
      const data = await getCategories()
      setCategories(data)
    } catch (error: any) {
      toast.error(error.message || "Failed to load categories")
    }
  }

  const fetchProducts = async () => {
    try {
      const data = await getProducts()
      setProducts(data)
    } catch (error: any) {
      toast.error(error.message || "Failed to load products")
    }
  }

  const fetchOrders = async () => {
    try {
      const data = await getAllOrders()
      setOrders(data)
    } catch (error: any) {
      toast.error(error.message || "Failed to load orders")
    }
  }

  const fetchReports = async () => {
    try {
      const [sales, products, payments] = await Promise.all([
        getSalesReport(),
        getProductStatistics(),
        getPaymentStatistics(),
      ])
      setSalesReport(sales)
      setProductStats(products)
      setPaymentStats(payments)
    } catch (error: any) {
      console.error("Failed to load reports:", error)
    }
  }

  const fetchEmployees = async () => {
    if (!user?.id) return
    try {
      // Get actual seller ID (if employee, get employer ID)
      const sellerId = user.employer?.id || user.id
      const data = await getEmployees(sellerId)
      setEmployees(data)
    } catch (error: any) {
      toast.error(error.message || "Failed to load employees")
    }
  }

  const fetchBanners = async () => {
    try {
      const data = await getAllBanners()
      setBanners(data)
    } catch (error: any) {
      toast.error(error.message || "Failed to load banners")
    }
  }

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true)
    try {
      const imageUrl = await uploadImage(file)
      setProductForm({ ...productForm, imageUrl })
      toast.success("Image uploaded successfully")
    } catch (error: any) {
      toast.error(error.message || "Failed to upload image")
    } finally {
      setUploadingImage(false)
    }
  }

  const handleCategoryImageUpload = async (file: File) => {
    setUploadingCategoryImage(true)
    try {
      const imageUrl = await uploadImage(file)
      setCategoryImageUrl(imageUrl)
      toast.success("Image uploaded successfully")
    } catch (error: any) {
      toast.error(error.message || "Failed to upload image")
    } finally {
      setUploadingCategoryImage(false)
    }
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryName.trim()) {
      toast.error("Category name is required")
      return
    }

    setLoading(true)
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, categoryName.trim(), categoryImageUrl || undefined)
        toast.success("Category updated successfully!")
      } else {
        await addCategory(categoryName.trim(), categoryImageUrl || undefined)
        toast.success("Category added successfully!")
      }
      setCategoryName("")
      setCategoryImageUrl("")
      setShowCategoryForm(false)
      setEditingCategory(null)
      fetchCategories()
    } catch (error: any) {
      toast.error(error.message || "Failed to save category")
    } finally {
      setLoading(false)
    }
  }

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category)
    setCategoryName(category.name)
    setCategoryImageUrl(category.imageUrl || "")
    setShowCategoryForm(true)
  }

  const handleDeleteCategory = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category?")) return

    try {
      await deleteCategory(id)
      toast.success("Category deleted successfully!")
      fetchCategories()
    } catch (error: any) {
      toast.error(error.message || "Failed to delete category")
    }
  }

  const handleBannerImageUpload = async (file: File) => {
    setUploadingBannerImage(true)
    try {
      const imageUrl = await uploadImage(file)
      setBannerForm({ ...bannerForm, imageUrl })
      toast.success("Image uploaded successfully")
    } catch (error: any) {
      toast.error(error.message || "Failed to upload image")
    } finally {
      setUploadingBannerImage(false)
    }
  }

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bannerForm.title.trim()) {
      toast.error("Banner title is required")
      return
    }

    setLoading(true)
    try {
      const bannerData: BannerRequest = {
        title: bannerForm.title.trim(),
        description: bannerForm.description || undefined,
        imageUrl: bannerForm.imageUrl || undefined,
        linkUrl: bannerForm.linkUrl || undefined,
        order: bannerForm.order || 1,
        isActive: bannerForm.isActive,
      }

      if (editingBanner) {
        await updateBanner(editingBanner.id, bannerData)
        toast.success("Banner updated successfully!")
      } else {
        await addBanner(bannerData)
        toast.success("Banner added successfully!")
      }

      setBannerForm({
        title: "",
        description: "",
        imageUrl: "",
        linkUrl: "",
        order: 1,
        isActive: true,
      })
      setShowBannerForm(false)
      setEditingBanner(null)
      fetchBanners()
    } catch (error: any) {
      toast.error(error.message || "Failed to save banner")
    } finally {
      setLoading(false)
    }
  }

  const handleEditBanner = (banner: Banner) => {
    setEditingBanner(banner)
    setBannerForm({
      title: banner.title,
      description: banner.description || "",
      imageUrl: banner.imageUrl || "",
      linkUrl: banner.linkUrl || "",
      order: banner.order || 1,
      isActive: banner.isActive !== undefined ? banner.isActive : true,
    })
    setShowBannerForm(true)
  }

  const handleDeleteBanner = async (id: number) => {
    if (!confirm("Are you sure you want to delete this banner?")) return

    try {
      await deleteBanner(id)
      toast.success("Banner deleted successfully!")
      fetchBanners()
    } catch (error: any) {
      toast.error(error.message || "Failed to delete banner")
    }
  }

  const handleToggleBannerActive = async (banner: Banner) => {
    try {
      const updatedBanner: BannerRequest = {
        title: banner.title,
        description: banner.description,
        imageUrl: banner.imageUrl,
        linkUrl: banner.linkUrl,
        order: banner.order,
        isActive: !banner.isActive,
      }
      await updateBanner(banner.id, updatedBanner)
      toast.success(`Banner ${!banner.isActive ? "activated" : "deactivated"} successfully!`)
      fetchBanners()
    } catch (error: any) {
      toast.error(error.message || "Failed to update banner")
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!productForm.name.trim()) {
      toast.error("Product name is required")
      return
    }
    if (!productForm.price || parseFloat(productForm.price) <= 0) {
      toast.error("Price must be greater than 0")
      return
    }
    if (!productForm.quantity || parseInt(productForm.quantity) < 0) {
      toast.error("Quantity must be 0 or greater")
      return
    }

    setLoading(true)
    try {
        // Handle categoryId
        let categoryIdValue: number | null
        if (productForm.categoryId === "none") {
          categoryIdValue = null // Explicitly clear category
        } else if (productForm.categoryId && productForm.categoryId !== "") {
          categoryIdValue = parseInt(productForm.categoryId)
        } else {
          // For new products, use null if no category selected
          // For editing, this shouldn't happen as we set the categoryId when loading the product
          categoryIdValue = null
        }

        const productData = {
          name: productForm.name.trim(),
          description: productForm.description || undefined,
          price: parseFloat(productForm.price),
          quantity: parseInt(productForm.quantity),
          categoryId: categoryIdValue,
          imageUrl: productForm.imageUrl || undefined,
        }

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData)
        toast.success("Product updated successfully!")
      } else {
        await addProduct(productData)
        toast.success("Product added successfully!")
      }
      
      setProductForm({
        name: "",
        description: "",
        price: "",
        quantity: "",
        categoryId: "",
        imageUrl: "",
      })
      setShowProductForm(false)
      setEditingProduct(null)
      fetchProducts()
    } catch (error: any) {
      toast.error(error.message || "Failed to save product")
    } finally {
      setLoading(false)
    }
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setProductForm({
      name: product.name,
      description: product.description || "",
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      categoryId: product.category?.id?.toString() || "",
      imageUrl: product.imageUrl || "",
    })
    setShowProductForm(true)
  }

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      await deleteProduct(id)
      toast.success("Product deleted successfully!")
      fetchProducts()
    } catch (error: any) {
      toast.error(error.message || "Failed to delete product")
    }
  }

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      await updateOrderStatus(orderId, status)
      toast.success("Order status updated!")
      fetchOrders()
    } catch (error: any) {
      toast.error(error.message || "Failed to update order status")
    }
  }

  const handleUpdatePaymentStatus = async (orderId: number, isPaid: boolean) => {
    try {
      await updatePaymentStatus(orderId, isPaid, isPaid ? "PAID" : "PENDING")
      toast.success("Payment status updated!")
      fetchOrders()
      fetchReports()
    } catch (error: any) {
      toast.error(error.message || "Failed to update payment status")
    }
  }

  // Employee Management Functions
  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return

    if (!employeeForm.name.trim()) {
      toast.error("Employee name is required")
      return
    }
    if (!employeeForm.email.trim()) {
      toast.error("Employee email is required")
      return
    }
    if (!editingEmployee && !employeeForm.password.trim()) {
      toast.error("Password is required")
      return
    }

    setLoading(true)
    try {
      const sellerId = user.employer?.id || user.id

      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, {
          sellerId,
          name: employeeForm.name.trim(),
          employeeRole: employeeForm.employeeRole,
          phone: employeeForm.phone || undefined,
        })
        toast.success("Employee updated successfully!")
      } else {
        await addEmployee({
          sellerId,
          email: employeeForm.email.trim(),
          password: employeeForm.password,
          name: employeeForm.name.trim(),
          employeeRole: employeeForm.employeeRole,
          phone: employeeForm.phone || undefined,
        })
        toast.success("Employee added successfully!")
      }

      setEmployeeForm({
        email: "",
        password: "",
        name: "",
        employeeRole: "STAFF",
        phone: "",
      })
      setShowEmployeeForm(false)
      setEditingEmployee(null)
      fetchEmployees()
    } catch (error: any) {
      toast.error(error.message || "Failed to save employee")
    } finally {
      setLoading(false)
    }
  }

  const handleEditEmployee = (employee: User) => {
    setEditingEmployee(employee)
    setEmployeeForm({
      email: employee.email,
      password: "",
      name: employee.name,
      employeeRole: employee.employeeRole || "STAFF",
      phone: employee.phone || "",
    })
    setShowEmployeeForm(true)
  }

  const handleDeleteEmployee = async (employeeId: number) => {
    if (!user?.id) return
    if (!confirm("Are you sure you want to delete this employee?")) return

    try {
      const sellerId = user.employer?.id || user.id
      await deleteEmployee(employeeId, sellerId)
      toast.success("Employee deleted successfully!")
      fetchEmployees()
    } catch (error: any) {
      toast.error(error.message || "Failed to delete employee")
    }
  }

  if (!user || !canAccessSellerDashboard()) {
    return null
  }

  // Get actual seller ID (if employee, get employer ID)
  const sellerId = user.employer?.id || user.id
  const canManageEmployees = (isSeller() && !user.employer) || isOwner()

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Seller Dashboard</h1>
            <p className="text-muted-foreground">Manage your store</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/">View Store</Link>
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                logout()
                toast.success("Logged out successfully")
                router.push("/login")
              }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          {[
            { id: "categories", label: "Categories", icon: Tag },
            { id: "products", label: "Products", icon: Package },
            { id: "banners", label: "Banners", icon: ImageIcon },
            { id: "orders", label: "Orders", icon: ShoppingCart },
            { id: "reports", label: "Reports", icon: BarChart3 },
            ...(canManageEmployees ? [{ id: "employees", label: "Employees", icon: Users }] : []),
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={activeTab === id ? "default" : "ghost"}
              onClick={() => setActiveTab(id as any)}
              className="rounded-b-none"
            >
              <Icon className="h-4 w-4 mr-2" />
              {label}
            </Button>
          ))}
        </div>

        {/* Categories Tab */}
        {activeTab === "categories" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  <CardTitle>Categories ({categories.length})</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setShowCategoryForm(!showCategoryForm)
                    if (!showCategoryForm) {
                      setEditingCategory(null)
                      setCategoryName("")
                    }
                  }}
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {editingCategory ? "Cancel Edit" : "Add Category"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {showCategoryForm && (
                <form onSubmit={handleAddCategory} className="mb-4 p-4 border rounded-lg bg-gray-50">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="categoryName">Category Name *</Label>
                      <Input
                        id="categoryName"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        placeholder="e.g., Electronics"
                        disabled={loading}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="categoryImage">Category Image (Optional)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="categoryImageFile"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              handleCategoryImageUpload(file)
                            }
                          }}
                          disabled={loading || uploadingCategoryImage}
                          className="flex-1"
                        />
                        {uploadingCategoryImage && (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground self-center" />
                        )}
                      </div>
                      {categoryImageUrl && (
                        <div className="relative inline-block mt-2">
                          <img
                            src={categoryImageUrl}
                            alt="Category preview"
                            className="h-20 w-20 object-cover rounded border"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => setCategoryImageUrl("")}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                      {categoryImageUrl && (
                        <Input
                          type="text"
                          value={categoryImageUrl}
                          onChange={(e) => setCategoryImageUrl(e.target.value)}
                          placeholder="Or enter image URL directly"
                          disabled={loading}
                          className="mt-2"
                        />
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading || uploadingCategoryImage} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingCategory ? "Updating..." : "Adding..."}
                          </>
                        ) : (
                          editingCategory ? "Update Category" : "Add Category"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowCategoryForm(false)
                          setCategoryName("")
                          setCategoryImageUrl("")
                          setEditingCategory(null)
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden sm:table-cell">ID</TableHead>
                      <TableHead className="hidden md:table-cell">Image</TableHead>
                      <TableHead>Category Name</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          <Tag className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No categories yet. Add your first category!</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      categories.map((category) => (
                        <TableRow key={category.id}>
                          <TableCell className="font-medium hidden sm:table-cell">{category.id}</TableCell>
                          <TableCell className="hidden md:table-cell">
                            {category.imageUrl ? (
                              <img
                                src={category.imageUrl}
                                alt={category.name}
                                className="w-16 h-16 object-cover rounded"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/placeholder.svg"
                                }}
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center text-xs text-muted-foreground">
                                No Image
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {category.imageUrl && (
                                <img
                                  src={category.imageUrl}
                                  alt={category.name}
                                  className="w-10 h-10 object-cover rounded md:hidden"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/placeholder.svg"
                                  }}
                                />
                              )}
                              <span className="font-semibold">{category.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditCategory(category)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteCategory(category.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  <CardTitle>Products ({products.length})</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setShowProductForm(!showProductForm)
                    if (!showProductForm) {
                      setEditingProduct(null)
                      setProductForm({
                        name: "",
                        description: "",
                        price: "",
                        quantity: "",
                        categoryId: "",
                        imageUrl: "",
                      })
                    }
                  }}
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {editingProduct ? "Cancel Edit" : "Add Product"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {showProductForm && (
                <form onSubmit={handleAddProduct} className="mb-4 p-4 border rounded-lg bg-gray-50">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="productName">Product Name *</Label>
                      <Input
                        id="productName"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g., Laptop"
                        disabled={loading}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="productDescription">Description</Label>
                      <Textarea
                        id="productDescription"
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        placeholder="Product description"
                        rows={2}
                        disabled={loading}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="productPrice">Price ($) *</Label>
                        <Input
                          id="productPrice"
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={productForm.price}
                          onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                          placeholder="0.00"
                          disabled={loading}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="productQuantity">Quantity *</Label>
                        <Input
                          id="productQuantity"
                          type="number"
                          min="0"
                          value={productForm.quantity}
                          onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
                          placeholder="0"
                          disabled={loading}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="productCategory">Category (Optional)</Label>
                      <Select
                        value={productForm.categoryId || undefined}
                        onValueChange={(value) => setProductForm({ ...productForm, categoryId: value })}
                        disabled={loading || categories.length === 0}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None (No Category)</SelectItem>
                          {categories.length === 0 ? (
                            <SelectItem value="no-categories" disabled>No categories available</SelectItem>
                          ) : (
                            categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id.toString()}>
                                {cat.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="productImage">Product Image</Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="productImage"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handleImageUpload(file)
                          }}
                          disabled={loading || uploadingImage}
                        />
                        {uploadingImage && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                      </div>
                      {productForm.imageUrl && (
                        <div className="relative inline-block mt-2">
                          <img
                            src={productForm.imageUrl}
                            alt="Product preview"
                            className="h-20 w-20 object-cover rounded border"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => setProductForm({ ...productForm, imageUrl: "" })}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                      {productForm.imageUrl && (
                        <Input
                          type="text"
                          value={productForm.imageUrl}
                          onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                          placeholder="Or enter image URL directly"
                          disabled={loading}
                        />
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading || uploadingImage} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingProduct ? "Updating..." : "Adding..."}
                          </>
                        ) : (
                          editingProduct ? "Update Product" : "Add Product"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowProductForm(false)
                          setProductForm({
                            name: "",
                            description: "",
                            price: "",
                            quantity: "",
                            categoryId: "",
                            imageUrl: "",
                          })
                          setEditingProduct(null)
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              {/* Search and Pagination Controls */}
              <div className="mb-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="relative w-full sm:w-auto sm:min-w-[300px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search products by name, description, or category..."
                    value={productSearch}
                    onChange={(e) => {
                      setProductSearch(e.target.value)
                      setCurrentPage(1) // Reset to first page on search
                    }}
                    className="pl-10"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="itemsPerPage" className="text-sm whitespace-nowrap">Items per page:</Label>
                  <Select
                    value={itemsPerPage.toString()}
                    onValueChange={(value) => {
                      setItemsPerPage(parseInt(value))
                      setCurrentPage(1)
                    }}
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Filtered and Paginated Products */}
              {(() => {
                // Filter products based on search
                const filteredProducts = products.filter((product) => {
                  const searchLower = productSearch.toLowerCase()
                  return (
                    product.name.toLowerCase().includes(searchLower) ||
                    product.description?.toLowerCase().includes(searchLower) ||
                    product.category?.name.toLowerCase().includes(searchLower) ||
                    product.id.toString().includes(searchLower)
                  )
                })

                // Calculate pagination
                const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
                const startIndex = (currentPage - 1) * itemsPerPage
                const endIndex = startIndex + itemsPerPage
                const paginatedProducts = filteredProducts.slice(startIndex, endIndex)

                return (
                  <>
                    <div className="mb-2 text-sm text-muted-foreground">
                      Showing {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
                      {productSearch && ` (filtered from ${products.length} total)`}
                    </div>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="hidden sm:table-cell">ID</TableHead>
                            <TableHead className="hidden md:table-cell">Image</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead className="hidden lg:table-cell">Description</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead className="hidden md:table-cell">Category</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredProducts.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                {productSearch ? (
                                  <>
                                    <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                    <p>No products found matching "{productSearch}"</p>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="mt-2"
                                      onClick={() => setProductSearch("")}
                                    >
                                      Clear Search
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                    <p>No products yet. Add your first product!</p>
                                  </>
                                )}
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedProducts.map((product) => (
                              <TableRow key={product.id}>
                                <TableCell className="font-medium hidden sm:table-cell">{product.id}</TableCell>
                                <TableCell className="hidden md:table-cell">
                                  {product.imageUrl ? (
                                    <img
                                      src={product.imageUrl}
                                      alt={product.name}
                                      className="w-16 h-16 object-cover rounded"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/placeholder.svg"
                                      }}
                                    />
                                  ) : (
                                    <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center text-xs text-muted-foreground">
                                      No Image
                                    </div>
                                  )}
                                </TableCell>
                                <TableCell className="font-semibold">
                                  <div className="flex items-center gap-2">
                                    {product.imageUrl && (
                                      <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="w-10 h-10 object-cover rounded md:hidden"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = "/placeholder.svg"
                                        }}
                                      />
                                    )}
                                    <span>{product.name}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="max-w-xs truncate hidden lg:table-cell">{product.description || "-"}</TableCell>
                                <TableCell className="font-bold text-red-600">RWF {product.price.toFixed(2)}</TableCell>
                                <TableCell>
                                  <span className={`font-semibold ${product.quantity > 0 ? "text-green-600" : "text-red-600"}`}>
                                    {product.quantity}
                                  </span>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{product.category?.name || "-"}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex gap-2 justify-end">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleEditProduct(product)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleDeleteProduct(product.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                      <div className="mt-4 flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )
              })()}
            </CardContent>
          </Card>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                <CardTitle>Orders ({orders.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Shipping</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                          <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No orders yet.</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.orderNumber}</TableCell>
                          <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-semibold">{order.user.name}</div>
                              <div className="text-sm text-muted-foreground">{order.user.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {order.items?.map((item, idx) => (
                                <div key={idx} className="text-xs">
                                  {item.quantity}x {item.productName}
                                </div>
                              ))}
                              <div className="text-xs text-muted-foreground mt-1">
                                ({order.items?.length || 0} items)
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-bold text-red-600">RWF {order.totalAmount.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className={`px-2 py-1 rounded text-xs font-semibold inline-block ${
                              order.status === "DELIVERED" ? "bg-green-100 text-green-800" :
                              order.status === "SHIPPED" ? "bg-blue-100 text-blue-800" :
                              order.status === "CONFIRMED" ? "bg-yellow-100 text-yellow-800" :
                              order.status === "OPEN" ? "bg-orange-100 text-orange-800" :
                              order.status === "CANCELLED" ? "bg-red-100 text-red-800" :
                              "bg-gray-100 text-gray-800"
                            }`}>
                              {order.status}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className={`px-2 py-1 rounded text-xs font-semibold inline-block ${
                              order.isPaid ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}>
                              {order.isPaid ? "PAID" : "UNPAID"}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate text-sm">
                            {order.shippingAddress || "-"}
                            {order.phone && <div className="text-xs text-muted-foreground">{order.phone}</div>}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col gap-2 items-end">
                              <Select
                                value={order.status}
                                onValueChange={(status) => handleUpdateOrderStatus(order.id, status)}
                              >
                                <SelectTrigger className="w-32 h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="OPEN">OPEN</SelectItem>
                                  <SelectItem value="PENDING">PENDING</SelectItem>
                                  <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                                  <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                                  <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                                  <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                </SelectContent>
                              </Select>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant={order.isPaid ? "default" : "outline"}
                                  className="h-7 px-2 text-xs"
                                  onClick={() => handleUpdatePaymentStatus(order.id, true)}
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={!order.isPaid ? "default" : "outline"}
                                  className="h-7 px-2 text-xs"
                                  onClick={() => handleUpdatePaymentStatus(order.id, false)}
                                >
                                  <XCircle className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            {/* Sales Report Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Sales Report
                </CardTitle>
              </CardHeader>
              <CardContent>
                {salesReport ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Metric</TableHead>
                          <TableHead className="text-right">Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>Total Sales</TableCell>
                          <TableCell className="text-right font-bold text-green-600">
                            RWF {salesReport.totalSales?.toFixed(2) || "0.00"}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Orders</TableCell>
                          <TableCell className="text-right font-semibold">
                            {salesReport.totalOrders || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Paid Orders</TableCell>
                          <TableCell className="text-right font-semibold text-green-600">
                            {salesReport.paidOrders || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Unpaid Orders</TableCell>
                          <TableCell className="text-right font-semibold text-red-600">
                            {salesReport.unpaidOrders || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Pending Orders</TableCell>
                          <TableCell className="text-right font-semibold text-yellow-600">
                            {salesReport.pendingOrders || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Delivered Orders</TableCell>
                          <TableCell className="text-right font-semibold text-blue-600">
                            {salesReport.deliveredOrders || 0}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Product Statistics Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Product Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {productStats ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Metric</TableHead>
                          <TableHead className="text-right">Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>Total Products</TableCell>
                          <TableCell className="text-right font-semibold">
                            {productStats.totalProducts || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>In Stock Products</TableCell>
                          <TableCell className="text-right font-semibold text-green-600">
                            {productStats.inStockProducts || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Out of Stock Products</TableCell>
                          <TableCell className="text-right font-semibold text-red-600">
                            {productStats.outOfStockProducts || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Stock Quantity</TableCell>
                          <TableCell className="text-right font-semibold">
                            {productStats.totalStockQuantity || 0}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Statistics Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Payment Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {paymentStats ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Metric</TableHead>
                          <TableHead className="text-right">Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>Paid Orders</TableCell>
                          <TableCell className="text-right font-semibold text-green-600">
                            {paymentStats.paidOrders || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Unpaid Orders</TableCell>
                          <TableCell className="text-right font-semibold text-red-600">
                            {paymentStats.unpaidOrders || 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Paid Amount</TableCell>
                          <TableCell className="text-right font-bold text-green-600">
                            RWF {paymentStats.paidAmount?.toFixed(2) || "0.00"}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Unpaid Amount</TableCell>
                          <TableCell className="text-right font-bold text-red-600">
                            RWF {paymentStats.unpaidAmount?.toFixed(2) || "0.00"}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Banners Tab */}
        {activeTab === "banners" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  <CardTitle>Banners ({banners.length})</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setShowBannerForm(!showBannerForm)
                    if (!showBannerForm) {
                      setEditingBanner(null)
                      setBannerForm({
                        title: "",
                        description: "",
                        imageUrl: "",
                        linkUrl: "",
                        order: banners.length + 1,
                        isActive: true,
                      })
                    }
                  }}
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {showBannerForm ? "Cancel" : "Add Banner"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {showBannerForm && (
                <form onSubmit={handleAddBanner} className="mb-4 p-4 border rounded-lg bg-gray-50">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="bannerTitle">Banner Title *</Label>
                      <Input
                        id="bannerTitle"
                        value={bannerForm.title}
                        onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                        placeholder="e.g., Summer Electronics Sale"
                        disabled={loading}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bannerDescription">Description (Optional)</Label>
                      <Textarea
                        id="bannerDescription"
                        value={bannerForm.description}
                        onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })}
                        placeholder="e.g., Up to 50% off on selected electronics"
                        rows={2}
                        disabled={loading}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="bannerCategory">Link to Category (Optional)</Label>
                        <Select
                          value={bannerForm.linkUrl ? bannerForm.linkUrl.replace("/category/", "") : "none"}
                          onValueChange={(value) => {
                            if (value === "none") {
                              setBannerForm({ ...bannerForm, linkUrl: "" })
                            } else {
                              setBannerForm({ ...bannerForm, linkUrl: `/category/${value}` })
                            }
                          }}
                          disabled={loading || categories.length === 0}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category (optional)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None (No Link)</SelectItem>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id.toString()}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {bannerForm.linkUrl && (
                          <p className="text-xs text-muted-foreground">
                            Will link to: {bannerForm.linkUrl}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bannerOrder">Display Order</Label>
                        <Input
                          id="bannerOrder"
                          type="number"
                          value={bannerForm.order}
                          onChange={(e) => setBannerForm({ ...bannerForm, order: parseInt(e.target.value) || 1 })}
                          placeholder="1"
                          disabled={loading}
                          min="1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bannerImage">Banner Image *</Label>
                      <div className="flex gap-2">
                        <Input
                          id="bannerImageFile"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              handleBannerImageUpload(file)
                            }
                          }}
                          disabled={loading || uploadingBannerImage}
                          className="flex-1"
                        />
                        {uploadingBannerImage && (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground self-center" />
                        )}
                      </div>
                      {bannerForm.imageUrl && (
                        <div className="relative inline-block mt-2">
                          <img
                            src={bannerForm.imageUrl}
                            alt="Banner preview"
                            className="h-32 w-full max-w-md object-cover rounded border"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => setBannerForm({ ...bannerForm, imageUrl: "" })}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                      {bannerForm.imageUrl && (
                        <Input
                          type="text"
                          value={bannerForm.imageUrl}
                          onChange={(e) => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                          placeholder="Or enter image URL directly"
                          disabled={loading}
                          className="mt-2"
                        />
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="bannerActive"
                        checked={bannerForm.isActive}
                        onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                        disabled={loading}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <Label htmlFor="bannerActive" className="cursor-pointer">
                        Active (visible on homepage)
                      </Label>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading || uploadingBannerImage || !bannerForm.imageUrl} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingBanner ? "Updating..." : "Adding..."}
                          </>
                        ) : (
                          editingBanner ? "Update Banner" : "Add Banner"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowBannerForm(false)
                          setBannerForm({
                            title: "",
                            description: "",
                            imageUrl: "",
                            linkUrl: "",
                            order: 1,
                            isActive: true,
                          })
                          setEditingBanner(null)
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden sm:table-cell">ID</TableHead>
                      <TableHead className="hidden md:table-cell">Image</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden lg:table-cell">Description</TableHead>
                      <TableHead className="hidden md:table-cell">Link</TableHead>
                      <TableHead className="hidden sm:table-cell">Order</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {banners.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No banners yet. Add your first banner!</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      banners
                        .sort((a, b) => (a.order || 0) - (b.order || 0))
                        .map((banner) => (
                          <TableRow key={banner.id}>
                            <TableCell className="font-medium hidden sm:table-cell">{banner.id}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              {banner.imageUrl ? (
                                <img
                                  src={banner.imageUrl}
                                  alt={banner.title}
                                  className="w-20 h-12 object-cover rounded"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/placeholder.svg"
                                  }}
                                />
                              ) : (
                                <div className="w-20 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-muted-foreground">
                                  No Image
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {banner.imageUrl && (
                                  <img
                                    src={banner.imageUrl}
                                    alt={banner.title}
                                    className="w-10 h-10 object-cover rounded md:hidden"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = "/placeholder.svg"
                                    }}
                                  />
                                )}
                                <span className="font-semibold">{banner.title}</span>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs truncate hidden lg:table-cell">
                              {banner.description || "-"}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              {banner.linkUrl ? (
                                <Link href={banner.linkUrl} className="text-blue-600 hover:underline text-sm">
                                  {banner.linkUrl}
                                </Link>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{banner.order || 1}</TableCell>
                            <TableCell>
                              <button
                                onClick={() => handleToggleBannerActive(banner)}
                                className={`px-2 py-1 rounded text-xs font-semibold ${
                                  banner.isActive
                                    ? "bg-green-100 text-green-800 hover:bg-green-200"
                                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                                }`}
                              >
                                {banner.isActive ? "Active" : "Inactive"}
                              </button>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-2 justify-end">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditBanner(banner)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDeleteBanner(banner.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Employees Tab - Only for sellers */}
        {activeTab === "employees" && canManageEmployees && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <CardTitle>Employees ({employees.length})</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setShowEmployeeForm(!showEmployeeForm)
                    if (!showEmployeeForm) {
                      setEditingEmployee(null)
                      setEmployeeForm({
                        email: "",
                        password: "",
                        name: "",
                        employeeRole: "STAFF",
                        phone: "",
                      })
                    }
                  }}
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {editingEmployee ? "Cancel Edit" : "Add Employee"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {showEmployeeForm && (
                <form onSubmit={handleAddEmployee} className="mb-4 p-4 border rounded-lg bg-gray-50">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="employeeName">Name *</Label>
                        <Input
                          id="employeeName"
                          value={employeeForm.name}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                          placeholder="Employee name"
                          disabled={loading}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="employeeEmail">Email *</Label>
                        <Input
                          id="employeeEmail"
                          type="email"
                          value={employeeForm.email}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                          placeholder="employee@example.com"
                                  disabled={loading || !!editingEmployee}
                          required
                        />
                      </div>
                    </div>

                    {!editingEmployee && (
                      <div className="space-y-2">
                        <Label htmlFor="employeePassword">Password *</Label>
                        <Input
                          id="employeePassword"
                          type="password"
                          value={employeeForm.password}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
                          placeholder="Password"
                          disabled={loading}
                          required
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="employeeRole">Role *</Label>
                        <Select
                          value={employeeForm.employeeRole}
                          onValueChange={(value) => setEmployeeForm({ ...employeeForm, employeeRole: value })}
                          disabled={loading}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="STAFF">STAFF - Basic Operations</SelectItem>
                            <SelectItem value="MANAGER">MANAGER - Full Operations</SelectItem>
                            <SelectItem value="OWNER">OWNER - All Access (Use with caution)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="employeePhone">Phone (Optional)</Label>
                        <Input
                          id="employeePhone"
                          type="tel"
                          value={employeeForm.phone}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                          placeholder="Phone number"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingEmployee ? "Updating..." : "Adding..."}
                          </>
                        ) : (
                          editingEmployee ? "Update Employee" : "Add Employee"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowEmployeeForm(false)
                          setEditingEmployee(null)
                          setEmployeeForm({
                            email: "",
                            password: "",
                            name: "",
                            employeeRole: "STAFF",
                            phone: "",
                          })
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {employees.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No employees yet. Add your first employee!</p>
                  </div>
                ) : (
                  employees.map((employee) => (
                    <div
                      key={employee.id}
                      className="p-4 border rounded-lg bg-white flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold">{employee.name}</h3>
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            employee.employeeRole === "OWNER" ? "bg-purple-100 text-purple-800" :
                            employee.employeeRole === "MANAGER" ? "bg-blue-100 text-blue-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {employee.employeeRole || "STAFF"}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{employee.email}</p>
                        {employee.phone && (
                          <p className="text-sm text-muted-foreground">Phone: {employee.phone}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditEmployee(employee)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteEmployee(employee.id)}
                          disabled={employee.id === user?.id}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

