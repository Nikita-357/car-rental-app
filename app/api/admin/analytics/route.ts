import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Booking from "@/models/Booking"
import Vehicle from "@/models/Vehicle"
import User from "@/models/User"

export async function GET() {
    try {
        await dbConnect()

        // 1. Total Stats
        const totalBookings = await Booking.countDocuments()
        const totalVehicles = await Vehicle.countDocuments()
        const totalUsers = await User.countDocuments()

        // 2. Revenue Aggregation
        const revenueData = await Booking.aggregate([
            { $match: { status: { $ne: "cancelled" } } },
            {
                $group: {
                    _id: null,
                    totalBaseRevenue: { $sum: "$totalPrice" },
                    totalInsuranceRevenue: { $sum: "$insurancePrice" },
                    totalPenaltyRevenue: { $sum: "$latePenalty" },
                }
            }
        ])

        const stats = revenueData[0] || { totalBaseRevenue: 0, totalInsuranceRevenue: 0, totalPenaltyRevenue: 0 }
        const totalRevenue = stats.totalBaseRevenue + stats.totalInsuranceRevenue + stats.totalPenaltyRevenue

        // 3. Bookings by Status
        const statusCounts = await Booking.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ])

        // 4. Popular Vehicles
        const popularVehicles = await Booking.aggregate([
            { $group: { _id: "$vehicle", bookingCount: { $sum: 1 } } },
            { $sort: { bookingCount: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: "vehicles",
                    localField: "_id",
                    foreignField: "_id",
                    as: "vehicleInfo"
                }
            },
            { $unwind: "$vehicleInfo" }
        ])

        // 5. Recent Activity (Latest 10 bookings)
        const recentActivity = await Booking.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate("vehicle")
            .populate("user", "name email")

        return NextResponse.json({
            summary: {
                totalBookings,
                totalVehicles,
                totalUsers,
                totalRevenue,
                breakdown: stats
            },
            statusCounts: statusCounts.reduce((acc: any, curr: any) => {
                acc[curr._id] = curr.count
                return acc
            }, {}),
            popularVehicles,
            recentActivity
        })
    } catch (error) {
        console.error("Analytics Error:", error)
        return NextResponse.json({ message: "Failed to fetch analytics" }, { status: 500 })
    }
}
