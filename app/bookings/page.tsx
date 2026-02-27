"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useBookingStore } from "@/lib/store"
import Header from "@/components/header"
import { formatCurrency } from "@/lib/utils"
import { Calendar, Clock, CreditCard, ChevronLeft, FileText, Star } from "lucide-react"
import { generateInvoice } from "@/lib/invoice-generator"
import ReviewModal from "@/components/review-modal"
import { useState } from "react"

export default function BookingsPage() {
  const router = useRouter()
  const { user, isHydrated } = useAuthStore()
  const { bookings, fetchBookings, cancelBooking, returnVehicle, isLoading } = useBookingStore()
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<any>(null)

  useEffect(() => {
    if (isHydrated && user?.id) {
      fetchBookings(user.id)
    }
  }, [user, isHydrated, fetchBookings])

  const handleReturn = async (bookingId: string) => {
    if (confirm("Are you sure you want to return this vehicle now?")) {
      try {
        await returnVehicle(bookingId)
        alert("Vehicle returned successfully!")
      } catch (err: any) {
        alert(err.message || "Failed to return vehicle")
      }
    }
  }

  // Redirect to login if not authenticated AND hydration is done
  if (isHydrated && !user && !isLoading) {
    router.push("/auth/login")
    return null
  }

  // Show loading while hydrating
  if (!isHydrated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        <p className="text-neutral-500 font-medium">Verifying session...</p>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "confirmed":
        return "bg-emerald-100 text-emerald-800 border-emerald-200"
      case "active":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "completed":
        return "bg-slate-100 text-slate-800 border-slate-200"
      case "cancelled":
        return "bg-rose-100 text-rose-800 border-rose-200"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const formatDate = (date: any) => {
    const d = new Date(date)
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <main className="min-h-screen bg-neutral-50">
      <Header />
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-neutral-900 tracking-tight">My Bookings</h1>
            <p className="text-neutral-500 mt-2 text-lg">Manage your reservations and upcoming trips.</p>
          </div>
          <Button
            onClick={() => router.push("/")}
            variant="ghost"
            className="flex items-center gap-2 text-neutral-600 hover:text-primary transition-colors self-start"
          >
            <ChevronLeft size={20} />
            Back to Search
          </Button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <p className="text-neutral-500 font-medium">Fetching your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-neutral-200 rounded-2xl p-16 text-center shadow-sm">
            <div className="bg-primary/5 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="text-primary w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mb-2">No bookings yet</h3>
            <p className="text-neutral-500 mb-8 max-w-xs mx-auto">
              Start your journey today by exploring our premium fleet in Delhi NCR.
            </p>
            <Button onClick={() => router.push("/")} className="bg-primary hover:bg-primary-dark text-white px-8 py-6 rounded-xl text-lg shadow-lg hover:shadow-primary/20 transition-all font-bold">
              Explore Vehicles
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {bookings.map((booking) => {
              const vehicle = (booking as any).vehicle
              return (
                <div key={booking.id} className="bg-white border border-neutral-200 rounded-2xl p-6 md:p-8 hover:shadow-xl hover:border-primary/20 transition-all duration-300 group">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline" className={`${getStatusColor(booking.status)} font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider border-2`}>
                          {booking.status}
                        </Badge>
                        <span className="text-xs text-neutral-400 font-mono">#{booking.id.slice(-8).toUpperCase()}</span>
                      </div>
                      <h3 className="text-2xl font-bold text-neutral-900 mb-1 group-hover:text-primary transition-colors">
                        {vehicle?.year || ''} {vehicle?.make || 'Vehicle'} {vehicle?.model || 'Data Missing'}
                      </h3>
                      <div className="flex flex-wrap gap-4 mt-2">
                        <p className="text-neutral-500 text-xs font-medium bg-neutral-50 px-2 py-1 rounded border">Registration: <span className="font-mono text-primary">{vehicle?.plate || 'PENDING'}</span></p>
                        {booking.insuranceType && booking.insuranceType !== 'none' && (
                          <p className="text-emerald-700 text-xs font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-100">Insurance: <span className="uppercase">{booking.insuranceType}</span></p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="bg-neutral-50 rounded-xl p-4 md:text-right flex md:flex-col justify-between items-center md:items-end gap-2 shrink-0 border border-neutral-100">
                        <p className="text-neutral-400 text-xs font-bold uppercase tracking-tight">Total Paid</p>
                        <p className="text-2xl font-black text-neutral-900">{formatCurrency(booking.totalPrice)}</p>
                      </div>
                      {booking.latePenalty && booking.latePenalty > 0 && (
                        <div className="bg-rose-50 rounded-xl p-3 md:text-right border border-rose-100 animate-pulse text-rose-700">
                          <p className="text-[10px] font-bold uppercase tracking-tight opacity-70">Late Penalty</p>
                          <p className="text-lg font-black">{formatCurrency(booking.latePenalty)}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 my-8 py-8 border-y border-neutral-100">
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-lg"><Calendar className="text-primary w-5 h-5" /></div>
                      <div>
                        <p className="text-xs text-neutral-400 font-bold uppercase">Pickup & Return</p>
                        <p className="font-bold text-neutral-800 mt-0.5 text-sm">{formatDate(booking.startDate)} — {formatDate(booking.endDate)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-accent/10 p-3 rounded-lg"><Clock className="text-accent w-5 h-5" /></div>
                      <div>
                        <p className="text-xs text-neutral-400 font-bold uppercase">Duration</p>
                        <p className="font-bold text-neutral-800 mt-0.5 text-sm">
                          {Math.ceil((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-amber-100/50 p-3 rounded-lg"><CreditCard className="text-amber-600 w-5 h-5" /></div>
                      <div>
                        <p className="text-xs text-neutral-400 font-bold uppercase">Security Deposit</p>
                        <p className="font-bold text-neutral-800 mt-0.5 text-sm">
                          {formatCurrency(booking.securityDeposit || 0)} <span className="text-[10px] text-neutral-400">({booking.securityDepositStatus})</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-neutral-100 p-3 rounded-lg"><FileText className="text-neutral-600 w-5 h-5" /></div>
                      <div>
                        <p className="text-xs text-neutral-400 font-bold uppercase">Status Info</p>
                        <p className="font-bold text-neutral-800 mt-0.5 text-sm capitalize">{booking.status === 'cancelled' ? 'Refunded' : 'Paid'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-4 mt-2">
                    {booking.status === "confirmed" && (
                      <Button
                        onClick={() => cancelBooking(booking.id)}
                        variant="ghost"
                        className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-bold px-6 py-2 rounded-xl border-rose-100 border transition-all h-auto py-3"
                      >
                        Cancel
                      </Button>
                    )}

                    {(booking.status === "confirmed" || booking.status === "active") && (
                      <Button
                        onClick={() => handleReturn(booking.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-emerald-100 transition-all h-auto"
                      >
                        Return Car
                      </Button>
                    )}

                    <Button
                      onClick={async () => await generateInvoice(booking)}
                      variant="outline"
                      className="flex items-center gap-2 text-primary border-primary hover:bg-primary/5 font-bold px-6 py-3 rounded-xl transition-all h-auto"
                    >
                      <FileText size={18} />
                      Invoice
                    </Button>
                    {booking.status === "completed" && !booking.rating && (
                      <Button
                        onClick={() => setSelectedBookingForReview(booking)}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-amber-100 transition-all h-auto flex items-center gap-2"
                      >
                        <Star size={18} className="fill-white" />
                        Rate Trip
                      </Button>
                    )}

                    {booking.rating && (
                      <div className="flex items-center gap-1 px-4 py-2 bg-amber-50 rounded-lg border border-amber-100 h-auto">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                        <span className="text-sm font-black text-amber-700">{booking.rating}/5</span>
                      </div>
                    )}

                    <Button
                      onClick={() => router.push(`/`)}
                      className="bg-neutral-900 hover:bg-black text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:shadow-black/10 transition-all"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {selectedBookingForReview && (
          <ReviewModal
            bookingId={selectedBookingForReview.id}
            vehicleName={`${selectedBookingForReview.vehicle?.make} ${selectedBookingForReview.vehicle?.model}`}
            onClose={() => setSelectedBookingForReview(null)}
            onSuccess={() => {
              if (user?.id) fetchBookings(user.id)
            }}
          />
        )}
      </section>
    </main>
  )
}
