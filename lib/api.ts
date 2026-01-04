// API service for backend communication

const API_BASE_URL = 'http://localhost:8080/api'

// Category types
export interface Category {
  id: number
  name: string
}

export interface CategoryRequest {
  name: string
}

// Product types
export interface Product {
  id: number
  name: string
  description?: string
  price: number
  quantity: number
  category?: Category
}

export interface ProductRequest {
  name: string
  description?: string
  price: number
  quantity: number
  categoryId?: number
}

// API Response types
interface ApiResponse<T> {
  message?: string
  error?: string
  category?: T
  product?: T
}

// Category API functions
export async function addCategory(name: string): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name }),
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
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }

  return response.json()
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
  const response = await fetch(`${API_BASE_URL}/products`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch products')
  }

  return response.json()
}

// User types
export interface User {
  id: number
  email: string
  name: string
  phone?: string
  address?: string
}

export interface UserRequest {
  email: string
  password: string
  name: string
  phone?: string
  address?: string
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
  userId: number
  items: OrderItem[]
  shippingAddress: string
  phone?: string
}

export interface OrderTransaction {
  id: number
  orderNumber: string
  totalAmount: number
  status: string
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

