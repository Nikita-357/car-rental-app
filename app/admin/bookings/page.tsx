"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { useBookingStore } from "@/lib/store"
import AdminHeader from "@/components/admin-header"
import AdminNav from "@/components/admin-nav"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"

export default function BookingsAdminPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { bookings, fetchBookings } = useBookingStore()

  useEffect(() => {
    if (user) {
      fetchBookings(user.id)
    }
  }, [user, fetchBookings])

  if (!user) {
    router.push("/auth/login")
    return null
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "active":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />
      <div className="flex">
        <AdminNav />
        <div className="flex-1 p-8">
          <h2 className="text-3xl font-bold mb-8">Booking Management</h2>

          <div className="bg-background border border-neutral-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-neutral-light border-b border-neutral-border">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Booking ID</th>
                  <th className="px-6 py-4 text-left font-semibold">Vehicle</th>
                  <th className="px-6 py-4 text-left font-semibold">Dates</th>
                  <th className="px-6 py-4 text-left font-semibold">Duration</th>
                  <th className="px-6 py-4 text-left font-semibold">Total</th>
                  <th className="px-6 py-4 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  // In real DB, booking might have populated vehicle or just vehicleId
                  const vehicle = (booking as any).vehicle
                  const startDate = new Date(booking.startDate)
                  const endDate = new Date(booking.endDate)
                  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

                  return (
                    <tr
                      key={booking.id}
                      className="border-b border-neutral-border hover:bg-neutral-light transition-colors"
                    >
                      <td className="px-6 py-4 font-semibold text-xs">{booking.id.toUpperCase()}</td>
                      <td className="px-6 py-4">
                        {vehicle ? `${vehicle.make} ${vehicle.model}` : "Unknown Vehicle"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">{days} days</td>
                      <td className="px-6 py-4 font-bold text-primary">{formatCurrency(booking.totalPrice)}</td>
                      <td className="px-6 py-4">
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {bookings.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No bookings found</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
