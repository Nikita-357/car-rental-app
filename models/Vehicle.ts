import mongoose from "mongoose"

const VehicleSchema = new mongoose.Schema(
    {
        make: {
            type: String,
            required: [true, "Please provide vehicle make"],
        },
        model: {
            type: String,
            required: [true, "Please provide vehicle model"],
        },
        year: {
            type: Number,
            required: [true, "Please provide vehicle year"],
        },
        type: {
            type: String,
            required: [true, "Please provide vehicle type"],
        },
        plate: {
            type: String,
            required: [true, "Please provide license plate"],
            unique: true,
        },
        dailyRate: {
            type: Number,
            required: [true, "Please provide daily rate"],
        },
        location: {
            type: String,
            required: [true, "Please provide location"],
            enum: ["new-delhi", "south-delhi", "east-delhi", "west-delhi", "north-delhi", "noida", "gurgaon"],
        },
        mileage: {
            type: Number,
            required: [true, "Please provide mileage"],
        },
        securityDepositAmount: {
            type: Number,
            required: [true, "Please provide security deposit amount"],
            default: 5000,
        },
        insurancePricePerDay: {
            type: Number,
            required: [true, "Please provide insurance price per day"],
            default: 500,
        },
        image: {
            type: String,
            required: [true, "Please provide image URL"],
        },
        coordinates: {
            lat: { type: Number, default: 28.6139 },
            lng: { type: Number, default: 77.2090 },
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            versionKey: false,
            transform: (doc, ret) => {
                ret.id = ret._id.toString()
                delete ret._id
            },
        },
        toObject: {
            virtuals: true,
            versionKey: false,
            transform: (doc, ret) => {
                ret.id = ret._id.toString()
                delete ret._id
            },
        },
    },
)

export default mongoose.models.Vehicle || mongoose.model("Vehicle", VehicleSchema)
