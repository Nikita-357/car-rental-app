"use client"

import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"

export default function AdminHeader() {
  const router = useRouter()
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    router.push("/auth/login")
  }

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-neutral-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <button onClick={() => router.push("/admin")} className="flex items-center gap-2 hover:opacity-80">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <h1 className="text-2xl font-bold">DriveHub Admin</h1>
          </button>

          <div className="flex items-center gap-4">
            <Button onClick={() => router.push("/")} variant="outline">
              Back to App
            </Button>
            <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2 bg-transparent">
              <LogOut size={16} />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
