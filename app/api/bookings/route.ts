import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Booking from "@/models/Booking"
import User from "@/models/User"
import { sendBookingConfirmationEmail } from "@/lib/email-service"

export async function GET(req: Request) {
    try {
        await dbConnect()
        const { searchParams } = new URL(req.url)
        const userId = searchParams.get("userId")

        if (!userId) {
            return NextResponse.json({ message: "User ID is required" }, { status: 400 })
        }

        const bookings = await Booking.find({ user: userId }).populate(["vehicle", "user"])
        return NextResponse.json(bookings)
    } catch (error) {
        return NextResponse.json({ message: "Failed to fetch bookings" }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        await dbConnect()
        const body = await req.json()
        console.log("Creating booking with body:", body)
        const { userId, vehicleId, startDate, endDate, totalPrice, insuranceType, insurancePrice, securityDeposit, securityDepositStatus } = body

        if (!userId || !vehicleId || !startDate || !endDate || !totalPrice) {
            console.error("Missing fields:", { userId, vehicleId, startDate, endDate, totalPrice })
            return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
        }

        const booking = await Booking.create({
            user: userId,
            vehicle: vehicleId,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            totalPrice,
            insuranceType: insuranceType || "none",
            insurancePrice: insurancePrice || 0,
            securityDeposit: securityDeposit || 0,
            securityDepositStatus: securityDepositStatus || "pending",
            status: "confirmed",
        })

        const populatedBooking = await booking.populate(["vehicle", "user"])

        // Use the email directly from the populated user object (guarantees signup email usage)
        const recipientEmail = (populatedBooking.user as any)?.email

        console.log("---------------------------------------")
        console.log("NOTIFICATION TRIGGER:")
        console.log(`Target Recipient (Signup Email): ${recipientEmail || 'NOT FOUND'}`)
        console.log("---------------------------------------")

        if (recipientEmail) {
            console.log(`Initiating email delivery to: ${recipientEmail}`)
            // Trigger email asynchronously - don't block response
            sendBookingConfirmationEmail(recipientEmail, populatedBooking).catch(err =>
                console.error("CRITICAL: Email delivery failure:", err)
            )
        } else {
            console.warn("ABORTING EMAIL: No signup email found for this user account.")
        }

        console.log("Booking created successfully:", populatedBooking._id)
        return NextResponse.json(populatedBooking, { status: 201 })
    } catch (error) {
        console.error("Failed to create booking error:", error)
        const errorMessage = error instanceof Error ? error.message : "Internal Server Error"
        return NextResponse.json({
            message: `Booking failed: ${errorMessage}`,
            error: errorMessage
        }, { status: 500 })
    }
}

export async function PATCH(req: Request) {
    try {
        await dbConnect()
        const { bookingId, status, action } = await req.json()

        if (!bookingId) {
            return NextResponse.json({ message: "Booking ID is required" }, { status: 400 })
        }

        let updateData: any = {}

        if (action === "return") {
            const booking = await Booking.findById(bookingId).populate("vehicle")
            if (!booking) {
                return NextResponse.json({ message: "Booking not found" }, { status: 404 })
            }

            const now = new Date()
            const expectedEnd = new Date(booking.endDate)
            let latePenalty = 0

            if (now > expectedEnd) {
                const diffTime = Math.abs(now.getTime() - expectedEnd.getTime())
                const diffDaysRaw = diffTime / (1000 * 60 * 60 * 24)
                const lateDays = Math.ceil(diffDaysRaw)

                const dailyRate = (booking.vehicle as any)?.dailyRate || 1000
                // Penalty: 1.5x daily rate for each late day
                latePenalty = Math.round(lateDays * dailyRate * 1.5)
            }

            updateData = {
                status: "completed",
                actualReturnDate: now,
                latePenalty,
                latePenaltyStatus: latePenalty > 0 ? "pending" : "none"
            }
        } else if (action === "review") {
            const { rating, reviewText } = await req.json()
            if (!rating) {
                return NextResponse.json({ message: "Rating is required" }, { status: 400 })
            }
            updateData = {
                rating,
                reviewText
            }
        } else if (status) {
            updateData = { status }
        } else {
            return NextResponse.json({ message: "Status, review, or action is required" }, { status: 400 })
        }

        const updatedBooking = await Booking.findByIdAndUpdate(
            bookingId,
            updateData,
            { new: true }
        ).populate(["vehicle", "user"])

        console.log(`Booking ${bookingId} updated. Status: ${updatedBooking?.status}, Penalty: ${updatedBooking?.latePenalty}`)
        return NextResponse.json(updatedBooking)
    } catch (error) {
        console.error("Failed to update booking:", error)
        return NextResponse.json({ message: "Failed to update booking" }, { status: 500 })
    }
}
