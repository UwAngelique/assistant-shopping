"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Package, Tag, Loader2, Edit, BarChart3, ShoppingCart, DollarSign, CheckCircle, XCircle, Upload, X, Users, LogOut, Search, ChevronLeft, ChevronRight, Image as ImageIcon, Save, Info, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Link2, Settings, Eye } from "lucide-react"
import {
  addCategory,
  updateCategory,
  deleteCategory,
  addProduct,
  updateProduct,
  deleteProduct,
  addStockToProduct,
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
  getActiveSiteSettings,
  saveSiteSetting,
  getAllPaymentSettings,
  savePaymentSetting,
  type Category,
  type Product,
  type OrderTransaction,
  type User,
  type Banner,
  type BannerRequest,
  type SiteSettings,
  type PaymentSettings,
  type PaymentSettingRequest,
} from "@/lib/api"
import { useUserStore } from "@/lib/user-store"
import { toast } from "sonner"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

function SellerDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const user = useUserStore((state) => state.user)
  const logout = useUserStore((state) => state.logout)
  const canAccessSellerDashboard = useUserStore((state) => state.canAccessSellerDashboard)
  const isSeller = useUserStore((state) => state.isSeller)
  const isEmployee = useUserStore((state) => state.isEmployee)
  const isOwner = useUserStore((state) => state.isOwner)

  // Get active tab from URL params
  const activeTab = searchParams.get("tab") || "dashboard"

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
  
  // Site Settings state
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({})
  const [savingSettings, setSavingSettings] = useState(false)

  // Payment Settings state
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings[]>([])
  const [savingPaymentSettings, setSavingPaymentSettings] = useState(false)
  
  // Get actual seller ID (if employee, get employer ID)
  const sellerId = user?.employer?.id || user?.id
  const canManageEmployees = (isSeller() && !user?.employer) || isOwner()
  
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
    featured: false,
  })
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [addingStockProduct, setAddingStockProduct] = useState<Product | null>(null)
  const [stockToAdd, setStockToAdd] = useState("")
  
  // Product table search and pagination
  const [productSearch, setProductSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Orders table pagination
  const [orderSearch, setOrderSearch] = useState("")
  const [orderCurrentPage, setOrderCurrentPage] = useState(1)
  const [orderItemsPerPage, setOrderItemsPerPage] = useState(10)
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all")
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all")

  // Categories table pagination
  const [categoryCurrentPage, setCategoryCurrentPage] = useState(1)
  const [categoryItemsPerPage, setCategoryItemsPerPage] = useState(10)

  // Banners table pagination
  const [bannerCurrentPage, setBannerCurrentPage] = useState(1)
  const [bannerItemsPerPage, setBannerItemsPerPage] = useState(10)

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
      fetchSiteSettings()
      fetchPaymentSettings()
      // Only seller owners can manage employees
      if (isSeller() || isOwner()) {
        fetchEmployees()
      }
    }
  }, [canAccessSellerDashboard, isSeller, isOwner])

  const fetchPaymentSettings = async () => {
    try {
      const data = await getAllPaymentSettings()
      setPaymentSettings(data || [])
    } catch (error: any) {
      console.error("Error fetching payment settings:", error)
    }
  }

  const handleSavePaymentSetting = async (setting: PaymentSettings) => {
    setSavingPaymentSettings(true)
    try {
      const updated = await savePaymentSetting({
        paymentMethod: setting.paymentMethod,
        paymentValue: setting.paymentValue,
        displayName: setting.displayName,
        isActive: setting.isActive,
      })
      setPaymentSettings(paymentSettings.map((s) => 
        s.id === setting.id ? updated : s
      ))
      toast.success("Payment setting updated successfully")
    } catch (error: any) {
      console.error("Error saving payment setting:", error)
      toast.error(error.message || "Failed to save payment setting")
    } finally {
      setSavingPaymentSettings(false)
    }
  }

  const fetchSiteSettings = async () => {
    try {
      const data = await getActiveSiteSettings()
      setSiteSettings(data || {})
    } catch (error: any) {
      console.error("Error fetching site settings:", error)
    }
  }

  const handleSaveSiteSettings = async () => {
    setSavingSettings(true)
    try {
      const settingsToSave = [
        { key: "about_us", value: siteSettings.about_us || "", isActive: siteSettings.show_about_us !== "false" },
        { key: "contact_email", value: siteSettings.contact_email || "", isActive: siteSettings.show_contact_us !== "false" },
        { key: "contact_phone", value: siteSettings.contact_phone || "", isActive: siteSettings.show_contact_us !== "false" },
        { key: "contact_address", value: siteSettings.contact_address || "", isActive: siteSettings.show_contact_us !== "false" },
        { key: "facebook_url", value: siteSettings.facebook_url || "", isActive: siteSettings.show_connect_with_us !== "false" },
        { key: "twitter_url", value: siteSettings.twitter_url || "", isActive: siteSettings.show_connect_with_us !== "false" },
        { key: "instagram_url", value: siteSettings.instagram_url || "", isActive: siteSettings.show_connect_with_us !== "false" },
        { key: "show_about_us", value: siteSettings.show_about_us !== "false" ? "true" : "false", isActive: true },
        { key: "show_contact_us", value: siteSettings.show_contact_us !== "false" ? "true" : "false", isActive: true },
        { key: "show_connect_with_us", value: siteSettings.show_connect_with_us !== "false" ? "true" : "false", isActive: true },
        { key: "referral_commission_percent", value: String(siteSettings.referral_commission_percent ?? "10").trim(), isActive: true },
      ]

      await Promise.all(settingsToSave.map((setting) =>
        saveSiteSetting(setting.key, setting.value, setting.isActive)
      ))

      toast.success("Settings saved successfully")
      await fetchSiteSettings()
    } catch (error: any) {
      console.error("Error saving settings:", error)
      toast.error(error.message || "Failed to save settings")
    } finally {
      setSavingSettings(false)
    }
  }

  const updateSiteSetting = (key: string, value: string) => {
    setSiteSettings({ ...siteSettings, [key]: value })
  }

  const toggleSection = (key: string) => {
    const currentValue = siteSettings[key]
    updateSiteSetting(key, currentValue === "false" ? "true" : "false")
  }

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
      // Sort orders in descending order (newest first) by createdAt or id
      const sortedData = [...data].sort((a, b) => {
        // Try to sort by createdAt first, then by id
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        }
        return (b.id || 0) - (a.id || 0)
      })
      setOrders(sortedData)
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
          categoryId: categoryIdValue ?? undefined,
          imageUrl: productForm.imageUrl || undefined,
          featured: productForm.featured,
        }

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData)
        toast.success("Product updated successfully!")
      } else {
        const result = await addProduct(productData)
        // Check if product already existed (stock was added) by comparing response
        // The backend will return the product, and if it existed, the quantity will be the sum
        toast.success("Product processed successfully! Stock has been updated.")
      }
      
      setProductForm({
        name: "",
        description: "",
        price: "",
        quantity: "",
        categoryId: "",
        imageUrl: "",
        featured: false,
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
      featured: product.featured || false,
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

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addingStockProduct) return

    const quantity = parseInt(stockToAdd)
    if (isNaN(quantity) || quantity <= 0) {
      toast.error("Please enter a valid quantity greater than 0")
      return
    }

    setLoading(true)
    try {
      await addStockToProduct(addingStockProduct.id, quantity)
      toast.success(`Added ${quantity} units to stock. New stock: ${addingStockProduct.quantity + quantity}`)
      setAddingStockProduct(null)
      setStockToAdd("")
      fetchProducts()
    } catch (error: any) {
      toast.error(error.message || "Failed to add stock")
    } finally {
      setLoading(false)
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 lg:p-8">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">
            {activeTab === "categories" && "Categories"}
            {activeTab === "products" && "Products"}
            {activeTab === "banners" && "Banners"}
            {activeTab === "orders" && "Orders"}
            {activeTab === "reports" && "Reports"}
            {activeTab === "employees" && "Employees"}
            {activeTab === "site-settings" && "Site Settings"}
            {activeTab === "payment-settings" && "Payment Settings"}
            {activeTab === "dashboard" && "Dashboard"}
          </h1>
          <p className="text-muted-foreground">
            {activeTab === "dashboard" && "Overview of your store performance"}
            {activeTab === "categories" && "Manage product categories"}
            {activeTab === "products" && "Manage your product inventory"}
            {activeTab === "banners" && "Manage homepage banners"}
            {activeTab === "orders" && "View and manage customer orders"}
            {activeTab === "reports" && "View sales and statistics"}
            {activeTab === "employees" && "Manage store employees"}
            {activeTab === "site-settings" && "Manage About Us, Contact Us, and Connect With Us"}
            {activeTab === "payment-settings" && "Configure payment methods"}
          </p>
        </div>

        {/* Default Dashboard View - Transaction Summary Cards */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white border-0 shadow-lg shadow-gray-200/80 hover:shadow-xl hover:shadow-gray-200/90 transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Sales</CardTitle>
                  <div className="rounded-lg bg-blue-100 p-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    RWF {salesReport?.totalSales?.toFixed(2) || "0.00"}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {salesReport?.totalOrders || 0} total orders
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-lg shadow-gray-200/80 hover:shadow-xl hover:shadow-gray-200/90 transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Paid Orders</CardTitle>
                  <div className="rounded-lg bg-emerald-100 p-2">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {salesReport?.paidOrders || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    RWF {paymentStats?.paidAmount?.toFixed(2) || "0.00"} received
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-lg shadow-gray-200/80 hover:shadow-xl hover:shadow-gray-200/90 transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Pending Orders</CardTitle>
                  <div className="rounded-lg bg-amber-100 p-2">
                    <ShoppingCart className="h-4 w-4 text-amber-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {orders.filter(order => order.status === "OPEN").length}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Orders with OPEN status
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-lg shadow-gray-200/80 hover:shadow-xl hover:shadow-gray-200/90 transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Products</CardTitle>
                  <div className="rounded-lg bg-violet-100 p-2">
                    <Package className="h-4 w-4 text-violet-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {productStats?.totalProducts || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {productStats?.inStockProducts || 0} in stock
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Recent Orders
                  </CardTitle>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/seller/dashboard?tab=orders">View All</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.slice(0, 5).length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>No orders yet.</p>
                          </TableCell>
                        </TableRow>
                      ) : (
                        [...orders]
                          .sort((a, b) => {
                            // Ensure descending order (newest first)
                            if (a.createdAt && b.createdAt) {
                              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                            }
                            return (b.id || 0) - (a.id || 0)
                          })
                          .slice(0, 5)
                          .map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-medium">{order.orderNumber}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-semibold">{order.user.name}</div>
                                <div className="text-sm text-muted-foreground">{order.user.email}</div>
                              </div>
                            </TableCell>
                            <TableCell className="font-bold text-red-600">RWF {order.totalAmount.toFixed(2)}</TableCell>
                            <TableCell>
                              <div className={`px-2 py-1 rounded text-xs font-semibold inline-block ${
                                order.status === "DELIVERED" ? "bg-green-100 text-green-800" :
                                order.status === "SHIPPED" ? "bg-blue-100 text-blue-800" :
                                order.status === "CONFIRMED" ? "bg-yellow-100 text-yellow-800" :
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
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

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

              {/* Pagination Controls */}
              <div className="mb-4 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {Math.min((categoryCurrentPage - 1) * categoryItemsPerPage + 1, categories.length)}-
                  {Math.min(categoryCurrentPage * categoryItemsPerPage, categories.length)} of {categories.length} categories
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="categoryItemsPerPage" className="text-sm whitespace-nowrap">Per page:</Label>
                  <Select
                    value={categoryItemsPerPage.toString()}
                    onValueChange={(value) => {
                      setCategoryItemsPerPage(parseInt(value))
                      setCategoryCurrentPage(1)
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

              <div className="rounded-md border overflow-x-auto">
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
                      categories
                        .slice(
                          (categoryCurrentPage - 1) * categoryItemsPerPage,
                          categoryCurrentPage * categoryItemsPerPage
                        )
                        .map((category) => (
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

              {/* Pagination Controls */}
              {Math.ceil(categories.length / categoryItemsPerPage) > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Page {categoryCurrentPage} of {Math.ceil(categories.length / categoryItemsPerPage)}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCategoryCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={categoryCurrentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCategoryCurrentPage((prev) => Math.min(Math.ceil(categories.length / categoryItemsPerPage), prev + 1))}
                      disabled={categoryCurrentPage >= Math.ceil(categories.length / categoryItemsPerPage)}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <>
            {/* Add Stock Dialog */}
            {addingStockProduct && (
              <Dialog open={!!addingStockProduct} onOpenChange={(open) => !open && setAddingStockProduct(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Stock to {addingStockProduct.name}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddStock} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentStock">Current Stock</Label>
                      <Input
                        id="currentStock"
                        value={addingStockProduct.quantity}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stockToAdd">Quantity to Add *</Label>
                      <Input
                        id="stockToAdd"
                        type="number"
                        min="1"
                        value={stockToAdd}
                        onChange={(e) => setStockToAdd(e.target.value)}
                        placeholder="Enter quantity to add"
                        required
                        disabled={loading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>New Stock After Adding</Label>
                      <Input
                        value={addingStockProduct.quantity + (parseInt(stockToAdd) || 0)}
                        disabled
                        className="bg-green-50 font-semibold"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading || !stockToAdd || parseInt(stockToAdd) <= 0} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Adding...
                          </>
                        ) : (
                          "Add Stock"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setAddingStockProduct(null)
                          setStockToAdd("")
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}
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
                        featured: false,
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
                        <Label htmlFor="productPrice">Price (RWF) *</Label>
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

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="productFeatured"
                        checked={productForm.featured}
                        onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                        className="rounded"
                        disabled={loading}
                      />
                      <Label htmlFor="productFeatured" className="cursor-pointer">
                        Featured Product (Show on homepage)
                      </Label>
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
                            featured: false,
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
                            <TableHead className="text-center">Add Stock</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredProducts.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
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
                                <TableCell className="text-center">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setAddingStockProduct(product)
                                      setStockToAdd("")
                                    }}
                                    className="text-blue-600 hover:text-blue-700"
                                  >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Stock
                                  </Button>
                                </TableCell>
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
          </>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  <CardTitle>Orders ({orders.length})</CardTitle>
                </div>
              </div>
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by order number, customer name, email..."
                    value={orderSearch}
                    onChange={(e) => {
                      setOrderSearch(e.target.value)
                      setOrderCurrentPage(1)
                    }}
                    className="pl-10"
                  />
                </div>
                <Select value={orderStatusFilter} onValueChange={(value) => { setOrderStatusFilter(value); setOrderCurrentPage(1) }}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Order Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="OPEN">OPEN</SelectItem>
                    <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                    <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                    <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                    <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={paymentStatusFilter} onValueChange={(value) => { setPaymentStatusFilter(value); setOrderCurrentPage(1) }}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Payment Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payments</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                  <Label htmlFor="orderItemsPerPage" className="text-sm whitespace-nowrap">Per page:</Label>
                  <Select
                    value={orderItemsPerPage.toString()}
                    onValueChange={(value) => {
                      setOrderItemsPerPage(parseInt(value))
                      setOrderCurrentPage(1)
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
            </CardHeader>
            <CardContent>
              {(() => {
                // Filter orders
                const filteredOrders = orders.filter((order) => {
                  const searchLower = orderSearch.toLowerCase()
                  const matchesSearch = 
                    order.orderNumber.toLowerCase().includes(searchLower) ||
                    order.user.name.toLowerCase().includes(searchLower) ||
                    order.user.email.toLowerCase().includes(searchLower) ||
                    order.orderNumber.includes(searchLower)
                  const matchesStatus = orderStatusFilter === "all" || order.status === orderStatusFilter
                  const matchesPayment = 
                    paymentStatusFilter === "all" ||
                    (paymentStatusFilter === "paid" && order.isPaid) ||
                    (paymentStatusFilter === "unpaid" && !order.isPaid)
                  return matchesSearch && matchesStatus && matchesPayment
                }).sort((a, b) => {
                  // Sort filtered results in descending order (newest first)
                  if (a.createdAt && b.createdAt) {
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                  }
                  return (b.id || 0) - (a.id || 0)
                })

                // Calculate pagination
                const totalPages = Math.ceil(filteredOrders.length / orderItemsPerPage)
                const startIndex = (orderCurrentPage - 1) * orderItemsPerPage
                const endIndex = startIndex + orderItemsPerPage
                const paginatedOrders = filteredOrders.slice(startIndex, endIndex)

                return (
                  <>
                    <div className="mb-2 text-sm text-muted-foreground">
                      Showing {startIndex + 1}-{Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
                      {orderSearch && ` (filtered from ${orders.length} total)`}
                    </div>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="hidden sm:table-cell">Order #</TableHead>
                            <TableHead className="hidden md:table-cell">Date</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead className="hidden lg:table-cell">Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead className="hidden md:table-cell">Status</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead className="hidden lg:table-cell">Shipping</TableHead>
                            <TableHead className="text-center">View Items</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredOrders.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                <p>No orders found</p>
                                {(orderSearch || orderStatusFilter !== "all" || paymentStatusFilter !== "all") && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-2"
                                    onClick={() => {
                                      setOrderSearch("")
                                      setOrderStatusFilter("all")
                                      setPaymentStatusFilter("all")
                                    }}
                                  >
                                    Clear Filters
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedOrders.map((order) => (
                              <TableRow key={order.id}>
                                <TableCell className="font-medium hidden sm:table-cell">{order.orderNumber}</TableCell>
                                <TableCell className="hidden md:table-cell text-sm">
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <div className="font-semibold">{order.user.name}</div>
                                    <div className="text-sm text-muted-foreground hidden md:block">{order.user.email}</div>
                                    <div className="text-xs text-muted-foreground md:hidden">{order.orderNumber}</div>
                                  </div>
                                </TableCell>
                                <TableCell className="hidden lg:table-cell">
                                  <div className="text-sm">
                                    {order.items?.slice(0, 2).map((item, idx) => (
                                      <div key={idx} className="text-xs">
                                        {item.quantity}x {item.productName}
                                      </div>
                                    ))}
                                    {order.items && order.items.length > 2 && (
                                      <div className="text-xs text-muted-foreground">+{order.items.length - 2} more</div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="font-bold text-red-600">RWF {order.totalAmount.toFixed(2)}</TableCell>
                                <TableCell className="hidden md:table-cell">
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
                                  <Select
                                    value={order.isPaid ? "paid" : "unpaid"}
                                    onValueChange={(value) => handleUpdatePaymentStatus(order.id, value === "paid")}
                                  >
                                    <SelectTrigger className="w-24 h-8 text-xs">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="paid">PAID</SelectItem>
                                      <SelectItem value="unpaid">UNPAID</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </TableCell>
                                <TableCell className="hidden lg:table-cell max-w-xs truncate text-sm">
                                  {order.shippingAddress || "-"}
                                  {order.phone && <div className="text-xs text-muted-foreground">{order.phone}</div>}
                                </TableCell>
                                <TableCell className="text-center">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button variant="outline" size="sm" className="h-8">
                                        <Eye className="h-4 w-4 mr-1" />
                                        View
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                      <DialogHeader>
                                        <DialogTitle>Order Items - {order.orderNumber}</DialogTitle>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div className="space-y-2">
                                          <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Customer:</span>
                                            <span className="font-medium">{order.user.name} ({order.user.email})</span>
                                          </div>
                                          <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Total Amount:</span>
                                            <span className="font-bold text-red-600">RWF {order.totalAmount.toFixed(2)}</span>
                                          </div>
                                          <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Status:</span>
                                            <span className="font-medium">{order.status}</span>
                                          </div>
                                        </div>
                                        <div className="border-t pt-4">
                                          <h3 className="font-semibold mb-3">Order Items</h3>
                                          <div className="space-y-2">
                                            {order.items && order.items.length > 0 ? (
                                              order.items.map((item) => (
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
                                              ))
                                            ) : (
                                              <p className="text-muted-foreground text-center py-4">No items found</p>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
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
                                        <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                                        <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                                        <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                                        <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                      </SelectContent>
                                    </Select>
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
                          Page {orderCurrentPage} of {totalPages}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOrderCurrentPage((prev) => Math.max(1, prev - 1))}
                            disabled={orderCurrentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOrderCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={orderCurrentPage === totalPages}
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

              {/* Pagination Controls */}
              <div className="mb-4 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {Math.min((bannerCurrentPage - 1) * bannerItemsPerPage + 1, banners.length)}-
                  {Math.min(bannerCurrentPage * bannerItemsPerPage, banners.length)} of {banners.length} banners
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="bannerItemsPerPage" className="text-sm whitespace-nowrap">Per page:</Label>
                  <Select
                    value={bannerItemsPerPage.toString()}
                    onValueChange={(value) => {
                      setBannerItemsPerPage(parseInt(value))
                      setBannerCurrentPage(1)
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

              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden sm:table-cell">ID</TableHead>
                      <TableHead className="hidden md:table-cell">Image</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden lg:table-cell">Description</TableHead>
                      {/* <TableHead className="hidden md:table-cell">Link</TableHead> */}
                      <TableHead className="hidden sm:table-cell">Order</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {banners.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No banners yet. Add your first banner!</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      banners
                        .sort((a, b) => (a.order || 0) - (b.order || 0))
                        .slice(
                          (bannerCurrentPage - 1) * bannerItemsPerPage,
                          bannerCurrentPage * bannerItemsPerPage
                        )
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
                            {/* <TableCell className="hidden md:table-cell">
                              {banner.linkUrl ? (
                                <Link href={banner.linkUrl} className="text-blue-600 hover:underline text-sm">
                                  {banner.linkUrl}
                                </Link>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell> */}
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

              {/* Pagination Controls */}
              {Math.ceil(banners.length / bannerItemsPerPage) > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Page {bannerCurrentPage} of {Math.ceil(banners.length / bannerItemsPerPage)}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setBannerCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={bannerCurrentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setBannerCurrentPage((prev) => Math.min(Math.ceil(banners.length / bannerItemsPerPage), prev + 1))}
                      disabled={bannerCurrentPage >= Math.ceil(banners.length / bannerItemsPerPage)}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Site Settings Tab */}
        {activeTab === "site-settings" && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* About Us Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5 text-red-600" />
                    About Us
                  </CardTitle>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteSettings.show_about_us !== "false"}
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
                    <Label htmlFor="about_us" className="flex items-center gap-2">
                      <Info className="h-4 w-4 text-muted-foreground" />
                      About Us Text
                    </Label>
                    <Textarea
                      id="about_us"
                      value={siteSettings.about_us || ""}
                      onChange={(e) => updateSiteSetting("about_us", e.target.value)}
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
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-red-600" />
                    Contact Us
                  </CardTitle>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteSettings.show_contact_us !== "false"}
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
                    <Label htmlFor="contact_email" className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      Email
                    </Label>
                    <Input
                      id="contact_email"
                      type="email"
                      value={siteSettings.contact_email || ""}
                      onChange={(e) => updateSiteSetting("contact_email", e.target.value)}
                      placeholder="support@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact_phone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      Phone
                    </Label>
                    <Input
                      id="contact_phone"
                      type="tel"
                      value={siteSettings.contact_phone || ""}
                      onChange={(e) => updateSiteSetting("contact_phone", e.target.value)}
                      placeholder="+1234567890"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact_address" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      Address
                    </Label>
                    <Textarea
                      id="contact_address"
                      value={siteSettings.contact_address || ""}
                      onChange={(e) => updateSiteSetting("contact_address", e.target.value)}
                      placeholder="Enter your address..."
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Referral Commission (global) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-red-600" />
                  Referral Commission
                </CardTitle>
                <p className="text-sm text-muted-foreground font-normal">
                  Global commission rate when a referred customer pays. Sellers earn this percentage on each paid order from their referrals.
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="referral_commission_percent">Commission (%)</Label>
                  <Input
                    id="referral_commission_percent"
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={siteSettings.referral_commission_percent ?? "10"}
                    onChange={(e) => updateSiteSetting("referral_commission_percent", e.target.value)}
                    placeholder="10"
                  />
                  <p className="text-xs text-muted-foreground">e.g. 10 = 10% of order total</p>
                </div>
              </CardContent>
            </Card>

            {/* Connect With Us Section */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-red-600" />
                    Connect With Us (Social Media)
                  </CardTitle>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteSettings.show_connect_with_us !== "false"}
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
                    <Label htmlFor="facebook_url" className="flex items-center gap-2">
                      <Facebook className="h-4 w-4 text-blue-600" />
                      Facebook URL
                    </Label>
                    <Input
                      id="facebook_url"
                      type="url"
                      value={siteSettings.facebook_url || ""}
                      onChange={(e) => updateSiteSetting("facebook_url", e.target.value)}
                      placeholder="https://facebook.com/yourpage"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter_url" className="flex items-center gap-2">
                      <Twitter className="h-4 w-4 text-blue-400" />
                      Twitter URL
                    </Label>
                    <Input
                      id="twitter_url"
                      type="url"
                      value={siteSettings.twitter_url || ""}
                      onChange={(e) => updateSiteSetting("twitter_url", e.target.value)}
                      placeholder="https://twitter.com/yourhandle"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram_url" className="flex items-center gap-2">
                      <Instagram className="h-4 w-4 text-pink-600" />
                      Instagram URL
                    </Label>
                    <Input
                      id="instagram_url"
                      type="url"
                      value={siteSettings.instagram_url || ""}
                      onChange={(e) => updateSiteSetting("instagram_url", e.target.value)}
                      placeholder="https://instagram.com/yourhandle"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="lg:col-span-2 flex justify-end">
              <Button onClick={handleSaveSiteSettings} disabled={savingSettings} className="bg-red-600 hover:bg-red-700">
                {savingSettings ? (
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
        )}

        {/* Payment Settings Tab */}
        {activeTab === "payment-settings" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Payment Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentSettings.map((setting) => (
                  <Card key={setting.id} className="p-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{setting.displayName || setting.paymentMethod}</h3>
                          <p className="text-sm text-muted-foreground">{setting.paymentMethod}</p>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={setting.isActive ?? true}
                            onChange={(e) => {
                              // ON_DELIVERY must always be active
                              if (setting.paymentMethod === "ON_DELIVERY" && !e.target.checked) {
                                toast.error("Pay on Delivery must always be active")
                                return
                              }
                              const updated = { ...setting, isActive: e.target.checked }
                              handleSavePaymentSetting(updated)
                            }}
                            disabled={setting.paymentMethod === "ON_DELIVERY"}
                            className="rounded"
                          />
                          <span className="text-sm">
                            {setting.paymentMethod === "ON_DELIVERY" ? "Always Active" : "Active"}
                          </span>
                        </label>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`payment_${setting.id}`}>
                          {setting.paymentMethod === "MOMO_CODE" && "Momo Code"}
                          {setting.paymentMethod === "MTN_NUMBER" && "MTN Number"}
                          {setting.paymentMethod === "TIGO_NUMBER" && "Tigo Number"}
                          {setting.paymentMethod === "AIRTEL_NUMBER" && "Airtel Number"}
                          {setting.paymentMethod === "ON_DELIVERY" && "On Delivery (No code needed)"}
                        </Label>
                        <div className="flex gap-2">
                          <Input
                            id={`payment_${setting.id}`}
                            value={setting.paymentValue || ""}
                            onChange={(e) => {
                              const updated = { ...setting, paymentValue: e.target.value }
                              setPaymentSettings(paymentSettings.map((s) => 
                                s.id === setting.id ? updated : s
                              ))
                            }}
                            placeholder={
                              setting.paymentMethod === "MOMO_CODE" ? "Enter Momo code" :
                              setting.paymentMethod === "MTN_NUMBER" ? "Enter MTN number" :
                              setting.paymentMethod === "TIGO_NUMBER" ? "Enter Tigo number" :
                              setting.paymentMethod === "AIRTEL_NUMBER" ? "Enter Airtel number" :
                              "N/A"
                            }
                            disabled={setting.paymentMethod === "ON_DELIVERY"}
                          />
                          <Button
                            onClick={() => handleSavePaymentSetting(setting)}
                            disabled={savingPaymentSettings}
                            size="sm"
                          >
                            {savingPaymentSettings ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      {setting.displayName && (
                        <div className="space-y-2">
                          <Label htmlFor={`display_${setting.id}`}>Display Name</Label>
                          <div className="flex gap-2">
                            <Input
                              id={`display_${setting.id}`}
                              value={setting.displayName}
                              onChange={(e) => {
                                const updated = { ...setting, displayName: e.target.value }
                                setPaymentSettings(paymentSettings.map((s) => 
                                  s.id === setting.id ? updated : s
                                ))
                              }}
                              placeholder="Display name for customers"
                            />
                            <Button
                              onClick={() => handleSavePaymentSetting(setting)}
                              disabled={savingPaymentSettings}
                              size="sm"
                            >
                              {savingPaymentSettings ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Save className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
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

export default function SellerDashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    }>
      <SellerDashboardContent />
    </Suspense>
  )
}

