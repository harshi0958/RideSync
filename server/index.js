import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import cors from "cors"
import cookieParser from "cookie-parser"

import authRoute from "./routes/auth.routes.js"
import userRoute from "./routes/user.routes.js"
import rideRoute from "./routes/ride.routes.js"
import bookingRoute from "./routes/booking.routes.js"

const app = express()
const PORT = 8080

dotenv.config()

const connectDB = async () => {
  mongoose.set("strictQuery", true)
  if (!process.env.MONGO) {
    throw new Error("MONGO is missing. Create server/.env and add your MongoDB connection string.")
  }
  await mongoose.connect(process.env.MONGO)
  console.log("Database connected")
}

app.use(cors({
  origin: process.env.ORIGIN || "http://localhost:5173",
  credentials: true,
}))
app.use(cookieParser())
app.use(express.json())

app.use("/api/users", userRoute)
app.use("/api/auth", authRoute)
app.use("/api/rides", rideRoute)
app.use("/api", bookingRoute)

app.use((err, req, res, next) => {
  const errorStatus = err.status || 500
  const errorMessage = err.message || "Something went wrong"
  return res.status(errorStatus).json({
    success: false,
    status: errorStatus,
    error: errorMessage,
  })
})

app.listen(PORT, async () => {
  console.log(`Connected to backend on PORT: ${PORT}`)
  try {
    await connectDB()
  } catch (error) {
    console.error(error.message)
  }
})
