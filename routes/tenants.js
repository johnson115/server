const express = require("express")
const router = express.Router()
const Tenant = require("../models/Tenant")
const Payment = require("../models/Payment")

// GET tenant stats
router.get("/stats", async (req, res) => {
  try {
    const totalTenants = await Tenant.countDocuments({ status: "active" })
    const totalPayments = await Payment.countDocuments({ status: "paid" })
    const latePayments = await Payment.countDocuments({ status: "late" })
    const pendingPayments = await Payment.countDocuments({ status: "pending" })

    const paidPayments = await Payment.find({ status: "paid" })
    const totalRevenue = paidPayments.reduce((sum, payment) => sum + payment.amount, 0)

    res.json({
      totalTenants,
      totalPayments,
      latePayments,
      pendingPayments,
      totalRevenue,
    })
  } catch (error) {
    console.error("[v0] Stats error:", error)
    res.status(500).json({ message: error.message })
  }
})

// GET all tenants
router.get("/", async (req, res) => {
  try {
    const { status } = req.query
    const filter = status ? { status } : {}
    const tenants = await Tenant.find(filter).sort({ createdAt: -1 })
    res.json(tenants)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// GET tenant by ID
router.get("/:id", async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
    if (!tenant) return res.status(404).json({ message: "Tenant not found" })
    res.json(tenant)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST create tenant
router.post("/", async (req, res) => {
  try {
    console.log("[v0] Creating tenant with data:", req.body)
    const tenant = new Tenant(req.body)
    const savedTenant = await tenant.save()
    console.log("[v0] Tenant saved successfully:", savedTenant)
    res.status(201).json(savedTenant)
  } catch (error) {
    console.error("[v0] Error creating tenant:", error)
    res.status(400).json({ message: error.message })
  }
})

// PUT update tenant
router.put("/:id", async (req, res) => {
  try {
    const tenant = await Tenant.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true })
    if (!tenant) return res.status(404).json({ message: "Tenant not found" })
    res.json(tenant)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE tenant
router.delete("/:id", async (req, res) => {
  try {
    const tenant = await Tenant.findByIdAndDelete(req.params.id)
    if (!tenant) return res.status(404).json({ message: "Tenant not found" })
    res.json({ message: "Tenant deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
