import crypto from "crypto"
import Ride from "../models/Ride.js"
import User from "../models/User.js"
import Booking from "../models/Booking.js"
import { createError } from "../utils/error.js"
import { createBookingPdf } from "../utils/bookingPdf.js"
import { sendBookingEmails } from "../utils/email.js"

const makeBookingId = () => `RS-${new Date().getFullYear()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`

const loadBooking = (bookingId) => Booking.findOne({ bookingId })
  .populate("passenger", "name email phoneNumber")
  .populate("driver", "name email phoneNumber")
  .populate("ride")

export const bookRide = async (req, res, next) => {
  try {
    const ride = await Ride.findById(req.params.id)
    const passenger = await User.findById(req.user.id)

    if (!ride) return next(createError(404, "Ride not found."))
    if (!passenger) return next(createError(404, "Passenger not found."))
    if (String(ride.creator) === String(req.user.id)) return next(createError(400, "You cannot book your own ride."))
    if (ride.passengers.some(id => String(id) === String(req.user.id))) return next(createError(400, "You already booked this ride."))
    if (ride.availableSeats < 1) return next(createError(400, "This ride is full."))

    const driver = await User.findById(ride.creator).select("name email phoneNumber")
    if (!driver) return next(createError(404, "Driver not found."))

    const booking = new Booking({
      bookingId: makeBookingId(),
      ride: ride._id,
      passenger: passenger._id,
      driver: driver._id,
      seats: 1,
      amount: Number(ride.price || 0),
      status: "confirmed",
    })

    ride.passengers.push(passenger._id)
    ride.availableSeats -= 1
    await ride.save()
    await booking.save()
    await User.findByIdAndUpdate(passenger._id, { $addToSet: { ridesJoined: ride._id } })

    const fullBooking = await loadBooking(booking.bookingId)
    const pdfBuffer = await createBookingPdf(fullBooking)

    let emailSent = false
    try {
      const emailResult = await sendBookingEmails({ booking: fullBooking, pdfBuffer })
      emailSent = emailResult.sent
    } catch (emailError) {
      console.error("Booking email failed:", emailError.message)
    }

    res.status(201).json({
      message: "Booking confirmed successfully!",
      booking: fullBooking,
      emailSent,
      emailMessage: emailSent
        ? "Confirmation PDF sent by email."
        : "Booking confirmed. Configure SMTP in server/.env to receive the PDF by email.",
    })
  } catch (err) {
    if (err?.code === 11000) return next(createError(400, "You already booked this ride."))
    next(err)
  }
}

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ passenger: req.user.id })
      .sort({ createdAt: -1 })
      .populate("driver", "name email profilePicture stars")
      .populate("ride")
    res.status(200).json(bookings)
  } catch (err) {
    next(err)
  }
}

export const downloadBookingPdf = async (req, res, next) => {
  try {
    const booking = await loadBooking(req.params.bookingId)
    if (!booking) return next(createError(404, "Booking not found."))

    const isPassenger = String(booking.passenger._id) === String(req.user.id)
    const isDriver = String(booking.driver._id) === String(req.user.id)
    if (!isPassenger && !isDriver) return next(createError(403, "You are not authorized to view this booking."))

    const pdfBuffer = await createBookingPdf(booking)
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${booking.bookingId}.pdf"`,
      "Content-Length": pdfBuffer.length,
    })
    res.send(pdfBuffer)
  } catch (err) {
    next(err)
  }
}
