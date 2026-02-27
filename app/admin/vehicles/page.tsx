"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { mockVehicles } from "@/lib/mock-data"
import AdminHeader from "@/components/admin-header"
import AdminNav from "@/components/admin-nav"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, Plus } from "lucide-react"

export default function VehiclesAdminPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [vehicles, setVehicles] = useState(mockVehicles)
  const [editingId, setEditingId] = useState<string | null>(null)

  if (!user) {
    router.push("/auth/login")
    return null
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this vehicle?")) {
      setVehicles(vehicles.filter((v) => v.id !== id))
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />
      <div className="flex">
        <AdminNav />
        <div className="flex-1 p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Vehicle Management</h2>
            <Button className="bg-primary hover:bg-primary-dark text-white flex items-center gap-2">
              <Plus size={20} />
              Add Vehicle
            </Button>
          </div>

          <div className="bg-background border border-neutral-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-neutral-light border-b border-neutral-border">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Vehicle</th>
                  <th className="px-6 py-4 text-left font-semibold">Plate</th>
                  <th className="px-6 py-4 text-left font-semibold">Type</th>
                  <th className="px-6 py-4 text-left font-semibold">Daily Rate</th>
                  <th className="px-6 py-4 text-left font-semibold">Location</th>
                  <th className="px-6 py-4 text-left font-semibold">Mileage</th>
                  <th className="px-6 py-4 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className="border-b border-neutral-border hover:bg-neutral-light transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </td>
                    <td className="px-6 py-4">{vehicle.plate}</td>
                    <td className="px-6 py-4">{vehicle.type}</td>
                    <td className="px-6 py-4 font-semibold text-primary">${vehicle.dailyRate}</td>
                    <td className="px-6 py-4 capitalize">{vehicle.location}</td>
                    <td className="px-6 py-4">{vehicle.mileage.toLocaleString()} mi</td>
                    <td className="px-6 py-4 flex items-center gap-2">
                      <Button size="sm" variant="outline" className="flex items-center gap-1 bg-transparent">
                        <Edit size={16} />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(vehicle.id)}
                        className="text-red-600 border-red-300"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  )
}
