import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import User from "@/models/User"

export async function POST(req: Request) {
    try {
        await dbConnect()
        const { email, password, name, licenseNumber } = await req.json()

        const userExists = await User.findOne({ email })
        if (userExists) {
            return NextResponse.json({ message: "User already exists" }, { status: 400 })
        }

        const isAdmin = email === "nktjedia@gmail.com"

        const user = await User.create({
            email,
            password,
            name,
            licenseNumber,
            role: isAdmin ? "admin" : "user",
        })

        return NextResponse.json(
            {
                id: user._id,
                email: user.email,
                name: user.name,
                licenseNumber: user.licenseNumber,
                verified: user.verified,
                role: user.role,
            },
            { status: 201 },
        )
    } catch (error) {
        return NextResponse.json({ message: error instanceof Error ? error.message : "Registration failed" }, { status: 500 })
    }
}
