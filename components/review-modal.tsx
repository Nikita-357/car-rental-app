"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Star, Loader2, Send } from "lucide-react"

interface ReviewModalProps {
    bookingId: string
    vehicleName: string
    onClose: () => void
    onSuccess: () => void
}

export default function ReviewModal({ bookingId, vehicleName, onClose, onSuccess }: ReviewModalProps) {
    const [rating, setRating] = useState(0)
    const [hover, setHover] = useState(0)
    const [review, setReview] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async () => {
        if (rating === 0) {
            alert("Please select a rating")
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "review",
                    rating,
                    reviewText: review
                }),
            })

            if (!response.ok) throw new Error("Failed to submit review")

            onSuccess()
            onClose()
        } catch (error: any) {
            alert(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
            <div className="bg-background rounded-[2.5rem] max-w-md w-full shadow-2xl overflow-hidden border border-border">
                <div className="flex items-center justify-between p-8 border-b border-border bg-muted/30">
                    <div>
                        <h2 className="text-2xl font-black text-foreground italic tracking-tight uppercase">Rate Your Trip</h2>
                        <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">{vehicleName}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    <div className="flex flex-col items-center justify-center space-y-4">
                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-tight">How was your experience?</p>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                    onClick={() => setRating(star)}
                                    className="transition-all hover:scale-125 focus:outline-none"
                                >
                                    <Star
                                        size={40}
                                        className={`transition-colors ${(hover || rating) >= star ? "fill-amber-400 text-amber-400" : "text-muted border-none"
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-xs font-black text-primary uppercase h-4">
                            {rating === 1 && "Terrible"}
                            {rating === 2 && "Poor"}
                            {rating === 3 && "Average"}
                            {rating === 4 && "Great"}
                            {rating === 5 && "Exceptional!"}
                        </p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-tight text-muted-foreground ml-1">Write a short review</label>
                        <textarea
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            placeholder="Tell us about the car and the pickup experience..."
                            className="w-full px-5 py-4 bg-muted/50 border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none font-medium min-h-[120px] resize-none"
                        />
                    </div>

                    <Button
                        onClick={handleSubmit}
                        disabled={loading || rating === 0}
                        className="w-full bg-primary hover:bg-primary-dark text-white py-8 rounded-[1.25rem] text-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all"
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={20} /> Submit Review</>}
                    </Button>
                </div>
            </div>
        </div>
    )
}
