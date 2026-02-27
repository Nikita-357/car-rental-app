import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Vehicle from "@/models/Vehicle"
import { mockVehicles } from "@/lib/mock-data"

export async function GET() {
    try {
        console.log("Starting seeding process...")
        await dbConnect()
        console.log("Connected to database.")

        // Check if vehicles already exist to avoid duplicate seeding
        const count = await Vehicle.countDocuments()
        console.log(`Current vehicle count: ${count}`)
        if (count > 0) {
            return NextResponse.json({ message: "Database already seeded", count })
        }

        // Insert mock vehicles
        console.log("Inserting seed data...")
        const seedData = mockVehicles.map(({ id, ...rest }) => rest)
        const result = await Vehicle.insertMany(seedData)
        console.log("Seeding successful.")

        return NextResponse.json({ message: "Seeding successful", count: result.length })
    } catch (error) {
        console.error("Seeding error:", error)
        return NextResponse.json({
            message: "Seeding failed",
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
        }, { status: 500 })
    }
}
