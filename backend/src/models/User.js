import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  role: { 
    type: String, 
    enum: ["customer", "owner", "admin", "support"],
    default: "customer" 
  },
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  phone: { type: String },
  passwordHash: { type: String, required: true },
  resetOtp: { type: String, default: null },
  resetOtpExpire: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.model("User", userSchema);