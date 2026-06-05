import mongoose from "mongoose";

const courtSchema = new mongoose.Schema({
  venueId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Venue", 
    required: true 
  },
  code: { 
    type: String, 
    required: true 
  }, // Ví dụ: "Sân 1", "Sân A"
  surfaceType: { 
    type: String, 
    // Cho phép nhập text tự do như "Thảm PVC", "Thảm Hải Yến" hoặc dùng enum nếu muốn cố định
    default: "carpet" 
  }, 
  pricePerHour: { 
    type: Number, 
    required: true 
  },
  // MỚI: Mảng lưu trữ các khung giờ cao điểm
  peakPrices: [{
    startTime: { type: String }, // Định dạng "HH:mm" (ví dụ: "17:00")
    endTime: { type: String },   // Định dạng "HH:mm" (ví dụ: "22:00")
    price: { type: Number }      // Giá riêng cho khung giờ này
  }],
  // CẬP NHẬT: Dùng status để khớp với logic "maintenance" (bảo trì)
  status: { 
    type: String, 
    enum: ['active', 'maintenance'], 
    default: 'active' 
  },
}, { timestamps: true });

export default mongoose.model("Court", courtSchema);