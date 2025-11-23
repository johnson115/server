require("dotenv").config()

console.log("[v0] Environment check:")
console.log("[v0] MONGODB_URI exists:", !!process.env.MONGODB_URI)
console.log("[v0] PORT:", process.env.PORT)

const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB Connection
console.log("[v0] Attempting to connect to MongoDB...")
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.error("MongoDB Connection Error:", err))

// Import Routes
const tenantRoutes = require("./routes/tenants")
const paymentRoutes = require("./routes/payments")
const notificationRoutes = require("./routes/notifications")

// Use Routes
app.use("/api/tenants", tenantRoutes)
app.use("/api/payments", paymentRoutes)
app.use("/api/notifications", notificationRoutes)

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "Server is running",
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
