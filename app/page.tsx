"use client"

import { useState } from "react"
import { useAuthStore } from "@/lib/auth-store"
import { useRouter } from "next/navigation"
import Header from "@/components/header"
import SearchSection from "@/components/search-section"
import VehicleGrid from "@/components/vehicle-grid"
import BookingModal from "@/components/booking-modal"
import VehicleMap from "@/components/vehicle-map"
import { useBookingStore } from "@/lib/store"
import { ArrowRight, Star, Shield, Zap } from "lucide-react"
import { Vehicle } from "@/lib/types"
import { useEffect } from "react"

export default function Home() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [searchFilters, setSearchFilters] = useState({
    startDate: "",
    endDate: "",
    location: "all",
  })

  const { selectedVehicleId, setSelectedVehicleId, vehicles, fetchVehicles } = useBookingStore()

  useEffect(() => {
    fetchVehicles()
  }, [fetchVehicles])

  // Filter vehicles for map
  const filteredVehicles = vehicles.filter((v: Vehicle) =>
    searchFilters.location === "all" || v.location === searchFilters.location
  )

  if (!user) {
    return (
      <main className="min-h-screen bg-background">
        <Header />

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/95 to-accent/95 py-32">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full -ml-48 -mb-48"></div>
          </div>
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">Drive Your Dream</h1>
                <p className="text-xl text-white/90 mb-8 max-w-lg">
                  Premium car rentals made simple. Book instantly, drive with confidence, and explore the world on your
                  terms.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => router.push("/auth/login")}
                    className="px-8 py-4 bg-white text-primary font-bold rounded-lg hover:shadow-2xl transition-all hover:scale-105 flex items-center gap-2"
                  >
                    Get Started
                    <ArrowRight size={20} />
                  </button>
                  <button
                    onClick={() => router.push("/auth/signup")}
                    className="px-8 py-4 border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition-all"
                  >
                    Learn More
                  </button>
                </div>
              </div>
              <div className="hidden md:block">
                <div className="bg-white/10 backdrop-blur rounded-2xl p-8 border border-white/20">
                  <svg className="w-full h-64 text-white/40" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm11 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM5 11l1.5-4.5h11L19 11H5z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 px-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-16">Why Choose DriveHub?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 rounded-2xl bg-primary/10 border border-primary/20 hover:shadow-lg transition-all">
                <Zap className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-3">Instant Booking</h3>
                <p className="text-muted-foreground">
                  Book your car in seconds with our simple, intuitive booking process
                </p>
              </div>
              <div className="p-8 rounded-2xl bg-accent/10 border border-accent/20 hover:shadow-lg transition-all">
                <Shield className="w-12 h-12 text-accent mb-4" />
                <h3 className="text-xl font-bold mb-3">Premium Fleet</h3>
                <p className="text-muted-foreground">Drive luxury vehicles maintained to the highest standards</p>
              </div>
              <div className="p-8 rounded-2xl bg-primary/10 border border-primary/20 hover:shadow-lg transition-all">
                <Star className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-3">Best Rates</h3>
                <p className="text-muted-foreground">Competitive pricing with transparent, upfront costs</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-6 bg-neutral-light">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">Ready to Start Your Journey?</h2>
            <p className="text-lg text-muted-foreground mb-10">
              Join thousands of satisfied customers and experience premium car rentals today.
            </p>
            <button
              onClick={() => router.push("/auth/signup")}
              className="px-10 py-4 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-lg hover:opacity-90 transition-all shadow-lg"
            >
              Create Your Account
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <SearchSection onFiltersChange={setSearchFilters} />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black italic tracking-tighter text-foreground uppercase">Interactive Explorer</h2>
            <p className="text-muted-foreground text-sm font-bold">Discover premium vehicles in your preferred pickup zones</p>
          </div>
        </div>
        <VehicleMap vehicles={filteredVehicles} onVehicleSelect={setSelectedVehicleId} />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-black italic tracking-tighter text-foreground uppercase">Available Fleet</h2>
        </div>
        <VehicleGrid filters={searchFilters} onVehicleSelect={setSelectedVehicleId} />
      </div>
      {selectedVehicleId && <BookingModal vehicleId={selectedVehicleId} />}
    </main>
  )
}
