export interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  type: string
  plate: string
  dailyRate: number
  location: "new-delhi" | "south-delhi" | "east-delhi" | "west-delhi" | "north-delhi" | "noida" | "gurgaon"
  mileage: number
  image: string
  securityDepositAmount?: number
  insurancePricePerDay?: number
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface Booking {
  id: string
  vehicleId: string
  vehicle?: Vehicle
  user?: any
  startDate: Date
  endDate: Date
  totalPrice: number
  status: "pending" | "confirmed" | "active" | "completed" | "cancelled"
  insuranceType?: "none" | "basic" | "premium"
  insurancePrice?: number
  securityDeposit?: number
  securityDepositStatus?: "pending" | "paid" | "refunded"
  actualReturnDate?: Date
  latePenalty?: number
  latePenaltyStatus?: "none" | "pending" | "paid"
  rating?: number
  reviewText?: string
  createdAt: Date
}
