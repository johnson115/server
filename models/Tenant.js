const mongoose = require("mongoose")

const tenantSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  roomNumber: { type: String },
  rentAmount: { type: Number, required: true },
  depositAmount: { type: Number, required: true },
  depositPaid: { type: Boolean, default: false },
  moveInDate: { type: Date, required: true },
  moveOutDate: { type: Date },
  status: { type: String, enum: ["active", "left"], default: "active" },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model("Tenant", tenantSchema)
