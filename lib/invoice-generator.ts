import { formatCurrency } from "./utils"

export const generateInvoice = async (booking: any) => {
    // Check if we are in the browser
    if (typeof window === 'undefined') return;

    console.log("Generating invoice for:", booking)
    try {
        // Dynamic imports for browser-only libraries
        const { default: jsPDF } = await import("jspdf")
        const { default: autoTable } = await import("jspdf-autotable")

        const doc = new jsPDF()
        const vehicle = booking.vehicle || {}
        const user = booking.user || {}
        const customerName = user.name || "Customer"
        const bookingId = (booking.id || booking._id?.toString() || "UNKNOWN")

        console.log("Parsed invoice data:", { customerName, bookingId, vehicleModel: vehicle.model })

        // Colors
        const primaryColor: [number, number, number] = [37, 99, 235] // Blue-600

        // Header
        doc.setFillColor(243, 244, 246)
        doc.rect(0, 0, 210, 40, "F")

        doc.setFontSize(24)
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
        doc.setFont("helvetica", "bold")
        doc.text("DriveHub", 20, 25)

        doc.setFontSize(10)
        doc.setTextColor(100)
        doc.setFont("helvetica", "normal")
        doc.text("Premium Car Rental Services", 20, 32)

        doc.setFontSize(20)
        doc.setTextColor(0)
        doc.text("INVOICE", 150, 25)

        doc.setFontSize(10)
        doc.text(`ID: #${bookingId.toString().slice(-8).toUpperCase()}`, 150, 32)

        // Customer Details
        doc.setFontSize(12)
        doc.setFont("helvetica", "bold")
        doc.text("Bill To:", 20, 60)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(10)
        doc.text(customerName, 20, 67)
        doc.text(user.email || "", 20, 72)
        doc.text(`License: ${user.licenseNumber || "N/A"}`, 20, 77)

        // Booking Details
        doc.setFont("helvetica", "bold")
        doc.setFontSize(12)
        doc.text("Booking Info:", 120, 60)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(10)
        doc.text(`Date: ${new Date().toLocaleDateString("en-IN")}`, 120, 67)
        doc.text(`Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`, 120, 72)
        doc.text(`Plate: ${vehicle.plate}`, 120, 77)

        // Table
        const tableData = [
            [
                `${vehicle.make} ${vehicle.model} Rental`,
                `${new Date(booking.startDate).toLocaleDateString("en-IN")} - ${new Date(booking.endDate).toLocaleDateString("en-IN")}`,
                formatCurrency(vehicle.dailyRate),
                Math.ceil((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24)) + " Days",
                formatCurrency(booking.totalPrice - (booking.insurancePrice || 0) + (booking.latePenalty || 0)) // Showing base price calculation adjustment if needed
            ]
        ]

        if (booking.insuranceType && booking.insuranceType !== 'none') {
            tableData.push([
                `Insurance Coverage (${booking.insuranceType.toUpperCase()})`,
                "-",
                "-",
                "-",
                formatCurrency(booking.insurancePrice || 0)
            ])
        }

        if (booking.latePenalty && booking.latePenalty > 0) {
            tableData.push([
                `Late Return Penalty`,
                "-",
                "-",
                "-",
                formatCurrency(booking.latePenalty)
            ])
        }

        autoTable(doc, {
            startY: 95,
            head: [["Description", "Details", "Rate", "Qty", "Subtotal"]],
            body: tableData,
            headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: "bold" as const },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            margin: { left: 20, right: 20 }
        })

        const finalY = (doc as any).lastAutoTable?.finalY || 150

        // Security Deposit Note
        if (booking.securityDeposit > 0) {
            doc.setFontSize(10)
            doc.setFont("helvetica", "italic")
            doc.text(`Security Deposit (${booking.securityDepositStatus.toUpperCase()}): ${formatCurrency(booking.securityDeposit)}`, 20, finalY + 10)
        }

        // Total Section
        doc.setFontSize(14)
        doc.setFont("helvetica", "bold")
        doc.text("Total Amount:", 120, finalY + 25)
        doc.text(formatCurrency(booking.totalPrice + (booking.latePenalty || 0)), 170, finalY + 25)

        // Footer
        doc.setFontSize(10)
        doc.setFont("helvetica", "italic")
        doc.setTextColor(150)
        doc.text("Thank you for choosing DriveHub. Drive safe!", 105, 280, { align: "center" })

        // Save the PDF
        doc.save(`Invoice_${bookingId.toString().slice(-8).toUpperCase()}.pdf`)
        console.log("PDF Invoice generated successfully")
    } catch (error) {
        console.error("Failed to generate PDF invoice:", error)
        // Keep a simple alert for user visibility but with more detail if possible
        alert("Error generating invoice. Common issues: Invalid dates or browser extension blocking downloads.")
    }
}
