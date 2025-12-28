// Database types and mock data for the e-commerce platform

export interface Banner {
  id: string
  title: string
  description: string
  imageUrl: string
  linkUrl: string
  order: number
  isActive: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  icon: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  categoryId: string
  imageUrl: string
  images: string[]
  inStock: boolean
  featured: boolean
}

export interface FoodPackage {
  id: string
  name: string
  items: string[]
  price: number
  imageUrl: string
  customizable: boolean
}

export interface CarRental {
  id: string
  model: string
  brand: string
  pricePerDay: number
  imageUrl: string
  features: string[]
  available: boolean
}

export interface ReferralCode {
  id: string
  code: string
  userId: string
  earnings: number
  usageCount: number
}

export interface User {
  id: string
  name: string
  email: string
  referralCode: string
  referredBy?: string
}

// Mock Data
export const banners: Banner[] = [
  {
    id: "1",
    title: "Summer Electronics Sale",
    description: "Up to 50% off on selected electronics",
    imageUrl: "/modern-electronics-sale-banner-red-and-black.jpg",
    linkUrl: "/category/electronics",
    order: 1,
    isActive: true,
  },
  {
    id: "2",
    title: "Fresh Food Packages",
    description: "Customizable meal packages delivered to your door",
    imageUrl: "/fresh-food-packages-banner-red-theme.jpg",
    linkUrl: "/category/food-packages",
    order: 2,
    isActive: true,
  },
  {
    id: "3",
    title: "Rent a Car Today",
    description: "Affordable rates for all occasions",
    imageUrl: "/luxury-car-rental-banner-red-and-black.jpg",
    linkUrl: "/category/car-rentals",
    order: 3,
    isActive: true,
  },
]

export const categories: Category[] = [
  {
    id: "1",
    name: "Electronics",
    slug: "electronics",
    description: "Latest gadgets and electronic devices",
    imageUrl: "/electronics-devices-smartphone-laptop.jpg",
    icon: "📱",
  },
  {
    id: "2",
    name: "Kids Kits",
    slug: "kids-kits",
    description: "Educational and fun kits for children",
    imageUrl: "/kids-educational-toys-and-kits.jpg",
    icon: "🎨",
  },
  {
    id: "3",
    name: "Car Rentals",
    slug: "car-rentals",
    description: "Rent vehicles for any occasion",
    imageUrl: "/car-rental-luxury-vehicles.jpg",
    icon: "🚗",
  },
  {
    id: "4",
    name: "Food Packages",
    slug: "food-packages",
    description: "Customizable meal and ingredient packages",
    imageUrl: "/fresh-food-package-ingredients.jpg",
    icon: "🍽️",
  },
]

export const products: Product[] = [
  // Electronics
  {
    id: "1",
    name: "Wireless Headphones Pro",
    slug: "wireless-headphones-pro",
    description: "Premium noise-canceling wireless headphones with 30-hour battery life",
    price: 299.99,
    categoryId: "1",
    imageUrl: "/premium-wireless-headphones-black.jpg",
    images: [],
    inStock: true,
    featured: true,
  },
  {
    id: "2",
    name: "Smart Watch Elite",
    slug: "smart-watch-elite",
    description: "Track your fitness and stay connected with style",
    price: 399.99,
    categoryId: "1",
    imageUrl: "/smart-watch-fitness-tracker.jpg",
    images: [],
    inStock: true,
    featured: true,
  },
  // Kids Kits
  {
    id: "3",
    name: "Science Lab Kit",
    slug: "science-lab-kit",
    description: "Complete science experiments kit for young scientists",
    price: 49.99,
    categoryId: "2",
    imageUrl: "/kids-science-experiment-kit.jpg",
    images: [],
    inStock: true,
    featured: true,
  },
  {
    id: "4",
    name: "Art & Craft Bundle",
    slug: "art-craft-bundle",
    description: "Everything needed for creative arts and crafts",
    price: 34.99,
    categoryId: "2",
    imageUrl: "/kids-art-craft-supplies-bundle.jpg",
    images: [],
    inStock: true,
    featured: false,
  },
]

export const carRentals: CarRental[] = [
  {
    id: "1",
    model: "Model S",
    brand: "Tesla",
    pricePerDay: 150,
    imageUrl: "/tesla-model-s-luxury-car.png",
    features: ["Electric", "Autopilot", "Premium Sound", "Leather Seats"],
    available: true,
  },
  {
    id: "2",
    model: "Camry",
    brand: "Toyota",
    pricePerDay: 60,
    imageUrl: "/toyota-camry-sedan.png",
    features: ["Fuel Efficient", "Bluetooth", "Backup Camera"],
    available: true,
  },
  {
    id: "3",
    model: "CR-V",
    brand: "Honda",
    pricePerDay: 80,
    imageUrl: "/honda-crv-suv.jpg",
    features: ["Spacious", "AWD", "Apple CarPlay", "Safety Features"],
    available: true,
  },
]

export const foodPackages: FoodPackage[] = [
  {
    id: "1",
    name: "BBQ Special Package",
    items: ["2kg Beef", "1kg Chicken", "BBQ Sauce", "Charcoal"],
    price: 89.99,
    imageUrl: "/bbq-meat-package.jpg",
    customizable: true,
  },
  {
    id: "2",
    name: "Fresh Vegetables Box",
    items: ["Tomatoes", "Onions", "Carrots", "Lettuce", "Peppers"],
    price: 29.99,
    imageUrl: "/fresh-vegetables-box.jpg",
    customizable: true,
  },
  {
    id: "3",
    name: "Breakfast Essentials",
    items: ["Eggs (12)", "Milk", "Bread", "Butter", "Orange Juice"],
    price: 24.99,
    imageUrl: "/breakfast-essentials-package.jpg",
    customizable: true,
  },
]

// Helper functions
export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id)
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug)
}

export function getProductsByCategory(categoryId: string): Product[] {
  return products.filter((p) => p.categoryId === categoryId)
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured)
}

export function getActiveBanners(): Banner[] {
  return banners.filter((b) => b.isActive).sort((a, b) => a.order - b.order)
}
