import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  courtId: { type: mongoose.Schema.Types.ObjectId, ref: "Court", required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ["pending_payment", "confirmed", "cancelled", "completed"], 
    default: "pending_payment" 
  },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["vnpay", "momo", "cash"] },
}, { timestamps: true });

// Tối ưu hóa truy vấn tìm lịch trống
bookingSchema.index({ courtId: 1, startTime: 1, endTime: 1 });

export default mongoose.model("Booking", bookingSchema);