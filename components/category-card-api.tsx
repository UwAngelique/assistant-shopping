import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Tag, ArrowRight } from "lucide-react"
import type { Category } from "@/lib/api"

interface CategoryCardProps {
  category: Category
}

export function CategoryCardAPI({ category }: CategoryCardProps) {
  return (
    <Link href={`/category/${category.id}`}>
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-2 hover:border-red-600 cursor-pointer h-full">
        <div className="relative h-56 overflow-hidden">
          {/* Category Image */}
          {category.imageUrl ? (
            <>
              <img
                src={category.imageUrl}
                alt={category.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                onError={(e) => {
                  // Fallback to gradient if image fails to load
                  (e.target as HTMLImageElement).style.display = 'none'
                  const parent = (e.target as HTMLImageElement).parentElement
                  if (parent) {
                    const gradient = parent.querySelector('.gradient-fallback')
                    if (gradient) {
                      (gradient as HTMLElement).style.display = 'block'
                    }
                  }
                }}
              />
              {/* Gradient Overlay for better text readability */}
              <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-transparent group-hover:from-black/70 group-hover:via-black/50 transition-all duration-300" />
            </>
          ) : (
            /* Gradient Background Fallback */
            <div className="gradient-fallback absolute inset-0 bg-gradient-to-br from-red-600 via-red-700 to-black group-hover:from-red-500 group-hover:via-red-600 group-hover:to-red-900 transition-all duration-300" />
          )}
          
          {/* Pattern Overlay */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)'
            }} />
          </div>
          
          {/* Content */}
          <div className="relative h-full flex flex-col justify-between p-6 z-10">
            <div className="flex items-start justify-between">
              <div className="p-3 bg-white/20 backdrop-blur-sm rounded-lg group-hover:bg-white/30 transition-all duration-300">
                <Tag className="h-8 w-8 text-white" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg group-hover:translate-x-1 transition-transform duration-300">
                {category.name}
              </h3>
              <div className="flex items-center text-white/90 text-sm font-medium group-hover:text-white transition-colors drop-shadow-md">
                <span>Explore products</span>
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </div>
        </div>
        <CardContent className="p-0 bg-gray-50 group-hover:bg-white transition-colors">
          <div className="p-4 text-center">
            <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              View all products in this category
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

