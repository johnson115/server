const express = require("express")
const router = express.Router()
const Payment = require("../models/Payment")
const Notification = require("../models/Notification")

// GET all payments
router.get("/", async (req, res) => {
  try {
    const { status, tenantId } = req.query
    const filter = {}
    if (status) filter.status = status
    if (tenantId) filter.tenantId = tenantId

    const payments = await Payment.find(filter).sort({ dueDate: -1 })
    res.json(payments)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// GET payment stats
router.get("/stats", async (req, res) => {
  try {
    const totalPaid = await Payment.countDocuments({ status: "paid" })
    const totalPending = await Payment.countDocuments({ status: "pending" })
    const totalLate = await Payment.countDocuments({ status: "late" })

    const paidPayments = await Payment.find({ status: "paid" })
    const totalRevenue = paidPayments.reduce((sum, payment) => sum + payment.amount, 0)

    res.json({
      totalPaid,
      totalPending,
      totalLate,
      totalRevenue,
    })
  } catch (error) {
    console.error("[v0] Payment stats error:", error)
    res.status(500).json({ message: error.message })
  }
})

// POST create payment
router.post("/", async (req, res) => {
  try {
    const payment = new Payment(req.body)
    const savedPayment = await payment.save()

    // Create notification for payment received
    if (payment.status === "paid") {
      await Notification.create({
        tenantId: payment.tenantId,
        tenantName: payment.tenantName,
        type: "payment_received",
        title: "Payment Received",
        message: `Payment of $${payment.amount} received from ${payment.tenantName}`,
      })
    }

    res.status(201).json(savedPayment)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// PUT update payment
router.put("/:id", async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!payment) return res.status(404).json({ message: "Payment not found" })
    res.json(payment)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE payment
router.delete("/:id", async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id)
    if (!payment) return res.status(404).json({ message: "Payment not found" })
    res.json({ message: "Payment deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST generate payments for current month
router.post("/generate", async (req, res) => {
  try {
    const Tenant = require("../models/Tenant")
    const activeTenants = await Tenant.find({ status: "active" })

    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const generatedPayments = []

    for (const tenant of activeTenants) {
      // Check if payment already exists for this tenant this month
      const existingPayment = await Payment.findOne({
        tenantId: tenant._id,
        type: "rent",
        dueDate: {
          $gte: new Date(currentYear, currentMonth, 1),
          $lt: new Date(currentYear, currentMonth + 1, 1),
        },
      })

      if (!existingPayment) {
        // Calculate payment status based on move-in date
        const moveInDate = new Date(tenant.moveInDate)
        const daysSinceMoveIn = Math.floor((now - moveInDate) / (1000 * 60 * 60 * 24))

        let status = "pending"
        if (daysSinceMoveIn < 25) {
          status = "paid"
        } else if (daysSinceMoveIn >= 30) {
          status = "late"
        }

        const payment = new Payment({
          tenantId: tenant._id,
          tenantName: tenant.fullName,
          amount: tenant.rentAmount,
          type: "rent",
          status: status,
          dueDate: new Date(currentYear, currentMonth, 1),
          paidDate: status === "paid" ? moveInDate : null,
        })

        await payment.save()
        generatedPayments.push(payment)
      }
    }

    res.json({
      message: `Generated ${generatedPayments.length} payment records`,
      payments: generatedPayments,
    })
  } catch (error) {
    console.error("[v0] Generate payments error:", error)
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
