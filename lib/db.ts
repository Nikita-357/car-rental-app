import mongoose from "mongoose"
// Import models to ensure they are registered with Mongoose
import "@/models/User"
import "@/models/Vehicle"
import "@/models/Booking"

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI && process.env.NODE_ENV === "production" && !process.env.VERCEL) {
    console.warn("⚠️ MONGODB_URI is not defined in the environment")
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections from growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null }
}

async function dbConnect() {
    if (cached.conn) {
        return cached.conn
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
            serverSelectionTimeoutMS: 5000, // Fail faster
        }

        const maskedUri = MONGODB_URI!.replace(/\/\/(.*):(.*)@/, "//***:***@")
        console.log("Connecting to MongoDB:", maskedUri)

        cached.promise = mongoose.connect(MONGODB_URI!, opts).then((m) => {
            console.log("✅ Successfully connected to MongoDB Atlas")
            return m
        }).catch(err => {
            console.error("❌ MongoDB Connection Initial Promise Failed:", err)
            throw err
        })
    }

    try {
        cached.conn = await cached.promise
    } catch (e) {
        console.error("❌ MongoDB Connection Error Details:", e)
        cached.promise = null
        throw e
    }

    return cached.conn
}

export default dbConnect
