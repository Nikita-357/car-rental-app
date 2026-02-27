"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { useBookingStore } from "@/lib/store"
import AdminHeader from "@/components/admin-header"
import AdminNav from "@/components/admin-nav"
import { BarChart3, Car, Calendar, Users } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

export default function AdminDashboard() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { bookings, vehicles, fetchVehicles, fetchBookings } = useBookingStore()

  useEffect(() => {
    if (user) {
      fetchVehicles()
      fetchBookings(user.id)
    }
  }, [user, fetchVehicles, fetchBookings])

  if (!user) {
    router.push("/auth/login")
    return null
  }

  const totalVehicles = vehicles.length
  const activeBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "active").length
  const totalRevenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((sum, b) => sum + b.totalPrice, 0)
  const averageBookingValue = bookings.length > 0 ? Math.round(totalRevenue / bookings.length) : 0

  const stats = [
    { label: "Total Vehicles", value: totalVehicles, icon: Car, color: "bg-blue-100" },
    { label: "Active Bookings", value: activeBookings, icon: Calendar, color: "bg-green-100" },
    { label: "Total Revenue", value: formatCurrency(totalRevenue), icon: BarChart3, color: "bg-purple-100" },
    { label: "Avg Booking Value", value: formatCurrency(averageBookingValue), icon: Users, color: "bg-orange-100" },
  ]

  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />
      <div className="flex">
        <AdminNav />
        <div className="flex-1 p-8">
          <h2 className="text-3xl font-bold mb-8">Dashboard Overview</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div key={index} className="bg-background border border-neutral-border rounded-lg p-6">
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mb-4`}>
                    <Icon size={24} className="text-foreground" />
                  </div>
                  <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
              )
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-background border border-neutral-border rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Recent Bookings</h3>
              <div className="space-y-4">
                {bookings.slice(-5).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between py-3 border-b border-neutral-border last:border-0"
                  >
                    <div>
                      <p className="font-semibold">{booking.id.slice(-8).toUpperCase()}</p>
                      <p className="text-sm text-gray-500">{new Date(booking.startDate).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{formatCurrency(booking.totalPrice)}</p>
                      <p className="text-sm text-gray-500 capitalize">{booking.status}</p>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && <p className="text-gray-500 text-sm">No recent bookings</p>}
              </div>
            </div>

            <div className="bg-background border border-neutral-border rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Fleet Status</h3>
              <div className="space-y-4">
                {vehicles.map((vehicle) => {
                  const vehicleBookings = bookings.filter((b) => b.vehicleId === vehicle.id)
                  const active = vehicleBookings.filter((b) => b.status === "active").length > 0
                  return (
                    <div
                      key={vehicle.id}
                      className="flex items-center justify-between py-3 border-b border-neutral-border last:border-0"
                    >
                      <div>
                        <p className="font-semibold">
                          {vehicle.make} {vehicle.model}
                        </p>
                        <p className="text-sm text-gray-500">{vehicle.plate}</p>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${active ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"
                          }`}
                      >
                        {active ? "In Use" : "Available"}
                      </div>
                    </div>
                  )
                })}
                {vehicles.length === 0 && <p className="text-gray-500 text-sm">No vehicles in fleet</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
