import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import User from "@/models/User"

export async function POST(req: Request) {
    try {
        await dbConnect()
        const { email, password } = await req.json()

        // Find user and include password for matching
        const user = await User.findOne({ email }).select("+password")

        if (!user) {
            return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
        }

        const isMatch = await user.matchPassword(password)

        if (!isMatch) {
            return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
        }

        return NextResponse.json({
            id: user._id,
            email: user.email,
            name: user.name,
            licenseNumber: user.licenseNumber,
            verified: user.verified,
            role: user.role,
        })
    } catch (error) {
        return NextResponse.json({ message: error instanceof Error ? error.message : "Login failed" }, { status: 500 })
    }
}
