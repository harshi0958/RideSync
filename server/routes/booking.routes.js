import express from "express"
import { bookRide, downloadBookingPdf, getMyBookings } from "../controllers/booking.js"
import { verifyToken } from "../utils/verifyToken.js"

const router = express.Router()
router.post("/rides/:id/book", verifyToken, bookRide)
router.get("/bookings/me", verifyToken, getMyBookings)
router.get("/bookings/:bookingId/pdf", verifyToken, downloadBookingPdf)
export default router
