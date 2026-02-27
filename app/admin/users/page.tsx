"use client"

import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import AdminHeader from "@/components/admin-header"
import AdminNav from "@/components/admin-nav"

export default function UsersAdminPage() {
  const router = useRouter()
  const { user } = useAuthStore()

  if (!user) {
    router.push("/auth/login")
    return null
  }

  // Mock users data
  const mockUsers = [
    {
      id: "user-1",
      name: "John Doe",
      email: "demo@example.com",
      licenseNumber: "DL123456",
      verified: true,
      totalBookings: 3,
      joinDate: new Date("2024-01-15"),
    },
    {
      id: "user-2",
      name: "Jane Smith",
      email: "jane@example.com",
      licenseNumber: "DL789012",
      verified: true,
      totalBookings: 1,
      joinDate: new Date("2024-01-20"),
    },
  ]

  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />
      <div className="flex">
        <AdminNav />
        <div className="flex-1 p-8">
          <h2 className="text-3xl font-bold mb-8">User Management</h2>

          <div className="bg-background border border-neutral-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-neutral-light border-b border-neutral-border">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Name</th>
                  <th className="px-6 py-4 text-left font-semibold">Email</th>
                  <th className="px-6 py-4 text-left font-semibold">License</th>
                  <th className="px-6 py-4 text-left font-semibold">Verified</th>
                  <th className="px-6 py-4 text-left font-semibold">Bookings</th>
                  <th className="px-6 py-4 text-left font-semibold">Join Date</th>
                </tr>
              </thead>
              <tbody>
                {mockUsers.map((mockUser) => (
                  <tr
                    key={mockUser.id}
                    className="border-b border-neutral-border hover:bg-neutral-light transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold">{mockUser.name}</td>
                    <td className="px-6 py-4">{mockUser.email}</td>
                    <td className="px-6 py-4">{mockUser.licenseNumber}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                        Verified
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold">{mockUser.totalBookings}</td>
                    <td className="px-6 py-4">{mockUser.joinDate.toLocaleDateString()}</td>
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
