import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  category: { type: String, enum: ["Vợt", "Cầu", "Giày", "Trang phục", "Nước", "Khác"], required: true },
  price: { type: Number, required: true },
  image: { type: String }, // Link ảnh sản phẩm
  inStock: { type: Boolean, default: true }, // Còn hàng hay hết hàng
}, { timestamps: true });

export default mongoose.model("Product", productSchema);