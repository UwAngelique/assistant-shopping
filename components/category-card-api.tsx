import Link from "next/link"
import { Card } from "@/components/ui/card"
import type { Category } from "@/lib/api"

interface CategoryCardProps {
  category: Category
}

export function CategoryCardAPI({ category }: CategoryCardProps) {
  return (
    <Link href={`/category/${category.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-red-600 to-black">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-2xl font-bold text-white mb-1">{category.name}</h3>
          </div>
        </div>
      </Card>
    </Link>
  )
}

