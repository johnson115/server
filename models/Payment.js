const mongoose = require("mongoose")

const paymentSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant", required: true },
  tenantName: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["rent", "deposit"], required: true },
  status: { type: String, enum: ["paid", "pending", "late"], default: "pending" },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  paymentMethod: { type: String },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model("Payment", paymentSchema)
