"use client"

import { useEffect, useRef, useState } from "react"
import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { Vehicle } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
import { Star, Shield, Zap } from "lucide-react"

interface VehicleMapProps {
    vehicles: Vehicle[]
    onVehicleSelect: (id: string) => void
}

export default function VehicleMap({ vehicles, onVehicleSelect }: VehicleMapProps) {
    const mapContainer = useRef<HTMLDivElement>(null)
    const map = useRef<any>(null)
    const [mapLoaded, setMapLoaded] = useState(false)
    const [isSupported, setIsSupported] = useState(true)
    const markersRef = useRef<any[]>([])
    const [showDebug, setShowDebug] = useState(false)
    const [retriggerInit, setRetriggerInit] = useState(0)

    // Initialize map
    useEffect(() => {
        console.log("VehicleMap: Boot Sequence Initiated", { retry: retriggerInit });

        // Smart Resolver for MapLibre import behavior
        const lib = maplibregl as any;
        const actualLib = lib.Map ? lib : (lib.default || lib);

        if (!mapContainer.current) return;

        // ResizeObserver to detect when the container actually appears/resizes
        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
                if (map.current) {
                    console.log(`VehicleMap: Container Resized - ${entry.contentRect.width}x${entry.contentRect.height}`);
                    map.current.resize();
                }
            }
        });
        observer.observe(mapContainer.current);

        if (actualLib.supported && !actualLib.supported()) {
            console.error("VehicleMap: WebGL not supported");
            setIsSupported(false)
            setMapLoaded(true)
            return
        }

        if (map.current) {
            console.log("VehicleMap: Instance already exists, skipping...");
            return;
        }

        try {
            console.log("VehicleMap: Creating Engine Instance...");
            const m = new actualLib.Map({
                container: mapContainer.current,
                style: {
                    version: 8,
                    sources: {
                        'osm': {
                            type: 'raster',
                            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                            tileSize: 256,
                            attribution: '&copy; OSM'
                        }
                    },
                    layers: [{
                        id: 'osm-layer',
                        type: 'raster',
                        source: 'osm'
                    }]
                },
                center: [77.209, 28.6119],
                zoom: 11,
                fadeDuration: 0,
                preserveDrawingBuffer: true,
                collectResourceTiming: true
            })

            m.addControl(new actualLib.NavigationControl(), "top-right")

            m.on('load', () => {
                console.log("VehicleMap: 'load' event fired");
                setMapLoaded(true);
                // Check if the canvas actually exists in the DOM
                const canvas = mapContainer.current?.querySelector('canvas');
                console.log(`VehicleMap: Canvas check - ${canvas ? 'Found' : 'MISSING'}`);

                setTimeout(() => m.resize(), 500);
            })

            m.on('error', (e: any) => {
                console.error("VehicleMap: Engine Error", e);
            });

            map.current = m
            return () => {
                observer.disconnect();
                if (map.current) {
                    console.log("VehicleMap: Destroying Instance...");
                    map.current.remove()
                    map.current = null
                }
            }
        } catch (err) {
            console.error("VehicleMap: Construction Crash", err);
            setIsSupported(false);
            setMapLoaded(true);
        }
    }, [retriggerInit])

    // Handle markers
    useEffect(() => {
        if (!map.current || !mapLoaded) return
        console.log(`VehicleMap: Syncing ${vehicles.length} markers...`);

        const lib = maplibregl as any;
        const actualLib = lib.Map ? lib : (lib.default || lib);

        // Clear existing markers
        markersRef.current.forEach(m => m.remove())
        markersRef.current = []

        vehicles.forEach((vehicle, idx) => {
            const coords = (vehicle as any).coordinates || { lat: 28.6139, lng: 77.2090 }

            const el = document.createElement("div")
            el.className = "custom-marker-v2"
            el.style.width = "40px"
            el.style.height = "40px"
            el.style.display = "flex"
            el.style.alignItems = "center"
            el.style.justifyContent = "center"
            el.style.backgroundColor = "white"
            el.style.borderRadius = "12px"
            el.style.border = "4px solid black"
            el.style.cursor = "pointer"
            el.style.boxShadow = "0 5px 15px rgba(0,0,0,0.3)"
            el.innerHTML = `<span style="font-size: 20px;">🏎️</span>`

            const fallbackImage = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiB2aWV3Qm94PSIwIDAgNDAwIDMwMCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIvPjx0ZXh0IHg9IjUwJSI yeT0iNTAlIiBmaWxsPSIjZmZmIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Q2FyIEltYWdlPC90ZXh0Pjwvc3ZnPg==`;
            const imageSrc = vehicle.image || fallbackImage;

            const popup = new actualLib.Popup({ offset: 30, closeButton: false }).setHTML(`
                <div style="padding: 12px; min-width: 180px; font-family: sans-serif; border-radius: 12px; background: #fff; border: 2px solid #000; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                    <img src="${imageSrc}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 8px;" onerror="this.src='${fallbackImage}'" />
                    <h4 style="margin: 8px 0 4px; font-weight: 900; text-transform: uppercase; font-size: 14px; color: #000;">${vehicle.make} ${vehicle.model}</h4>
                    <p style="margin: 0; font-weight: 700; font-size: 12px; color: #666;">${formatCurrency(vehicle.dailyRate)}/day</p>
                    <button id="book-btn-${vehicle.id}-${idx}" style="width: 100%; background: #000; color: #fff; border: none; padding: 10px; border-radius: 8px; margin-top: 10px; cursor: pointer; font-size: 10px; font-weight: 900; text-transform: uppercase;">Reserve Now</button>
                </div>
            `)

            const marker = new actualLib.Marker(el)
                .setLngLat([coords.lng, coords.lat])
                .setPopup(popup)
                .addTo(map.current!)

            markersRef.current.push(marker)

            popup.on('open', () => {
                const btn = document.getElementById(`book-btn-${vehicle.id}-${idx}`)
                if (btn) {
                    btn.onclick = (e: any) => {
                        e.stopPropagation()
                        onVehicleSelect(vehicle.id)
                    }
                }
            })
        })
    }, [vehicles, onVehicleSelect, mapLoaded])

    return (
        <div className="relative w-full h-[500px] rounded-[2.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] border-8 border-black/5 bg-slate-50" style={{ minHeight: '500px' }}>
            {/* The actual map container must have position: relative or absolute and dimensions */}
            <div
                ref={mapContainer}
                className="absolute inset-0 z-10"
                style={{ background: '#f8fafc', width: '100%', height: '100%' }}
            />

            {/* Health Overlay (Debug) */}
            <div className="absolute top-4 right-20 z-30 flex flex-col items-end gap-2">
                <div className="flex gap-2">
                    <button
                        onClick={() => setRetriggerInit(prev => prev + 1)}
                        className="bg-emerald-500/90 backdrop-blur-md text-[8px] text-white font-black uppercase tracking-widest px-2 py-1 rounded shadow-lg hover:bg-emerald-600 transition-colors"
                    >
                        Atomic Refresh
                    </button>
                    <button
                        onClick={() => setShowDebug(!showDebug)}
                        className="bg-black/50 backdrop-blur-md text-[8px] text-white font-black uppercase tracking-widest px-2 py-1 rounded hover:bg-black/70 transition-colors"
                    >
                        {showDebug ? "Hide Info" : "Diag Info"}
                    </button>
                </div>
                {showDebug && (
                    <div className="bg-black/80 backdrop-blur-xl p-4 rounded-xl text-white text-[10px] max-w-xs font-mono border border-white/20 shadow-2xl">
                        <p className="text-emerald-400 font-black mb-2 uppercase">Status: Connected</p>
                        <p className="mb-1">Vehicles: {vehicles.length}</p>
                        <p className="mb-1">Map State: {mapLoaded ? "Loaded" : "Waiting"}</p>
                        <p className="mb-2 text-indigo-300">DOM: {mapContainer.current ? "Ref Ok" : "Ref Null"}</p>
                        <div className="max-h-40 overflow-y-auto custom-scrollbar">
                            {vehicles.map(v => (
                                <div key={v.id} className="border-t border-white/10 py-1">
                                    {v.make} {v.model} - {v.image.substring(v.image.lastIndexOf('/') + 1)}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {!isSupported && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-100 z-40">
                    <Zap className="w-16 h-16 text-black mb-6 opacity-20" />
                    <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">Engine Failed</h3>
                    <p className="text-muted-foreground text-sm max-w-xs font-bold">Please refresh or use standard list view.</p>
                </div>
            )}

            {!mapLoaded && isSupported && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-50 z-20">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-8 border-black/5 border-t-primary rounded-full animate-spin" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black animate-pulse">Establishing Uplink...</p>
                    </div>
                </div>
            )}

            <div className="absolute top-8 left-8 z-20 pointer-events-none">
                <div className="bg-black text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10 backdrop-blur-md bg-opacity-90">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
                    <div className="flex flex-col">
                        <p className="text-[10px] font-bold opacity-50 uppercase tracking-[0.2em] mb-0.5">Satellite ID: DH-MARK-1</p>
                        <p className="text-[14px] font-black uppercase tracking-tighter italic">
                            {vehicles.length} HUB SITES ACTIVE
                        </p>
                    </div>
                </div>
            </div>

            <button
                onClick={() => {
                    if (map.current) {
                        map.current.flyTo({ center: [77.209, 28.6139], zoom: 11, duration: 2000 })
                    } else {
                        setRetriggerInit(prev => prev + 1)
                    }
                }}
                className="absolute bottom-8 right-8 bg-black text-white font-black uppercase text-[10px] tracking-[0.3em] px-8 py-4 rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.4)] transition-all active:scale-95 z-20 hover:bg-zinc-800"
            >
                Recenter Satellite
            </button>
        </div>
    )
}
