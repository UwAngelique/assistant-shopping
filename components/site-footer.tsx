import Link from "next/link"
import { Facebook, Twitter, Instagram, Mail } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="bg-black text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="font-bold text-lg mb-4">Shopping Assistant</h3>
            <p className="text-sm text-gray-400 text-pretty">
              Your one-stop shop for electronics, kids kits, car rentals, and fresh food packages. Quality products with
              exceptional service.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-sm text-gray-400 hover:text-red-600 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-gray-400 hover:text-red-600 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/referral" className="text-sm text-gray-400 hover:text-red-600 transition-colors">
                  Referral Program
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-sm text-gray-400 hover:text-red-600 transition-colors">
                  Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-bold text-lg mb-4">Categories</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/category/electronics"
                  className="text-sm text-gray-400 hover:text-red-600 transition-colors"
                >
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/category/kids-kits" className="text-sm text-gray-400 hover:text-red-600 transition-colors">
                  Kids Kits
                </Link>
              </li>
              <li>
                <Link
                  href="/category/car-rentals"
                  className="text-sm text-gray-400 hover:text-red-600 transition-colors"
                >
                  Car Rentals
                </Link>
              </li>
              <li>
                <Link
                  href="/category/food-packages"
                  className="text-sm text-gray-400 hover:text-red-600 transition-colors"
                >
                  Food Packages
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="font-bold text-lg mb-4">Connect With Us</h3>
            <div className="flex gap-4 mb-4">
              <a href="#" className="text-gray-400 hover:text-red-600 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-red-600 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-red-600 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="mailto:support@shoppingassistant.com"
                className="text-gray-400 hover:text-red-600 transition-colors"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
            <p className="text-sm text-gray-400">support@shoppingassistant.com</p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-400">© {new Date().getFullYear()} Shopping Assistant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
