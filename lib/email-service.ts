import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT) || 587,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
})

// Verify connection configuration on startup
transporter.verify(function (error, success) {
  if (error) {
    console.error("SMTP Connection Error:", error)
  } else {
    console.log("SMTP Server is ready to take our messages")
  }
})

export async function sendBookingConfirmationEmail(userEmail: string, bookingData: any) {
  console.log(`Starting email send process for: ${userEmail}`)

  // Debug ENV status (masked)
  const envStatus = {
    host: process.env.EMAIL_SERVER_HOST,
    user: process.env.EMAIL_SERVER_USER ? "Present" : "Missing",
    pass: process.env.EMAIL_SERVER_PASSWORD ? "Present" : "Missing",
    from: process.env.EMAIL_FROM
  }
  console.log("Email service ENV status:", envStatus)

  const { user, vehicle, startDate, endDate, totalPrice, id } = bookingData
  const bookingId = id || bookingData._id?.toString()

  const mailOptions = {
    from: process.env.EMAIL_FROM || '"DriveHub" <drivehub358@gmail.com>',
    to: userEmail,
    subject: `Booking Confirmed! - #${bookingId?.slice(-8).toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #2563eb; color: white; padding: 24px; text-align: center;">
          <h1 style="margin: 0;">DriveHub</h1>
          <p style="margin: 8px 0 0;">Premium Car Rentals</p>
        </div>
        <div style="padding: 24px;">
          <h2 style="color: #111827;">Booking Confirmed!</h2>
          <p>Hi ${user?.name || 'there'},</p>
          <p>Thank you for choosing DriveHub. Your booking has been successfully confirmed. Here are your trip details:</p>
          
          <div style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin: 24px 0;">
            <p style="margin: 0; font-weight: bold; color: #374151;">Booking Reference:</p>
            <p style="margin: 4px 0 16px; color: #2563eb; font-family: monospace;">#${bookingId?.slice(-8).toUpperCase()}</p>
            
            <p style="margin: 0; font-weight: bold; color: #374151;">Vehicle:</p>
            <p style="margin: 4px 0 16px;">${vehicle?.year} ${vehicle?.make} ${vehicle?.model} (${vehicle?.plate})</p>
            
            <p style="margin: 0; font-weight: bold; color: #374151;">Dates:</p>
            <p style="margin: 4px 0 16px;">${new Date(startDate).toLocaleDateString('en-IN')} to ${new Date(endDate).toLocaleDateString('en-IN')}</p>
            
            <p style="margin: 0; font-weight: bold; color: #374151;">Total Amount:</p>
            <p style="margin: 4px 0 0; font-size: 18px; color: #111827; font-weight: bold;">₹${totalPrice.toLocaleString('en-IN')}</p>
          </div>
          
          <p>You can manage your booking and download your invoice from the "My Bookings" section on our website.</p>
          <p>If you have any questions, feel free to reply to this email.</p>
          
          <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
            <p>© 2026 DriveHub Rental Services. Connaught Place, New Delhi.</p>
          </div>
        </div>
      </div>
    `,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log(`Confirmation email sent successfully to ${userEmail}. MessageId: ${info.messageId}`)
    return info
  } catch (error) {
    console.error("Detailed Email Service Error:", error)
    throw error // Re-throw so the caller can see it
  }
}
