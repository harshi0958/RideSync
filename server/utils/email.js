import nodemailer from "nodemailer"

const getTransporter = () => {
  const {
    SMTP_HOST,
    SMTP_USER,
    SMTP_PASS,
  } = process.env

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  })
}

export const sendBookingEmails = async ({ booking, pdfBuffer }) => {
  const transporter = getTransporter()

  if (!transporter) {
    console.log("SMTP is not configured. Booking email was not sent.")
    return {
      sent: false,
      reason: "SMTP is not configured",
    }
  }

  const from =
    process.env.EMAIL_FROM ||
    `RideSync <${process.env.SMTP_USER}>`

  const ride = booking.ride
  const passenger = booking.passenger
  const driver = booking.driver

  // Passenger confirmation email
  const passengerMail = {
    from,
    to: passenger.email,

    subject: `🎫 RideSync Ticket Confirmed — ${booking.bookingId}`,

    html: `
      <div style="
        margin:0;
        padding:30px 15px;
        background:#f4f7fb;
        font-family:Arial,Helvetica,sans-serif;
      ">

        <div style="
          max-width:650px;
          margin:auto;
          background:#ffffff;
          border-radius:14px;
          overflow:hidden;
          box-shadow:0 4px 18px rgba(0,0,0,0.08);
        ">

          <!-- Header -->
          <div style="
            background:#2563eb;
            padding:25px 30px;
            color:#ffffff;
          ">
            <div style="
              font-size:28px;
              font-weight:bold;
            ">
              RideSync
            </div>

            <div style="
              margin-top:5px;
              font-size:14px;
              opacity:0.9;
            ">
              Smart rides. Better journeys.
            </div>
          </div>

          <!-- Content -->
          <div style="padding:30px;">

            <div style="
              color:#16a34a;
              font-size:18px;
              font-weight:bold;
              margin-bottom:10px;
            ">
              ✓ Booking Confirmed
            </div>

            <p style="
              color:#334155;
              font-size:15px;
              line-height:1.6;
            ">
              Hello <strong>${passenger.name}</strong>,
            </p>

            <p style="
              color:#475569;
              font-size:15px;
              line-height:1.6;
            ">
              Your RideSync ride has been successfully booked.
              Your official digital ticket is attached to this email as a PDF.
            </p>

            <!-- Booking ID -->
            <div style="
              background:#eff6ff;
              border:1px solid #bfdbfe;
              border-radius:10px;
              padding:18px;
              margin:22px 0;
            ">
              <div style="
                color:#64748b;
                font-size:12px;
                font-weight:bold;
              ">
                BOOKING ID
              </div>

              <div style="
                color:#1d4ed8;
                font-size:20px;
                font-weight:bold;
                margin-top:5px;
              ">
                ${booking.bookingId}
              </div>
            </div>

            <!-- Journey -->
            <h3 style="
              color:#0f172a;
              margin-bottom:15px;
            ">
              Journey Details
            </h3>

            <table style="
              width:100%;
              border-collapse:collapse;
              font-size:14px;
            ">

              <tr>
                <td style="padding:10px 0;color:#64748b;">From</td>
                <td style="padding:10px 0;font-weight:bold;color:#0f172a;">
                  ${ride.origin?.place || "-"}
                </td>
              </tr>

              <tr>
                <td style="padding:10px 0;color:#64748b;">To</td>
                <td style="padding:10px 0;font-weight:bold;color:#0f172a;">
                  ${ride.destination?.place || "-"}
                </td>
              </tr>

              <tr>
                <td style="padding:10px 0;color:#64748b;">Departure</td>
                <td style="padding:10px 0;color:#0f172a;">
                  ${new Date(ride.startTime).toLocaleString("en-IN")}
                </td>
              </tr>

              <tr>
                <td style="padding:10px 0;color:#64748b;">Arrival</td>
                <td style="padding:10px 0;color:#0f172a;">
                  ${new Date(ride.endTime).toLocaleString("en-IN")}
                </td>
              </tr>

              <tr>
                <td style="padding:10px 0;color:#64748b;">Driver</td>
                <td style="padding:10px 0;color:#0f172a;">
                  ${driver.name}
                </td>
              </tr>

              <tr>
                <td style="padding:10px 0;color:#64748b;">Seats</td>
                <td style="padding:10px 0;color:#0f172a;">
                  ${booking.seats}
                </td>
              </tr>

              <tr>
                <td style="padding:10px 0;color:#64748b;">Amount</td>
                <td style="padding:10px 0;font-weight:bold;color:#0f172a;">
                  ₹${booking.amount}
                </td>
              </tr>

            </table>

            <!-- Attachment notice -->
            <div style="
              margin-top:25px;
              padding:15px;
              background:#f8fafc;
              border-radius:8px;
              color:#475569;
              font-size:13px;
              line-height:1.5;
            ">
              📎 <strong>Your PDF ticket is attached.</strong><br>
              Please keep it available during your journey.
            </div>

            <p style="
              margin-top:25px;
              color:#64748b;
              font-size:13px;
            ">
              Thank you for choosing RideSync.
            </p>

          </div>

          <!-- Footer -->
          <div style="
            background:#f8fafc;
            padding:18px 30px;
            text-align:center;
            color:#94a3b8;
            font-size:12px;
          ">
            This is an automated email from RideSync.<br>
            Please do not reply to this email.
          </div>

        </div>
      </div>
    `,

    text: `
RideSync — Booking Confirmed

Hello ${passenger.name},

Your RideSync booking has been successfully confirmed.

Booking ID: ${booking.bookingId}

From: ${ride.origin?.place || "-"}
To: ${ride.destination?.place || "-"}
Departure: ${new Date(ride.startTime).toLocaleString("en-IN")}
Arrival: ${new Date(ride.endTime).toLocaleString("en-IN")}

Driver: ${driver.name}
Seats: ${booking.seats}
Amount: ₹${booking.amount}

Your official RideSync PDF ticket is attached to this email.

Thank you for choosing RideSync.
    `,

    attachments: [
      {
        filename: `RideSync-Ticket-${booking.bookingId}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  }

  // Driver notification
  const driverMail = {
    from,
    to: driver.email,

    subject: `🚗 New RideSync Booking — ${booking.bookingId}`,

    html: `
      <div style="
        font-family:Arial,Helvetica,sans-serif;
        max-width:600px;
        margin:auto;
        padding:30px;
      ">

        <h2 style="color:#2563eb;">
          RideSync
        </h2>

        <h3>
          New Booking Received
        </h3>

        <p>
          Hello <strong>${driver.name}</strong>,
        </p>

        <p>
          <strong>${passenger.name}</strong> has booked
          <strong>${booking.seats}</strong> seat(s) on your ride.
        </p>

        <div style="
          background:#f8fafc;
          padding:20px;
          border-radius:10px;
          margin-top:20px;
        ">

          <p>
            <strong>Booking ID:</strong>
            ${booking.bookingId}
          </p>

          <p>
            <strong>Route:</strong>
            ${ride.origin?.place || "-"}
            →
            ${ride.destination?.place || "-"}
          </p>

          <p>
            <strong>Passenger:</strong>
            ${passenger.name}
          </p>

          <p>
            <strong>Seats:</strong>
            ${booking.seats}
          </p>

        </div>

        <p style="
          margin-top:25px;
          color:#64748b;
          font-size:13px;
        ">
          RideSync — Smart rides. Better journeys.
        </p>

      </div>
    `,

    text: `
RideSync — New Booking

Hello ${driver.name},

${passenger.name} booked ${booking.seats} seat(s) on your ride.

Booking ID: ${booking.bookingId}
Route: ${ride.origin?.place || "-"} → ${ride.destination?.place || "-"}
Passenger: ${passenger.name}
Seats: ${booking.seats}
    `,
  }

  // Passenger + driver email
  const results = await Promise.all([
    transporter.sendMail(passengerMail),
    transporter.sendMail(driverMail),
  ])

  console.log("RideSync booking emails sent successfully.")

  return {
    sent: true,
    messageIds: results.map(result => result.messageId),
  }
}