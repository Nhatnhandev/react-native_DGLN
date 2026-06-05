import express from "express";
import { createBooking, getMyBookings, getOwnerBookings, cancelBooking } from "../controllers/bookingController.js";
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Bắt buộc đăng nhập
router.use(verifyToken);

// API cho Khách hàng
router.post("/", createBooking); // Đặt sân
router.get("/my", authorizeRoles("customer", "admin"), getMyBookings); // Lịch sử của tôi
router.patch("/:id/cancel", cancelBooking); // Thêm dòng này
// API cho Chủ sân
router.get("/owner", authorizeRoles("owner", "admin"), getOwnerBookings); // Lịch khách đặt

export default router;