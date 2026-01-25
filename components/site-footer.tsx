"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Info, Users, Link2 } from "lucide-react"
import { getActiveSiteSettings, getCategoriesWithProducts, type SiteSettings, type Category } from "@/lib/api"

export function SiteFooter() {
  const [settings, setSettings] = useState<SiteSettings>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsData, categoriesData] = await Promise.all([
          getActiveSiteSettings(),
          getCategoriesWithProducts(),
        ])
        setSettings(settingsData || {})
        setCategories(categoriesData || [])
      } catch (error) {
        console.error("Failed to load footer data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const showAboutUs = settings.show_about_us !== "false"
  const showContactUs = settings.show_contact_us !== "false"
  const showConnectWithUs = settings.show_connect_with_us !== "false"

  const aboutUsText = settings.about_us || "Your one-stop shop for quality products with exceptional service."
  const contactEmail = settings.contact_email || ""
  const contactPhone = settings.contact_phone || ""
  const contactAddress = settings.contact_address || ""
  const facebookUrl = settings.facebook_url || ""
  const twitterUrl = settings.twitter_url || ""
  const instagramUrl = settings.instagram_url || ""

  return (
    <footer className="bg-black text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About Us - Only show if enabled */}
          {showAboutUs && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Info className="h-5 w-5 text-red-600" />
                Shopping Assistant
              </h3>
              <p className="text-sm text-gray-400 text-pretty">{aboutUsText}</p>
            </div>
          )}

          {/* Contact Us - Only show if enabled */}
          {showContactUs && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5 text-red-600" />
                Contact Us
              </h3>
              <ul className="space-y-2">
                {contactEmail && (
                  <li>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-sm text-gray-400 hover:text-red-600 transition-colors flex items-center gap-2"
                    >
                      <Mail className="h-4 w-4" />
                      {contactEmail}
                    </a>
                  </li>
                )}
                {contactPhone && (
                  <li className="text-sm text-gray-400 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {contactPhone}
                  </li>
                )}
                {contactAddress && (
                  <li className="text-sm text-gray-400 text-pretty flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{contactAddress}</span>
                  </li>
                )}
                {!contactEmail && !contactPhone && !contactAddress && (
                  <li className="text-sm text-gray-400">Contact information coming soon</li>
                )}
              </ul>
            </div>
          )}

          {/* Categories */}
          {categories.length > 0 && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Link2 className="h-5 w-5 text-red-600" />
                Categories
              </h3>
              <ul className="space-y-2">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/category/${category.id}`}
                      className="text-sm text-gray-400 hover:text-red-600 transition-colors"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Connect With Us - Only show if enabled */}
          {showConnectWithUs && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-red-600" />
                Connect With Us
              </h3>
              <div className="flex gap-4 mb-4">
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook className="h-5 w-5" />
                  </a>
                )}
                {twitterUrl && (
                  <a
                    href={twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    aria-label="Twitter"
                  >
                    <Twitter className="h-5 w-5" />
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="h-5 w-5" />
                  </a>
                )}
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    aria-label="Email"
                  >
                    <Mail className="h-5 w-5" />
                  </a>
                )}
                {!facebookUrl && !twitterUrl && !instagramUrl && !contactEmail && (
                  <p className="text-sm text-gray-400">Social links coming soon</p>
                )}
              </div>
              {contactEmail && (
                <p className="text-sm text-gray-400">{contactEmail}</p>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-400">© {new Date().getFullYear()} Shopping Assistant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
