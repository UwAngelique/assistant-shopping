"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Package, Tag, Loader2 } from "lucide-react"
import { addCategory, addProduct, getCategories, getProducts, type Category, type Product } from "@/lib/api"
import { toast } from "sonner"
import Link from "next/link"

export default function DashboardPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [productsLoading, setProductsLoading] = useState(false)

  // Category form state
  const [categoryName, setCategoryName] = useState("")
  const [showCategoryForm, setShowCategoryForm] = useState(false)

  // Product form state
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    categoryId: "",
  })
  const [showProductForm, setShowProductForm] = useState(false)

  // Fetch categories and products on mount
  useEffect(() => {
    fetchCategories()
    fetchProducts()
  }, [])

  const fetchCategories = async () => {
    setCategoriesLoading(true)
    try {
      const data = await getCategories()
      setCategories(data)
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast.error("Failed to load categories")
    } finally {
      setCategoriesLoading(false)
    }
  }

  const fetchProducts = async () => {
    setProductsLoading(true)
    try {
      const data = await getProducts()
      console.log("Fetched products:", data)
      setProducts(data)
    } catch (error: any) {
      console.error("Error fetching products:", error)
      toast.error(error.message || "Failed to load products. Make sure backend is running.")
    } finally {
      setProductsLoading(false)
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
      const newCategory = await addCategory(categoryName.trim())
      setCategories([...categories, newCategory])
      setCategoryName("")
      setShowCategoryForm(false)
      toast.success("Category added successfully!")
      // Refresh categories list
      fetchCategories()
    } catch (error: any) {
      toast.error(error.message || "Failed to add category")
    } finally {
      setLoading(false)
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
      const productData = {
        name: productForm.name.trim(),
        description: productForm.description || undefined,
        price: parseFloat(productForm.price),
        quantity: parseInt(productForm.quantity),
        categoryId: productForm.categoryId ? parseInt(productForm.categoryId) : undefined,
      }

      console.log("Adding product:", productData)
      const newProduct = await addProduct(productData)
      console.log("Product added successfully:", newProduct)
      
      // Clear form first
      setProductForm({
        name: "",
        description: "",
        price: "",
        quantity: "",
        categoryId: "",
      })
      setShowProductForm(false)
      
      // Refresh products list to get the latest data
      await fetchProducts()
      toast.success("Product added successfully!")
    } catch (error: any) {
      console.error("Error adding product:", error)
      toast.error(error.message || "Failed to add product")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Manage categories and products</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/admin">Back to Admin</Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Categories Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  <CardTitle>Categories ({categories.length})</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowCategoryForm(!showCategoryForm)}
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {showCategoryForm && (
                <form onSubmit={handleAddCategory} className="mb-4 p-4 border rounded-lg bg-gray-50">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="categoryName">Category Name</Label>
                      <Input
                        id="categoryName"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        placeholder="e.g., Electronics"
                        disabled={loading}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Adding...
                          </>
                        ) : (
                          "Add Category"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowCategoryForm(false)
                          setCategoryName("")
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {categoriesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : categories.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Tag className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No categories yet. Add your first category!</p>
                  </div>
                ) : (
                  categories.map((category) => (
                    <div
                      key={category.id}
                      className="p-3 border rounded-lg bg-white flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        <p className="text-sm text-muted-foreground">ID: {category.id}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Products Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  <CardTitle>Products ({products.length})</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowProductForm(!showProductForm)}
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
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
                        value={productForm.categoryId}
                        onValueChange={(value) => setProductForm({ ...productForm, categoryId: value })}
                        disabled={loading || categories.length === 0}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.length === 0 ? (
                            <SelectItem value="" disabled>No categories available</SelectItem>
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

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading} className="flex-1">
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Adding...
                          </>
                        ) : (
                          "Add Product"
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

              <div className="space-y-2">
                {productsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No products yet. Add your first product!</p>
                  </div>
                ) : (
                  products.map((product) => (
                    <div
                      key={product.id}
                      className="p-4 border rounded-lg bg-white"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold">{product.name}</h3>
                          {product.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {product.description}
                            </p>
                          )}
                          <div className="flex gap-4 mt-2">
                            <span className="text-sm font-bold text-red-600">
                              RWF {product.price.toFixed(2)}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              Stock: {product.quantity}
                            </span>
                            {product.category && (
                              <span className="text-sm text-muted-foreground">
                                Category: {product.category.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

