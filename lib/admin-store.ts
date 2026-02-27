import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Vehicle } from "./types"

interface AdminStore {
  vehicles: Vehicle[]
  addVehicle: (vehicle: Vehicle) => void
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => void
  deleteVehicle: (id: string) => void
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      vehicles: [],
      addVehicle: (vehicle) => set((state) => ({ vehicles: [...state.vehicles, vehicle] })),
      updateVehicle: (id, updates) =>
        set((state) => ({
          vehicles: state.vehicles.map((v) => (v.id === id ? { ...v, ...updates } : v)),
        })),
      deleteVehicle: (id) =>
        set((state) => ({
          vehicles: state.vehicles.filter((v) => v.id !== id),
        })),
    }),
    {
      name: "admin-store",
    },
  ),
)
