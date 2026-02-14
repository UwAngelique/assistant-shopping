// API service for backend communication

const API_BASE_URL = 'http://localhost:8080/api'

// Category types
export interface Category {
  id: number
  name: string
  imageUrl?: string
}

export interface CategoryRequest {
  name: string
  imageUrl?: string
}

// Banner types
export interface Banner {
  id: number
  title: string
  description?: string
  imageUrl?: string
  linkUrl?: string
  order?: number
  isActive?: boolean
}

export interface BannerRequest {
  title: string
  description?: string
  imageUrl?: string
  linkUrl?: string
  order?: number
  isActive?: boolean
}

// Product types
export interface Product {
  id: number
  name: string
  description?: string
  price: number
  quantity: number
  category?: Category
  imageUrl?: string
  featured?: boolean
}

export interface ProductRequest {
  name: string
  description?: string
  price: number
  quantity: number
  categoryId?: number
  imageUrl?: string
  featured?: boolean
}

// API Response types
interface ApiResponse<T> {
  message?: string
  error?: string
  category?: T
  product?: T
  banner?: T
}

// Category API functions
export async function addCategory(name: string, imageUrl?: string): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, imageUrl }),
  })

  const data: ApiResponse<Category> = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to add category')
  }

  if (!data.category) {
    throw new Error('Invalid response from server')
  }

  return data.category
}

export async function getCategories(): Promise<Category[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch categories: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log('Categories API Response:', data)
    return Array.isArray(data) ? data : []
  } catch (error: any) {
    console.error('Error fetching categories:', error)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Make sure it is running on http://localhost:8080')
    }
    throw error
  }
}

export async function getCategoriesWithProducts(): Promise<Category[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/categories/with-products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch categories: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch (error: any) {
    console.error('Error fetching categories with products:', error)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Make sure it is running on http://localhost:8080')
    }
    throw error
  }
}

// Product API functions
export async function addProduct(product: ProductRequest): Promise<Product> {
  try {
    const response = await fetch(`${API_BASE_URL}/products/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(product),
    })

    const data: ApiResponse<Product> = await response.json()

    if (!response.ok || data.error) {
      console.error('Product API Error:', data)
      throw new Error(data.error || 'Failed to add product')
    }

    if (!data.product) {
      console.error('Invalid response format:', data)
      throw new Error('Invalid response from server')
    }

    return data.product
  } catch (error: any) {
    console.error('Network or parsing error:', error)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Make sure it is running on http://localhost:8080')
    }
    throw error
  }
}

export async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch products: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log('Products API Response:', data)
    return Array.isArray(data) ? data : []
  } catch (error: any) {
    console.error('Error fetching products:', error)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Make sure it is running on http://localhost:8080')
    }
    throw error
  }
}

export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/products/featured`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch featured products: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch (error: any) {
    console.error('Error fetching featured products:', error)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Make sure it is running on http://localhost:8080')
    }
    throw error
  }
}

// User types
export interface User {
  id: number
  email: string
  name: string
  phone?: string
  address?: string
  role?: string // SELLER or BUYER
  employeeRole?: string // OWNER, MANAGER, or STAFF (if employee)
  employer?: User // If employee, reference to employer
  referralCode?: string
}

export interface UserRequest {
  email: string
  password: string
  name: string
  phone?: string
  address?: string
  role?: string
  referralCode?: string
}

export interface LoginRequest {
  email: string
  password: string
}

// User API functions
export async function registerUser(userData: UserRequest): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/users/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to register user')
  }

  return data.user
}

export async function loginUser(credentials: LoginRequest): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to login')
  }

  return data.user
}

// Order types
export interface OrderItem {
  productName: string
  price: number
  quantity: number
}

export interface OrderRequest {
  userId?: number
  items: OrderItem[]
  shippingAddress: string
  phone?: string
  paymentMethod?: string
  // Guest checkout fields
  guestName?: string
  guestEmail?: string
  guestAddress?: string
}

export interface OrderTransaction {
  id: number
  orderNumber: string
  totalAmount: number
  status: string
  paymentStatus?: string
  isPaid?: boolean
  paymentMethod?: string
  shippingAddress: string
  phone?: string
  createdAt: string
  user: User
  items: OrderTransactionList[]
}

export interface OrderTransactionList {
  id: number
  productName: string
  price: number
  quantity: number
  subtotal: number
}

// Order API functions
export async function createOrder(orderData: OrderRequest): Promise<OrderTransaction> {
  const response = await fetch(`${API_BASE_URL}/orders/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderData),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to create order')
  }

  return data.order
}

export async function getUserOrders(userId: number): Promise<OrderTransaction[]> {
  const response = await fetch(`${API_BASE_URL}/orders/user/${userId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch orders')
  }

  return response.json()
}

export async function getOrderByOrderNumber(orderNumber: string): Promise<OrderTransaction> {
  const response = await fetch(`${API_BASE_URL}/orders/${orderNumber}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to fetch order')
  }

  return data
}

// Update Category
export async function updateCategory(id: number, name: string, imageUrl?: string): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, imageUrl }),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update category')
  }

  return data.category
}

// Delete Category
export async function deleteCategory(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to delete category')
  }
}

// Banner API functions
export async function getActiveBanners(): Promise<Banner[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/banners/active`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch banners: ${response.status} ${response.statusText}`)
    }

    return response.json()
  } catch (error: any) {
    console.error('Error fetching banners:', error)
    return [] // Return empty array on error
  }
}

export async function getAllBanners(): Promise<Banner[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/banners`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch banners: ${response.status} ${response.statusText}`)
    }

    return response.json()
  } catch (error: any) {
    console.error('Error fetching banners:', error)
    throw error
  }
}

export async function addBanner(banner: BannerRequest): Promise<Banner> {
  const response = await fetch(`${API_BASE_URL}/banners`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(banner),
  })

  const data: ApiResponse<Banner> = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to add banner')
  }

  if (!data.banner) {
    throw new Error('Invalid response from server')
  }

  return data.banner
}

export async function updateBanner(id: number, banner: BannerRequest): Promise<Banner> {
  const response = await fetch(`${API_BASE_URL}/banners/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(banner),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update banner')
  }

  return data.banner
}

export async function deleteBanner(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/banners/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to delete banner')
  }
}

// Update Product
export async function addStockToProduct(id: number, quantity: number): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id}/add-stock`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ quantity }),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to add stock')
  }

  return data.product
}

export async function updateProduct(id: number, product: Partial<ProductRequest>): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(product),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update product')
  }

  return data.product
}

// Delete Product
export async function deleteProduct(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to delete product')
  }
}

// Update Order Status
export async function updateOrderStatus(orderId: number, status: string): Promise<OrderTransaction> {
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update order status')
  }

  return data.order
}

// Update Payment Status
export async function updatePaymentStatus(orderId: number, isPaid: boolean, paymentStatus?: string): Promise<OrderTransaction> {
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/payment`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ isPaid, paymentStatus }),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update payment status')
  }

  return data.order
}

// Get All Orders (for seller)
export async function getAllOrders(): Promise<OrderTransaction[]> {
  const response = await fetch(`${API_BASE_URL}/orders/all`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch orders')
  }

  return response.json()
}

// Reports
export interface SalesReport {
  totalSales: number
  totalOrders: number
  paidOrders: number
  pendingOrders: number
  deliveredOrders: number
  unpaidOrders: number
}

export interface ProductStatistics {
  totalProducts: number
  inStockProducts: number
  outOfStockProducts: number
  totalStockQuantity: number
}

export interface PaymentStatistics {
  paidOrders: number
  unpaidOrders: number
  paidAmount: number
  unpaidAmount: number
}

export async function getSalesReport(): Promise<SalesReport> {
  const response = await fetch(`${API_BASE_URL}/reports/sales`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch sales report')
  }

  return response.json()
}

export async function getProductStatistics(): Promise<ProductStatistics> {
  const response = await fetch(`${API_BASE_URL}/reports/products`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch product statistics')
  }

  return response.json()
}

export async function getPaymentStatistics(): Promise<PaymentStatistics> {
  const response = await fetch(`${API_BASE_URL}/reports/payments`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch payment statistics')
  }

  return response.json()
}

// Image Upload
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/upload/image`, {
    method: 'POST',
    body: formData,
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to upload image')
  }

  return data.imageUrl
}

// Employee Management
export interface AddEmployeeRequest {
  sellerId: number
  email: string
  password: string
  name: string
  employeeRole?: string // OWNER, MANAGER, STAFF
  phone?: string
}

export interface UpdateEmployeeRequest {
  sellerId: number
  name?: string
  employeeRole?: string
  phone?: string
}

export interface UpdateEmployeePasswordRequest {
  sellerId: number
  newPassword: string
}

// Add Employee
export async function addEmployee(request: AddEmployeeRequest): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/employees`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to add employee')
  }

  return data.employee
}

// Get Employees
export async function getEmployees(sellerId: number): Promise<User[]> {
  const response = await fetch(`${API_BASE_URL}/employees/seller/${sellerId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to fetch employees')
  }

  return data
}

// Update Employee
export async function updateEmployee(employeeId: number, request: UpdateEmployeeRequest): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/employees/${employeeId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update employee')
  }

  return data.employee
}

// Update Employee Password
export async function updateEmployeePassword(employeeId: number, request: UpdateEmployeePasswordRequest): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to update employee password')
  }
}

// Delete Employee
export async function deleteEmployee(employeeId: number, sellerId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/employees/${employeeId}?sellerId=${sellerId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to delete employee')
  }
}

// Site Settings types
export interface SiteSettings {
  [key: string]: string
}

// Payment Settings types
export interface PaymentSettings {
  id: number
  paymentMethod: string
  paymentValue?: string
  displayName?: string
  isActive?: boolean
}

export interface PaymentSettingRequest {
  paymentMethod: string
  paymentValue?: string
  displayName?: string
  isActive?: boolean
}

// Get active site settings
export async function getActiveSiteSettings(): Promise<SiteSettings> {
  try {
    const response = await fetch(`${API_BASE_URL}/site-settings/active`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch site settings: ${response.status} ${response.statusText}`)
    }

    return response.json()
  } catch (error: any) {
    console.error('Error fetching site settings:', error)
    // Return empty object on error to prevent crashes
    return {}
  }
}

// Save site setting
export async function saveSiteSetting(key: string, value: string, isActive: boolean = true): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/site-settings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ key, value, isActive }),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to save site setting')
  }
}

// Get active payment settings
export async function getActivePaymentSettings(): Promise<PaymentSettings[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/payment-settings/active`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch payment settings: ${response.status} ${response.statusText}`)
    }

    return response.json()
  } catch (error: any) {
    console.error('Error fetching payment settings:', error)
    return []
  }
}

// Get all payment settings
export async function getAllPaymentSettings(): Promise<PaymentSettings[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/payment-settings`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Failed to fetch payment settings: ${response.status} ${response.statusText}`)
    }

    return response.json()
  } catch (error: any) {
    console.error('Error fetching payment settings:', error)
    throw error
  }
}

// Save payment setting
export async function savePaymentSetting(setting: PaymentSettingRequest): Promise<PaymentSettings> {
  const response = await fetch(`${API_BASE_URL}/payment-settings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(setting),
  })

  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to save payment setting')
  }

  return data.setting
}

// Get payment setting by method (helper - fetches all and filters)
export async function getPaymentSettingByMethod(method: string): Promise<PaymentSettings | null> {
  try {
    const settings = await getAllPaymentSettings()
    return settings.find((s) => s.paymentMethod === method) || null
  } catch (error) {
    console.error('Error fetching payment setting:', error)
    return null
  }
}

// Referral API
export interface ReferralStats {
  referralCode: string
  totalEarnings: number
  referredCount: number
  commissionRate: string
}

export interface ReferralEarningItem {
  id: number
  amount: number
  status: string
  referredUserEmail: string
  orderNumber: string
  createdAt: string
}

export async function getReferralCode(userId: number): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/referral/code?userId=${userId}`)
  const data = await response.json()
  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to get referral code')
  }
  return data.referralCode
}

export async function getReferralStats(userId: number): Promise<ReferralStats> {
  const response = await fetch(`${API_BASE_URL}/referral/stats?userId=${userId}`)
  const data = await response.json()
  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to get referral stats')
  }
  return {
    referralCode: data.referralCode,
    totalEarnings: data.totalEarnings ?? 0,
    referredCount: data.referredCount ?? 0,
    commissionRate: data.commissionRate ?? '10%',
  }
}

export async function getReferralEarnings(userId: number): Promise<ReferralEarningItem[]> {
  const response = await fetch(`${API_BASE_URL}/referral/earnings?userId=${userId}`)
  const data = await response.json()
  if (!response.ok || data.error) {
    throw new Error(data.error || 'Failed to get referral earnings')
  }
  return data.earnings ?? []
}

