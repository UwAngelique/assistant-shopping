import Link from "next/link"
import { Card } from "@/components/ui/card"
import type { Category } from "@/lib/db"

interface CategoryCardProps {
  category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link href={`/category/${category.slug}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
        <div className="relative h-48 overflow-hidden">
          <img
            src={category.imageUrl || "/placeholder.svg"}
            alt={category.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-2xl font-bold text-white mb-1">{category.name}</h3>
            <p className="text-sm text-white/90 text-pretty">{category.description}</p>
          </div>
        </div>
      </Card>
    </Link>
  )
}
