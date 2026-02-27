"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import {
    TrendingUp,
    Users,
    Car,
    CheckCircle,
    Clock,
    AlertCircle,
    IndianRupee,
    Activity,
    ArrowRight,
    ShieldCheck,
    Calendar
} from "lucide-react"
import Header from "@/components/header"
import { formatCurrency } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export default function AdminDashboard() {
    const router = useRouter()
    const { user, isHydrated } = useAuthStore()
    const [analytics, setAnalytics] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (isHydrated) {
            if (!user || user.role !== "admin") {
                router.push("/")
                return
            }
            fetchAnalytics()
        }
    }, [user, isHydrated, router])

    const fetchAnalytics = async () => {
        try {
            const res = await fetch("/api/admin/analytics")
            const data = await res.json()
            setAnalytics(data)
        } catch (error) {
            console.error("Failed to fetch analytics:", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-50">
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="mt-4 text-neutral-500 font-bold tracking-widest uppercase text-xs">Loading Intelligence...</p>
            </div>
        )
    }

    if (!analytics) return null

    const { summary, statusCounts, popularVehicles, recentActivity } = analytics

    return (
        <main className="min-h-screen bg-[#F8FAFC]">
            <Header />

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-tighter mb-2">
                            <Activity size={14} />
                            Platform Overview
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Business <span className="text-primary">Analytics</span></h1>
                        <p className="text-slate-500 mt-3 text-lg font-medium italic">Operational intelligence for DriveHub Administrators</p>
                    </div>

                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => fetchAnalytics()} className="rounded-xl border-slate-200">Refresh Data</Button>
                        <Button className="bg-slate-900 hover:bg-black text-white rounded-xl px-8">Export Report</Button>
                    </div>
                </div>

                {/* Metric Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <StatCard
                        title="Total Revenue"
                        value={formatCurrency(summary.totalRevenue)}
                        icon={<IndianRupee className="text-emerald-600" />}
                        trend="+12.5%"
                        color="emerald"
                    />
                    <StatCard
                        title="Active Rentals"
                        value={statusCounts.active || 0}
                        icon={<Clock className="text-blue-600" />}
                        trend="Live Now"
                        color="blue"
                    />
                    <StatCard
                        title="Total Customers"
                        value={summary.totalUsers}
                        icon={<Users className="text-violet-600" />}
                        trend="+3 today"
                        color="violet"
                    />
                    <StatCard
                        title="Fleet Size"
                        value={summary.totalVehicles}
                        icon={<Car className="text-slate-600" />}
                        trend="5 models"
                        color="slate"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Revenue Breakdown */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                            <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
                                <TrendingUp size={20} className="text-primary" />
                                Revenue Composition
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <RevenueMiniCard title="Base Rental" amount={summary.breakdown.totalBaseRevenue} percent={Math.round((summary.breakdown.totalBaseRevenue / summary.totalRevenue) * 100)} color="#3B82F6" />
                                <RevenueMiniCard title="Insurance" amount={summary.breakdown.totalInsuranceRevenue} percent={Math.round((summary.breakdown.totalInsuranceRevenue / summary.totalRevenue) * 100)} color="#10B981" />
                                <RevenueMiniCard title="Late Penalties" amount={summary.breakdown.totalPenaltyRevenue} percent={Math.round((summary.breakdown.totalPenaltyRevenue / summary.totalRevenue) * 100)} color="#F43F5E" />
                            </div>

                            {/* Custom Chart Approximation */}
                            <div className="mt-12 h-4 w-full bg-slate-100 rounded-full flex overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${(summary.breakdown.totalBaseRevenue / summary.totalRevenue) * 100}%` }}></div>
                                <div className="h-full bg-emerald-500" style={{ width: `${(summary.breakdown.totalInsuranceRevenue / summary.totalRevenue) * 100}%` }}></div>
                                <div className="h-full bg-rose-500" style={{ width: `${(summary.breakdown.totalPenaltyRevenue / summary.totalRevenue) * 100}%` }}></div>
                            </div>
                            <div className="mt-4 flex gap-6 text-[11px] font-bold text-slate-400 tracking-wider">
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500"></div> RENTAL</div>
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> INSURANCE</div>
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-rose-500"></div> PENALTIES</div>
                            </div>
                        </div>

                        {/* Popular Vehicles */}
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                            <h3 className="text-xl font-bold text-slate-900 mb-8">Popular Fleet</h3>
                            <div className="space-y-4">
                                {popularVehicles.map((v: any, idx: number) => (
                                    <div key={v._id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">#{idx + 1}</div>
                                            <div>
                                                <p className="font-bold text-slate-900">{v.vehicleInfo.make} {v.vehicleInfo.model}</p>
                                                <p className="text-xs text-slate-400 capitalize">{v.vehicleInfo.type} • {v.vehicleInfo.plate}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-slate-900">{v.bookingCount}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Bookings</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="space-y-8">
                        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xl font-black italic tracking-tighter">LIVE FEED</h3>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            </div>
                            <div className="space-y-6">
                                {recentActivity.map((activity: any) => (
                                    <div key={activity._id} className="relative pl-6 border-l-2 border-slate-800">
                                        <div className="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-primary border-4 border-slate-900"></div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">{activity.user?.name || 'Guest'} booked {activity.vehicle?.model}</p>
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] text-slate-500 font-mono uppercase">{new Date(activity.createdAt).toLocaleTimeString()}</p>
                                            <div className="flex items-center gap-1 text-emerald-400 font-bold text-xs italic">
                                                {formatCurrency(activity.totalPrice)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Button variant="link" className="text-primary p-0 h-auto mt-8 font-bold hover:gap-2 transition-all">
                                Full Activity History <ArrowRight size={14} />
                            </Button>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-emerald-50 rounded-3xl p-8 border border-emerald-100">
                            <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase mb-4">
                                <ShieldCheck size={16} />
                                Security Manager
                            </div>
                            <p className="text-emerald-900 font-bold mb-6 text-sm">Monitor security deposits and insurance claims instantly.</p>
                            <div className="space-y-3">
                                <QuickActionButton label="Verify Licenses" icon={<Users size={14} />} />
                                <QuickActionButton label="Manage Deposits" icon={<IndianRupee size={14} />} />
                                <QuickActionButton label="Fleet Maintenance" icon={<Car size={14} />} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}

function StatCard({ title, value, icon, trend, color }: any) {
    const colorMap: any = {
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        violet: "bg-violet-50 text-violet-600 border-violet-100",
        slate: "bg-slate-100 text-slate-600 border-slate-200",
    }

    return (
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border ${colorMap[color]}`}>
                {icon}
            </div>
            <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">{title}</p>
                <p className="text-3xl font-black text-slate-900 tracking-tight">{value}</p>
                <div className="flex items-center gap-1 mt-3">
                    <span className={`text-[10px] font-black uppercase rounded-full px-2 py-0.5 ${color === 'emerald' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {trend}
                    </span>
                </div>
            </div>
        </div>
    )
}

function RevenueMiniCard({ title, amount, percent, color }: any) {
    return (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">{title}</p>
            <div className="flex items-end justify-between">
                <p className="text-lg font-black text-slate-900">{formatCurrency(amount)}</p>
                <p className="text-xs font-bold" style={{ color }}>{percent}%</p>
            </div>
        </div>
    )
}

function QuickActionButton({ label, icon }: any) {
    return (
        <button className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-emerald-100 text-emerald-800 font-bold hover:bg-emerald-500 hover:text-white transition-all group">
            <div className="flex items-center gap-3">
                <span className="p-1.5 bg-emerald-50 rounded-lg group-hover:bg-emerald-400">{icon}</span>
                <span className="text-sm">{label}</span>
            </div>
            <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 translate-x-1" />
        </button>
    )
}
