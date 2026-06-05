import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import { startCronJobs } from './utils/cronJobs.js';
// IMPORT ROUTER VÀO ĐÂY
import authRoutes from "./routes/authRoutes.js";
import venueRoutes from "./routes/venueRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import adminRoutes from "./routes/adminRoutes.js"
import paymentRoutes from "./routes/paymentRoutes.js";
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import ownerRoutes from './routes/ownerRoutes.js'; // Nhớ thêm dòng import này ở trên cùng

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Atlas connected successfully!"))
  .catch((err) => console.log("❌ MongoDB connection error:", err.message));

// KHAI BÁO ROUTER VÀO ĐÂY
app.use("/api/auth", authRoutes);
app.use("/api/venues", venueRoutes); // DÒNG MỚI THÊM
app.use("/api/bookings", bookingRoutes); // DÒNG MỚI THÊM
app.use("/api/admin", adminRoutes); // DÒNG MỚI THÊM
app.use("/api/payments", paymentRoutes); // Thanh toán VNPay & MoMo
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/owner', ownerRoutes);                // Khai báo route ở dưới
app.get("/", (req, res) => {
  res.send("🏸 DGLN Badminton API is running perfectly!");
});
startCronJobs();
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server is listening on port ${PORT}`);
});