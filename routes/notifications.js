const express = require("express")
const router = express.Router()
const Notification = require("../models/Notification")

// GET all notifications
router.get("/", async (req, res) => {
  try {
    const { type, isRead } = req.query
    const filter = {}
    if (type) filter.type = type
    if (isRead !== undefined) filter.isRead = isRead === "true"

    const notifications = await Notification.find(filter).sort({ createdAt: -1 })
    res.json(notifications)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST create notification
router.post("/", async (req, res) => {
  try {
    const notification = new Notification(req.body)
    const savedNotification = await notification.save()
    res.status(201).json(savedNotification)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// PUT mark notification as read
router.put("/:id/read", async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true })
    if (!notification) return res.status(404).json({ message: "Notification not found" })
    res.json(notification)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE notification
router.delete("/:id", async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id)
    if (!notification) return res.status(404).json({ message: "Notification not found" })
    res.json({ message: "Notification deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
