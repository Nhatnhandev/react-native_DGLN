import mongoose from "mongoose";

const venueSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  amenities: [{ type: String }], // Tiện ích: "Wifi", "Bãi xe", "Nước uống"
  status: { type: String, enum: ["active", "inactive", "pending"], default: "pending" }, 
}, { timestamps: true });

export default mongoose.model("Venue", venueSchema);