import { useBookingStore } from "./store"

export function isVehicleAvailable(vehicleId: string, startDate: Date, endDate: Date): boolean {
  const { bookings } = useBookingStore.getState()

  const conflictingBooking = bookings.find((booking) => {
    if (booking.vehicleId !== vehicleId) return false
    if (booking.status === "cancelled") return false

    // Check if date ranges overlap: (start < existingEnd) AND (end > existingStart)
    return startDate < booking.endDate && endDate > booking.startDate
  })

  return !conflictingBooking
}
