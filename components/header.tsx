"use client"

import { useRouter } from "next/navigation"
import { useBookingStore } from "@/lib/store"
import { useAuthStore } from "@/lib/auth-store"
import { Button } from "@/components/ui/button"
import { Moon, Sun, LogOut, User, Calendar } from "lucide-react"
import { useTheme } from "@/lib/theme-context"

export default function Header() {
  const router = useRouter()
  const { theme, toggleTheme } = useTheme()
  const { bookings } = useBookingStore()
  const { user, logout, isHydrated } = useAuthStore()
  const activeBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "active")

  const handleLogout = () => {
    logout()
    router.push("/auth/login")
  }

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">🚗</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">DriveHub</h1>
              <p className="text-xs text-muted-foreground">Premium Car Rentals</p>
            </div>
          </button>

          <div className="flex items-center gap-4">
            <Button
              onClick={toggleTheme}
              variant="ghost"
              size="icon"
              className="rounded-full w-10 h-10 hover:bg-secondary border border-border"
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === "light" ? <Moon size={20} className="text-slate-600" /> : <Sun size={20} className="text-amber-400" />}
            </Button>

            {isHydrated && (
              <>
                {activeBookings.length > 0 && (
                  <button
                    onClick={() => router.push("/bookings")}
                    className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-muted transition-colors border border-border"
                  >
                    <Calendar size={18} className="text-primary" />
                    <span className="font-semibold text-sm">{activeBookings.length} active</span>
                  </button>
                )}

                {user && (
                  <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary border border-border">
                    <User size={18} className="text-primary" />
                    <span className="text-sm font-semibold">{user.name}</span>
                  </div>
                )}

                {!user && (
                  <>
                    <Button
                      onClick={() => router.push("/auth/login")}
                      variant="outline"
                      className="text-foreground border-border hover:bg-secondary"
                    >
                      Sign In
                    </Button>
                    <Button
                      onClick={() => router.push("/auth/signup")}
                      className="bg-primary hover:bg-primary-dark text-white font-semibold shadow-sm"
                    >
                      Sign Up
                    </Button>
                  </>
                )}

                {user && (
                  <>
                    {user.role === "admin" && (
                      <Button
                        onClick={() => router.push("/admin/dashboard")}
                        variant="outline"
                        className="text-primary border-primary hover:bg-primary/5 font-bold"
                      >
                        Dashboard
                      </Button>
                    )}
                    <Button
                      onClick={() => router.push("/bookings")}
                      variant="outline"
                      className="text-foreground border-border hover:bg-secondary font-medium"
                    >
                      My Bookings
                    </Button>
                    <Button
                      onClick={handleLogout}
                      variant="outline"
                      className="flex items-center gap-2 text-foreground border-border hover:bg-red-50 hover:text-red-600 bg-transparent"
                    >
                      <LogOut size={16} />
                      Logout
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
