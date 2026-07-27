import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, required: true },
  equipmentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  clientName: { type: String, required: true, trim: true },
  equipmentName: { type: String, required: true, trim: true },
  totalPrice: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["CONFIRMED", "CANCELLED"], default: "CONFIRMED" }
}, { timestamps: true });

export default mongoose.model("Reservation", reservationSchema);
