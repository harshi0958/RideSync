import bcrypt from "bcryptjs"
import User from "../models/User.js"
import jwt from "jsonwebtoken"

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  maxAge: 24 * 60 * 60 * 1000,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
}

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: "Please fill all fields" })

    const userExists = await User.findOne({ email })
    if (userExists) return res.status(400).json({ message: "Email already exists" })

    const salt = bcrypt.genSaltSync(10)
    const hash = bcrypt.hashSync(password, salt)
    const newUser = new User({ name, email, password: hash })
    await newUser.save()

    const accessToken = jwt.sign(
      { id: newUser._id, isAdmin: newUser.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "1d" }
    )

    const { password: _, isAdmin, ...otherDetails } = newUser._doc
    return res.status(200).cookie("accessToken", accessToken, cookieOptions).json({ user: { ...otherDetails }, isAdmin })
  } catch (err) {
    next(err)
  }
}

export const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email })
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.status(400).json({ message: "Wrong email or password" })
    }

    const accessToken = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "1d" }
    )

    const { password: _, isAdmin, ...otherDetails } = user._doc
    return res.status(200).cookie("accessToken", accessToken, cookieOptions).json({ user: { ...otherDetails }, isAdmin })
  } catch (err) {
    next(err)
  }
}

export const logout = async (req, res, next) => {
  try {
    res.clearCookie("accessToken", cookieOptions)
    res.status(200).json({ message: "Logged out successfully" })
  } catch (err) {
    next(err)
  }
}
