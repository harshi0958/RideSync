import PDFDocument from "pdfkit"

export const createBookingPdf = (booking) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ size: "A4", margin: 48 })
  const chunks = []
  doc.on("data", chunk => chunks.push(chunk))
  doc.on("end", () => resolve(Buffer.concat(chunks)))
  doc.on("error", reject)

  const ride = booking.ride
  const passenger = booking.passenger
  const driver = booking.driver

  doc.fontSize(26).fillColor("#2563eb").text("RideSync", { continued: true })
  doc.fontSize(11).fillColor("#64748b").text("  |  Booking Confirmation")
  doc.moveDown(1.2)
  doc.roundedRect(48, 112, 500, 70, 10).fill("#eff6ff")
  doc.fillColor("#1d4ed8").fontSize(11).text("BOOKING ID", 68, 130)
  doc.fillColor("#0f172a").fontSize(18).text(booking.bookingId, 68, 148)
  doc.fillColor("#16a34a").fontSize(12).text("CONFIRMED", 420, 146)
  doc.moveDown(5)
  doc.fillColor("#0f172a").fontSize(18).text("Journey details")
  doc.moveDown(0.5)

  const rows = [
    ["From", ride.origin?.place || "-"],
    ["To", ride.destination?.place || "-"],
    ["Departure", new Date(ride.startTime).toLocaleString("en-IN")],
    ["Arrival", new Date(ride.endTime).toLocaleString("en-IN")],
    ["Passenger", passenger.name],
    ["Driver", driver.name],
    ["Vehicle", ride.vehicleDetails?.model || "Shared vehicle"],
    ["Vehicle number", ride.vehicleDetails?.vehicleNumber || "Not provided"],
    ["Seats booked", String(booking.seats)],
    ["Total amount", `₹${booking.amount}`],
  ]

  rows.forEach(([label, value], index) => {
    const y = 245 + index * 31
    if (index % 2 === 0) doc.rect(48, y - 5, 500, 30).fill("#f8fafc")
    doc.fillColor("#64748b").fontSize(10).text(label, 62, y + 4)
    doc.fillColor("#0f172a").fontSize(11).text(value, 190, y + 4)
  })

  doc.fillColor("#64748b").fontSize(9).text("Thank you for choosing RideSync. Please keep this confirmation for your journey.", 48, 590, { width: 500 })
  doc.text("This is a system-generated booking confirmation.", 48, 610, { width: 500 })
  doc.end()
})
