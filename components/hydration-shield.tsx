"use client"

import React, { useEffect, useState } from "react"

export default function HydrationShield({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        console.log("HydrationShield: Mounted on client");
        setMounted(true)
    }, [])

    if (!mounted) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center" suppressHydrationWarning>
                <div className="flex flex-col items-center gap-4" suppressHydrationWarning>
                    <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" suppressHydrationWarning />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse" suppressHydrationWarning>
                        Synchronizing DriveHub...
                    </p>
                </div>
            </div>
        )
    }

    return <>{children}</>
}
