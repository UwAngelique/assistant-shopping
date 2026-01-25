"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Banner } from "@/lib/api"

interface HeroSlideshowProps {
  banners: Banner[]
}

export function HeroSlideshow({ banners }: HeroSlideshowProps) {
  const [currentSlide, setCurrentSlide] = useState(0)

  // Filter out banners without images
  const validBanners = banners.filter((banner) => banner.imageUrl && banner.imageUrl.trim() !== "")

  useEffect(() => {
    // Reset to first slide when banners change or ensure currentSlide is within bounds
    if (validBanners.length > 0) {
      setCurrentSlide((prev) => Math.min(prev, validBanners.length - 1))
    } else {
      setCurrentSlide(0)
    }
  }, [validBanners.length])

  useEffect(() => {
    if (validBanners.length === 0) return

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % validBanners.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [validBanners.length])

  const nextSlide = () => {
    if (validBanners.length === 0) return
    setCurrentSlide((prev) => (prev + 1) % validBanners.length)
  }

  const prevSlide = () => {
    if (validBanners.length === 0) return
    setCurrentSlide((prev) => (prev - 1 + validBanners.length) % validBanners.length)
  }

  if (validBanners.length === 0) return null

  return (
    <div className="relative w-full h-[500px] md:h-[600px] overflow-hidden bg-black">
      {validBanners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        >
          {banner.linkUrl ? (
            <Link href={banner.linkUrl} className="block h-full w-full">
              <div className="relative h-full w-full cursor-pointer">
                <img
                  src={banner.imageUrl || "/placeholder.svg"}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg"
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent">
                  <div className="container mx-auto h-full flex items-center px-4">
                    <div className="max-w-2xl text-white">
                      <h2 className="text-4xl md:text-6xl font-bold mb-4 text-balance drop-shadow-lg">{banner.title}</h2>
                      {banner.description && (
                        <p className="text-lg md:text-xl mb-6 text-pretty drop-shadow-md">{banner.description}</p>
                      )}
                      <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white shadow-lg">
                        Shop Now
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ) : (
            <div className="relative h-full w-full">
              <img
                src={banner.imageUrl || "/placeholder.svg"}
                alt={banner.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.svg"
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent">
                <div className="container mx-auto h-full flex items-center px-4">
                  <div className="max-w-2xl text-white">
                    <h2 className="text-4xl md:text-6xl font-bold mb-4 text-balance drop-shadow-lg">{banner.title}</h2>
                    {banner.description && (
                      <p className="text-lg md:text-xl mb-6 text-pretty drop-shadow-md">{banner.description}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Navigation Buttons - Only show if more than one banner */}
      {validBanners.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm p-2 rounded-full transition-colors z-10"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm p-2 rounded-full transition-colors z-10"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          {/* Indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {validBanners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentSlide ? "bg-red-600 w-8" : "bg-white/50 hover:bg-white/70"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
