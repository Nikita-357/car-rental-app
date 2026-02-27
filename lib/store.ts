import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Booking, Vehicle } from "./types"

interface BookingStore {
  vehicles: Vehicle[]
  selectedVehicleId: string | null
  bookings: Booking[]
  isLoading: boolean
  fetchVehicles: () => Promise<void>
  fetchBookings: (userId: string) => Promise<void>
  setSelectedVehicleId: (id: string | null) => void
  addBooking: (booking: {
    userId: string
    vehicleId: string
    startDate: Date
    endDate: Date
    totalPrice: number
  }) => Promise<void>
  cancelBooking: (bookingId: string) => Promise<void>
  updateBookingStatus: (bookingId: string, status: Booking["status"]) => Promise<void>
  returnVehicle: (bookingId: string) => Promise<void>
}

export const useBookingStore = create<BookingStore>()(
  persist(
    (set, get) => ({
      vehicles: [],
      selectedVehicleId: null,
      bookings: [],
      isLoading: false,

      fetchVehicles: async () => {
        set({ isLoading: true })
        try {
          const res = await fetch(`/api/vehicles?t=${Date.now()}`)
          const data = await res.json()
          const formattedVehicles = Array.isArray(data)
            ? data.map((v: any) => ({ ...v, id: v.id || v._id?.toString() }))
            : []
          set({ vehicles: formattedVehicles, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          console.error("Failed to fetch vehicles:", error)
        }
      },

      fetchBookings: async (userId: string) => {
        set({ isLoading: true })
        try {
          const res = await fetch(`/api/bookings?userId=${userId}`)
          const data = await res.json()
          const formattedBookings = Array.isArray(data)
            ? data.map((b: any) => ({ ...b, id: b.id || b._id?.toString() }))
            : []
          set({ bookings: formattedBookings, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          console.error("Failed to fetch bookings:", error)
        }
      },

      setSelectedVehicleId: (id) => set({ selectedVehicleId: id }),

      addBooking: async (bookingData) => {
        set({ isLoading: true })
        console.log("Sending booking data to API:", bookingData)
        try {
          const res = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bookingData),
          })

          if (!res.ok) {
            const errorData = await res.json()
            console.error("Booking API error response:", errorData)
            throw new Error(errorData.message || "Failed to create booking")
          }

          const newBooking = await res.json()
          console.log("Booking created in store:", newBooking.id)
          const formattedBooking = { ...newBooking, id: newBooking.id || newBooking._id?.toString() }
          set((state) => ({
            bookings: [...state.bookings, formattedBooking],
            isLoading: false,
          }))
          return formattedBooking
        } catch (error) {
          set({ isLoading: false })
          console.error("addBooking failed:", error)
          throw error
        }
      },

      cancelBooking: async (bookingId) => {
        set({ isLoading: true })
        try {
          const res = await fetch("/api/bookings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId, status: "cancelled" }),
          })

          if (!res.ok) throw new Error("Failed to cancel booking")

          set((state) => ({
            bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" as const } : b)),
            isLoading: false,
          }))
        } catch (error) {
          set({ isLoading: false })
          console.error("Failed to cancel booking:", error)
        }
      },

      updateBookingStatus: async (bookingId, status) => {
        set({ isLoading: true })
        try {
          const res = await fetch("/api/bookings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId, status }),
          })

          if (!res.ok) throw new Error("Failed to update status")

          set((state) => ({
            bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
            isLoading: false,
          }))
        } catch (error) {
          set({ isLoading: false })
          console.error("Failed to update status:", error)
        }
      },

      returnVehicle: async (bookingId) => {
        set({ isLoading: true })
        try {
          const res = await fetch("/api/bookings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId, action: "return" }),
          })

          if (!res.ok) throw new Error("Failed to return vehicle")

          const updatedBooking = await res.json()
          const formattedBooking = { ...updatedBooking, id: updatedBooking.id || updatedBooking._id?.toString() }

          set((state) => ({
            bookings: state.bookings.map((b) => (b.id === bookingId ? formattedBooking : b)),
            isLoading: false,
          }))
        } catch (error) {
          set({ isLoading: false })
          console.error("Failed to return vehicle:", error)
          throw error
        }
      },
    }),
    {
      name: "drivehub-store-v3",
      partialize: (state) => ({
        bookings: state.bookings,
        selectedVehicleId: state.selectedVehicleId,
      }),
    },
  ),
)
