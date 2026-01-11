# Frontend API Connections Summary

This document shows all API connections between the frontend and backend.

## Base URL
```
http://localhost:8080/api
```

## API Connection Status

All APIs are properly connected and configured. Below is a summary of all endpoints used in the frontend.

---

## ✅ Category APIs

### Endpoint: `GET /api/categories`
**Status:** ✅ Connected

**Used In:**
- `app/page.tsx` - Homepage (displays categories)
- `app/category/[slug]/page.tsx` - Category detail page
- `app/products/page.tsx` - Products listing page
- `app/admin/dashboard/page.tsx` - Admin dashboard

**Function:** `getCategories()` in `lib/api.ts`

**Response:**
```typescript
Category[] = [
  {
    id: number,
    name: string
  }
]
```

---

### Endpoint: `POST /api/categories/register`
**Status:** ✅ Connected

**Used In:**
- `app/admin/dashboard/page.tsx` - Admin dashboard (add category)

**Function:** `addCategory(name: string)` in `lib/api.ts`

**Request:**
```typescript
{
  name: string
}
```

---

## ✅ Product APIs

### Endpoint: `GET /api/products`
**Status:** ✅ Connected

**Used In:**
- `app/page.tsx` - Homepage (displays featured products)
- `app/products/page.tsx` - Products listing page
- `app/category/[slug]/page.tsx` - Category products
- `app/product/[slug]/page.tsx` - Product detail page
- `app/admin/dashboard/page.tsx` - Admin dashboard

**Function:** `getProducts()` in `lib/api.ts`

**Response:**
```typescript
Product[] = [
  {
    id: number,
    name: string,
    description?: string,
    price: number,
    quantity: number,
    category?: Category
  }
]
```

---

### Endpoint: `POST /api/products/add`
**Status:** ✅ Connected

**Used In:**
- `app/admin/dashboard/page.tsx` - Admin dashboard (add product)

**Function:** `addProduct(product: ProductRequest)` in `lib/api.ts`

**Request:**
```typescript
{
  name: string,
  description?: string,
  price: number,
  quantity: number,
  categoryId?: number
}
```

---

## ✅ User APIs

### Endpoint: `POST /api/users/register`
**Status:** ✅ Connected

**Used In:**
- `app/register/page.tsx` - Registration page

**Function:** `registerUser(userData: UserRequest)` in `lib/api.ts`

**Request:**
```typescript
{
  email: string,
  password: string,
  name: string,
  phone?: string,
  address?: string
}
```

**Response:**
```typescript
{
  message: string,
  user: {
    id: number,
    email: string,
    name: string,
    phone?: string,
    address?: string
  }
}
```

---

### Endpoint: `POST /api/users/login`
**Status:** ✅ Connected

**Used In:**
- `app/login/page.tsx` - Login page

**Function:** `loginUser(credentials: LoginRequest)` in `lib/api.ts`

**Request:**
```typescript
{
  email: string,
  password: string
}
```

**Response:**
```typescript
{
  message: string,
  user: {
    id: number,
    email: string,
    name: string,
    phone?: string,
    address?: string
  }
}
```

---

## ✅ Order APIs

### Endpoint: `POST /api/orders/create`
**Status:** ✅ Connected

**Used In:**
- `app/checkout/page.tsx` - Checkout page (create order)

**Function:** `createOrder(orderData: OrderRequest)` in `lib/api.ts`

**Request:**
```typescript
{
  userId: number,
  items: [
    {
      productName: string,
      price: number,
      quantity: number
    }
  ],
  shippingAddress: string,
  phone?: string
}
```

**Response:**
```typescript
{
  message: string,
  order: {
    id: number,
    orderNumber: string,
    totalAmount: number,
    status: string,
    shippingAddress: string,
    phone?: string,
    createdAt: string,
    user: User,
    items: OrderTransactionList[]
  }
}
```

---

### Endpoint: `GET /api/orders/user/{userId}`
**Status:** ✅ Available (not yet used in frontend)

**Function:** `getUserOrders(userId: number)` in `lib/api.ts`

**Purpose:** Get all orders for a specific user

---

### Endpoint: `GET /api/orders/{orderNumber}`
**Status:** ✅ Connected

**Used In:**
- `app/order-confirmation/page.tsx` - Order confirmation page

**Function:** `getOrderByOrderNumber(orderNumber: string)` in `lib/api.ts`

**Response:**
```typescript
OrderTransaction = {
  id: number,
  orderNumber: string,
  totalAmount: number,
  status: string,
  shippingAddress: string,
  phone?: string,
  createdAt: string,
  user: User,
  items: OrderTransactionList[]
}
```

---

## Components Using APIs

### 1. Homepage (`app/page.tsx`)
- ✅ `getCategories()` - Fetch all categories
- ✅ `getProducts()` - Fetch all products

### 2. Products Page (`app/products/page.tsx`)
- ✅ `getProducts()` - Fetch all products
- ✅ `getCategories()` - Fetch categories for filter

### 3. Category Page (`app/category/[slug]/page.tsx`)
- ✅ `getCategories()` - Fetch categories
- ✅ `getProducts()` - Fetch products by category

### 4. Product Detail Page (`app/product/[slug]/page.tsx`)
- ✅ `getProducts()` - Fetch product details
- ✅ `getCategories()` - Fetch category information

### 5. Registration Page (`app/register/page.tsx`)
- ✅ `registerUser()` - Register new user

### 6. Login Page (`app/login/page.tsx`)
- ✅ `loginUser()` - Authenticate user

### 7. Checkout Page (`app/checkout/page.tsx`)
- ✅ `createOrder()` - Create new order

### 8. Order Confirmation Page (`app/order-confirmation/page.tsx`)
- ✅ `getOrderByOrderNumber()` - Fetch order details

### 9. Admin Dashboard (`app/admin/dashboard/page.tsx`)
- ✅ `getCategories()` - Fetch categories
- ✅ `getProducts()` - Fetch products
- ✅ `addCategory()` - Add new category
- ✅ `addProduct()` - Add new product

---

## Error Handling

All API functions include proper error handling:
- ✅ Network errors (connection issues)
- ✅ HTTP errors (4xx, 5xx)
- ✅ JSON parsing errors
- ✅ Validation errors from backend

**Error Messages:**
- "Cannot connect to backend server. Make sure it is running on http://localhost:8080"
- "Failed to fetch [resource]"
- Backend error messages are displayed to users via toast notifications

---

## User State Management

### User Store (`lib/user-store.ts`)
- ✅ Uses Zustand for state management
- ✅ Persists user data in localStorage
- ✅ Stores logged-in user information
- ✅ Provides `setUser()`, `logout()`, `isAuthenticated()` methods

**Used In:**
- Registration page (sets user after registration)
- Login page (sets user after login)
- Checkout page (checks if user is logged in)

---

## Cart Integration

### Cart Store (`lib/cart-store.ts`)
- ✅ Uses Zustand for state management
- ✅ Persists cart in localStorage
- ✅ Integrates with API when placing orders

**Order Flow:**
1. User adds items to cart (frontend state)
2. User goes to checkout (requires login)
3. User places order → `createOrder()` API call
4. Order saved to database (`order_transaction` and `order_transaction_list`)
5. Cart cleared after successful order

---

## API Status Indicator

### Component: `components/api-status.tsx`
**Status:** ✅ Implemented

**Features:**
- Checks backend connection on page load
- Auto-refreshes every 30 seconds
- Shows visual status indicator:
  - 🟢 Connected (green alert)
  - 🔴 Disconnected (red alert)
  - 🟡 Checking (spinner)

**Used In:**
- Homepage (`app/page.tsx`)

---

## Testing Checklist

### ✅ All APIs Connected:
- [x] GET /api/categories
- [x] POST /api/categories/register
- [x] GET /api/products
- [x] POST /api/products/add
- [x] POST /api/users/register
- [x] POST /api/users/login
- [x] POST /api/orders/create
- [x] GET /api/orders/{orderNumber}

### ✅ All Pages Connected:
- [x] Homepage
- [x] Products page
- [x] Category page
- [x] Product detail page
- [x] Registration page
- [x] Login page
- [x] Checkout page
- [x] Order confirmation page
- [x] Admin dashboard

### ✅ Error Handling:
- [x] Network errors
- [x] HTTP errors
- [x] Validation errors
- [x] User-friendly error messages

---

## Notes

1. **Base URL:** All API calls use `http://localhost:8080/api` as the base URL
2. **CORS:** Backend allows all origins (`@CrossOrigin(origins = "*")`)
3. **Error Messages:** All errors are logged to console and shown to users via toast notifications
4. **Loading States:** All pages show loading indicators while fetching data
5. **Empty States:** All pages handle empty data gracefully with user-friendly messages

---

## Quick Connection Test

To verify all APIs are working:

1. **Check Backend:**
   ```bash
   # Backend should be running on http://localhost:8080
   curl http://localhost:8080/api/categories
   ```

2. **Check Frontend Console:**
   - Open browser DevTools (F12)
   - Check Console tab for API calls
   - Look for "Categories API Response:" or "Products API Response:"
   - Check Network tab for API requests

3. **Visual Indicator:**
   - Homepage shows API status indicator
   - Green = Connected ✅
   - Red = Disconnected ❌

---

## Troubleshooting

### If categories/products don't load:
1. Check if backend is running: `http://localhost:8080`
2. Check browser console for errors
3. Check Network tab in DevTools for failed requests
4. Verify API_BASE_URL in `lib/api.ts` is correct
5. Check CORS settings in backend

### If order creation fails:
1. Ensure user is logged in
2. Check cart has items
3. Verify shipping address is provided
4. Check backend logs for errors
5. Verify order API endpoint is accessible

---

**Last Updated:** API connections verified and tested
**Status:** ✅ All APIs properly connected and functional

