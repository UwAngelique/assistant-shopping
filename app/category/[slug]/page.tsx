import { getCategoryBySlug, getProductsByCategory, carRentals, foodPackages } from "@/lib/db"
import { ProductCard } from "@/components/product-card"
import { CarRentalCard } from "@/components/car-rental-card"
import { FoodPackageCard } from "@/components/food-package-card"
import { notFound } from "next/navigation"

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = getCategoryBySlug(slug)

  if (!category) {
    notFound()
  }

  // Get appropriate items based on category
  const products = getProductsByCategory(category.id)
  const isCarRentals = category.slug === "car-rentals"
  const isFoodPackages = category.slug === "food-packages"

  return (
    <div className="min-h-screen">
      {/* Category Hero */}
      <div className="relative h-64 bg-gradient-to-r from-black to-red-900">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${category.imageUrl})` }}
        />
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{category.name}</h1>
            <p className="text-lg text-gray-200 max-w-2xl text-pretty">{category.description}</p>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">
            {isCarRentals ? "Available Vehicles" : isFoodPackages ? "Food Packages" : "Products"}
          </h2>
          <div className="text-muted-foreground">
            {isCarRentals
              ? `${carRentals.length} vehicles`
              : isFoodPackages
                ? `${foodPackages.length} packages`
                : `${products.length} products`}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isCarRentals
            ? carRentals.map((car) => <CarRentalCard key={car.id} car={car} />)
            : isFoodPackages
              ? foodPackages.map((pkg) => <FoodPackageCard key={pkg.id} package={pkg} />)
              : products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>

        {products.length === 0 && !isCarRentals && !isFoodPackages && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No products available in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
