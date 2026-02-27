"use client"

import { useMemo, useEffect } from "react"
import VehicleCard from "./vehicle-card"
import { useBookingStore } from "@/lib/store"
import { isVehicleAvailable } from "@/lib/availability"

interface VehicleGridProps {
  filters: {
    startDate: string
    endDate: string
    location: string
  }
  onVehicleSelect: (id: string) => void
}

export default function VehicleGrid({ filters, onVehicleSelect }: VehicleGridProps) {
  const { vehicles, isLoading } = useBookingStore()

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const locationMatch = filters.location === "all" || vehicle.location === filters.location
      const availabilityMatch =
        !filters.startDate || !filters.endDate
          ? true
          : isVehicleAvailable(vehicle.id, new Date(filters.startDate), new Date(filters.endDate))
      return locationMatch && availabilityMatch
    })
  }, [vehicles, filters])

  if (isLoading && vehicles.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="text-2xl font-bold mb-8">
        Available Vehicles
        {filteredVehicles.length > 0 && <span className="text-primary ml-2">({filteredVehicles.length})</span>}
      </h2>
      {filteredVehicles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} onSelect={onVehicleSelect} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-lg text-gray-500">No vehicles available for the selected dates and location.</p>
        </div>
      )}
    </section>
  )
}
