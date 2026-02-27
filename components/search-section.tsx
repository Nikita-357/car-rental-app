"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { MapPin, Calendar, Search } from "lucide-react"

interface SearchSectionProps {
  onFiltersChange: (filters: {
    startDate: string
    endDate: string
    location: string
  }) => void
}

const DELHI_LOCATIONS = [
  { value: "new-delhi", label: "New Delhi" },
  { value: "south-delhi", label: "South Delhi" },
  { value: "east-delhi", label: "East Delhi" },
  { value: "west-delhi", label: "West Delhi" },
  { value: "north-delhi", label: "North Delhi" },
  { value: "noida", label: "Noida" },
  { value: "gurgaon", label: "Gurgaon" },
]

export default function SearchSection({ onFiltersChange }: SearchSectionProps) {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [location, setLocation] = useState("new-delhi")

  const handleSearch = () => {
    if (startDate && endDate) {
      onFiltersChange({ startDate, endDate, location })
    } else {
      alert("Please select pickup and return dates")
    }
  }

  return (
    <section className="relative bg-background py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-12">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-4 leading-tight">Find Your Perfect Ride</h2>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Premium car rental services in Delhi NCR. Reliability at every turn.
          </p>
        </div>

        <div className="bg-card rounded-xl shadow-sm border border-border p-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                <Calendar size={16} className="text-primary" />
                Pickup Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                <Calendar size={16} className="text-primary" />
                Return Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                <MapPin size={16} className="text-accent" />
                Location
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                {DELHI_LOCATIONS.map((loc) => (
                  <option key={loc.value} value={loc.value}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleSearch}
                className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Search size={18} />
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
