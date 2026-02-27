"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useBookingStore } from "@/lib/store"
import { useAuthStore } from "@/lib/auth-store"
import { calculateTotalPrice } from "@/lib/pricing"
import { X, CheckCircle, FileText, Calendar as CalendarIcon, ShieldCheck, CreditCard as CardIcon, Loader2, ArrowRight } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { generateInvoice } from "@/lib/invoice-generator"

interface BookingModalProps {
  vehicleId: string
}

export default function BookingModal({ vehicleId }: BookingModalProps) {
  const router = useRouter()
  const { user } = useAuthStore()
  const { setSelectedVehicleId, addBooking, vehicles } = useBookingStore()
  const [step, setStep] = useState(1)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [insuranceType, setInsuranceType] = useState<"none" | "basic" | "premium">("none")
  const [loading, setLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [newBooking, setNewBooking] = useState<any>(null)

  // Payment states
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvv, setCvv] = useState("")

  const vehicle = vehicles.find((v) => (v.id === vehicleId || (v as any)._id?.toString() === vehicleId))

  if (!vehicle) {
    console.log("Vehicle not found in store for ID:", vehicleId, "Available vehicles:", vehicles.length)
    return null
  }

  const insurancePrices = {
    none: 0,
    basic: (vehicle.insurancePricePerDay || 500),
    premium: (vehicle.insurancePricePerDay || 500) * 2,
  }

  const handleClose = () => {
    setSelectedVehicleId(null)
  }

  const handleNextStep = () => {
    if (!startDate || !endDate) {
      alert("Please select both dates")
      return
    }
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (start >= end) {
      alert("Return date must be after pickup date")
      return
    }
    setStep(2)
  }

  const handleBook = async () => {
    if (!user) {
      alert("Please login to book a vehicle")
      router.push("/auth/login")
      return
    }

    if (!cardNumber || !expiry || !cvv) {
      alert("Please enter payment details")
      return
    }

    setLoading(true)
    const start = new Date(startDate)
    const end = new Date(endDate)

    try {
      // Simulate payment delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      const baseRent = calculateTotalPrice(vehicle.dailyRate, start, end)
      const insurancePriceTotal = insurancePrices[insuranceType] * days
      const totalAmount = baseRent + insurancePriceTotal

      const bookingResult = await (addBooking({
        userId: user.id,
        vehicleId: vehicle.id,
        startDate: start,
        endDate: end,
        totalPrice: totalAmount,
        insuranceType,
        insurancePrice: insurancePriceTotal,
        securityDeposit: vehicle.securityDepositAmount || 5000,
        securityDepositStatus: "pending",
      } as any) as any)

      setNewBooking({
        ...bookingResult,
        vehicle,
        user
      })
      setIsSuccess(true)
      setLoading(false)
    } catch (error: any) {
      setLoading(false)
      alert(error.message || "Failed to create booking. Please try again.")
    }
  }

  if (isSuccess) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
        <div className="bg-background rounded-[2.5rem] max-w-md w-full shadow-2xl overflow-hidden border border-emerald-500/20">
          <div className="bg-emerald-500 py-12 flex flex-col items-center justify-center text-white">
            <CheckCircle size={80} strokeWidth={2.5} className="mb-4 animate-in zoom-in duration-500" />
            <h2 className="text-3xl font-black italic tracking-tighter">SUCCESS!</h2>
          </div>

          <div className="p-8 text-center">
            <p className="text-muted-foreground mb-8 text-lg font-medium leading-relaxed">
              Your reservation for the <span className="font-bold text-foreground">{vehicle.make} {vehicle.model}</span> is confirmed.
            </p>

            <div className="space-y-3">
              <Button
                onClick={async () => newBooking && await generateInvoice(newBooking)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 py-7 rounded-2xl font-bold shadow-lg shadow-emerald-200 transition-all text-lg"
              >
                <FileText size={22} />
                Download Invoice
              </Button>
              <Button
                onClick={() => { handleClose(); router.push("/bookings"); }}
                variant="outline"
                className="w-full border-neutral-200 text-muted-foreground hover:bg-neutral-50 py-7 rounded-2xl font-bold transition-all text-lg"
              >
                View My Bookings
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const daysCount = startDate && endDate ? Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) : 0
  const basePrice = startDate && endDate && daysCount > 0 ? calculateTotalPrice(vehicle.dailyRate, new Date(startDate), new Date(endDate)) : 0
  const insurancePrice = insurancePrices[insuranceType] * daysCount

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-background rounded-[2.5rem] max-w-md w-full shadow-2xl overflow-hidden border border-border">
        <div className="flex items-center justify-between p-8 border-b border-border bg-muted/30">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Step {step} of 2</p>
            <h2 className="text-2xl font-black text-foreground italic tracking-tight">{step === 1 ? 'Trip Details' : 'Secure Payment'}</h2>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-6">
          {step === 1 ? (
            <>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-tight text-muted-foreground ml-1">Pickup Date</label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none" size={18} />
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-tight text-muted-foreground ml-1">Return Date</label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none" size={18} />
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase tracking-tight text-muted-foreground ml-1">Insurance Plan</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['none', 'basic', 'premium'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setInsuranceType(type)}
                        className={`flex flex-col items-center justify-center py-4 px-2 rounded-2xl border transition-all ${insuranceType === type ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105' : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'}`}
                      >
                        <span className="text-[10px] font-black uppercase mb-1">{type}</span>
                        {type !== 'none' && <span className="text-[9px] font-bold opacity-80">+{formatCurrency(insurancePrices[type])}/d</span>}
                        {insuranceType === type && <ShieldCheck size={14} className="mt-1" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {daysCount > 0 && (
                <div className="bg-primary/5 rounded-[1.5rem] p-6 border border-primary/10 space-y-3 animate-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-muted-foreground tracking-tight uppercase">Base Price ({daysCount}d)</span>
                    <span className="font-bold">{formatCurrency(basePrice)}</span>
                  </div>
                  {insuranceType !== 'none' && (
                    <div className="flex justify-between items-center text-emerald-600">
                      <span className="text-xs font-bold tracking-tight uppercase">Insurance Coverage</span>
                      <span className="font-bold">+{formatCurrency(insurancePrice)}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-primary/10 flex justify-between items-end">
                    <span className="text-sm font-black text-foreground italic">TOTAL AMOUNT</span>
                    <span className="text-2xl font-black text-primary tracking-tighter">{formatCurrency(basePrice + insurancePrice)}</span>
                  </div>
                </div>
              )}

              <Button
                onClick={handleNextStep}
                disabled={!startDate || !endDate}
                className="w-full bg-slate-900 hover:bg-black text-white py-8 rounded-[1.25rem] text-lg font-bold flex items-center justify-center gap-2 group transition-all"
              >
                Forward to Payment <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                <div className="bg-slate-900 rounded-[1.5rem] p-6 text-white shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                  <div className="flex justify-between items-start mb-12">
                    <CardIcon size={32} />
                    <span className="text-[10px] font-black tracking-widest uppercase opacity-60">DriveHub Silver Card</span>
                  </div>
                  <div className="space-y-4">
                    <p className="text-xl font-mono tracking-[0.2em]">{cardNumber || '•••• •••• •••• ••••'}</p>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[8px] uppercase opacity-40 font-bold mb-1">Card Holder</p>
                        <p className="text-xs font-bold uppercase tracking-widest">{user?.name || 'Customer'}</p>
                      </div>
                      <div>
                        <p className="text-[8px] uppercase opacity-40 font-bold mb-1">Expires</p>
                        <p className="text-xs font-bold font-mono">{expiry || 'MM/YY'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-tight text-muted-foreground ml-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="4444 4444 4444 4444"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                      className="w-full px-5 py-4 bg-muted/50 border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength={5}
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        className="w-full px-5 py-4 bg-muted/50 border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none font-bold text-center"
                      />
                    </div>
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="CVV"
                        maxLength={3}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        className="w-full px-5 py-4 bg-muted/50 border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none font-bold text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleBook}
                  disabled={loading || !cardNumber || !expiry || !cvv}
                  className="w-full bg-primary hover:bg-primary-dark text-white py-8 rounded-[1.25rem] text-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all"
                >
                  {loading ? <><Loader2 className="animate-spin" size={20} /> Securely Processing...</> : `Pay ${formatCurrency(basePrice + insurancePrice)}`}
                </Button>
                <button onClick={() => setStep(1)} className="w-full text-xs font-bold text-muted-foreground uppercase py-2 hover:text-foreground transition-colors tracking-widest">
                  Back to Details
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
