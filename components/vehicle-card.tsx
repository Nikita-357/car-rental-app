"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Vehicle } from "@/lib/types"
import { MapPin, Gauge, Users, Zap } from "lucide-react"
import Image from "next/image"
import { formatCurrency } from "@/lib/utils"

interface VehicleCardProps {
  vehicle: Vehicle
  onSelect: (id: string) => void
}

export default function VehicleCard({ vehicle, onSelect }: VehicleCardProps) {
  return (
    <div className="group bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all duration-300">
      <div className="relative h-56 bg-secondary overflow-hidden flex items-center justify-center">
        <img
          src={vehicle.image || "https://placehold.co/800x600/111827/FFFFFF.png?text=Car+Image"}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            // Create a more informative fallback SVG
            const label = encodeURIComponent(`${vehicle.make} ${vehicle.model}`);
            // Actually, let's just use a text-based SVG directly for simplicity and reliability
            const directSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="100%" height="100%" fill="%231a1a1a"/><text x="50%" y="50%" fill="white" font-family="sans-serif" font-size="24" font-weight="bold" text-anchor="middle">${vehicle.make} ${vehicle.model}</text><text x="50%" y="58%" fill="gray" font-family="sans-serif" font-size="16" text-anchor="middle">OFFLINE PREVIEW</text></svg>`;
            if (target.src !== directSvg) {
              target.src = directSvg;
            }
          }}
        />
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Registration No: <span className="font-mono text-primary">{vehicle.plate}</span>
            </p>
          </div>
          <Badge className="bg-primary text-white shadow-sm text-base px-3 py-1">
            {formatCurrency(vehicle.dailyRate)}
            <span className="text-xs font-normal">/day</span>
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-accent" />
            <div>
              <p className="text-xs text-muted-foreground">Type</p>
              <p className="font-semibold text-sm text-foreground">{vehicle.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Gauge size={16} className="text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Total KMs</p>
              <p className="font-semibold text-sm text-foreground">{(vehicle.mileage / 1000).toFixed(0)}k km</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-accent" />
            <div>
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="font-semibold text-sm text-foreground capitalize">{vehicle.location.replace("-", " ")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Users size={16} className="text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Capacity</p>
              <p className="font-semibold text-sm text-foreground">5 Seats</p>
            </div>
          </div>
        </div>

        <Button
          onClick={() => onSelect(vehicle.id)}
          className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-lg shadow-sm transition-colors"
        >
          Book Now
        </Button>
      </div>
    </div>
  )
}
