"use client"

import { usePathname, useRouter } from "next/navigation"
import { BarChart3, Car, Calendar, Users } from "lucide-react"

export default function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: BarChart3 },
    { href: "/admin/vehicles", label: "Vehicles", icon: Car },
    { href: "/admin/bookings", label: "Bookings", icon: Calendar },
    { href: "/admin/users", label: "Users", icon: Users },
  ]

  return (
    <nav className="w-64 bg-neutral-light border-r border-neutral-border min-h-screen">
      <div className="p-6 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                isActive ? "bg-primary text-white" : "text-foreground hover:bg-background"
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
