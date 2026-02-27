import mongoose from "mongoose"

const BookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vehicle",
            required: true,
        },
        startDate: {
            type: Date,
            required: [true, "Please provide start date"],
        },
        endDate: {
            type: Date,
            required: [true, "Please provide end date"],
        },
        totalPrice: {
            type: Number,
            required: [true, "Please provide total price"],
        },
        status: {
            type: String,
            enum: ["pending", "confirmed", "active", "completed", "cancelled"],
            default: "confirmed",
        },
        insuranceType: {
            type: String,
            enum: ["none", "basic", "premium"],
            default: "none",
        },
        insurancePrice: {
            type: Number,
            default: 0,
        },
        securityDeposit: {
            type: Number,
            default: 0,
        },
        securityDepositStatus: {
            type: String,
            enum: ["pending", "paid", "refunded"],
            default: "pending",
        },
        actualReturnDate: {
            type: Date,
        },
        latePenalty: {
            type: Number,
            default: 0,
        },
        latePenaltyStatus: {
            type: String,
            enum: ["none", "pending", "paid"],
            default: "none",
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
        },
        reviewText: {
            type: String,
            trim: true,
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

export default mongoose.models.Booking || mongoose.model("Booking", BookingSchema)
